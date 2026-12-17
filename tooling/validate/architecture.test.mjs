import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtemp,
  mkdir,
  writeFile,
  readFile,
  copyFile,
  symlink,
  rm,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { cruise } from "dependency-cruiser";
import { ESLint } from "eslint";
import config from "../../.dependency-cruiser.mjs";

const repository = path.resolve(import.meta.dirname, "../..");

test("the actual architecture command keeps workspace, Node and type-only edges", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "orion-cruise-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const put = async (name, source) => {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, source);
  };
  const packageJson = JSON.parse(
    await readFile(path.join(repository, "package.json"), "utf8"),
  );
  const [command, ...args] = packageJson.scripts.architecture.split(" ");
  assert.equal(command, "depcruise");
  const packageRoot = path.join(repository, "node_modules/dependency-cruiser");
  const { bin } = JSON.parse(
    await readFile(path.join(packageRoot, "package.json"), "utf8"),
  );
  const run = (...extra) =>
    spawnSync(
      process.execPath,
      [path.join(packageRoot, bin[command]), ...args, ...extra],
      { cwd: root, encoding: "utf8" },
    );
  const graph = () => {
    const result = run("--output-type", "json");
    assert.ok(result.stdout, result.stderr);
    return JSON.parse(result.stdout);
  };
  await copyFile(
    path.join(repository, ".dependency-cruiser.mjs"),
    path.join(root, ".dependency-cruiser.mjs"),
  );
  await put("tsconfig.json", "{}");
  await put(
    "packages/sdk/package.json",
    JSON.stringify({
      name: "@example/sdk",
      type: "module",
      exports: { ".": "./src/index.ts" },
    }),
  );
  await put("packages/sdk/src/index.ts", "export const value = 42;");
  const scope = path.join(root, "apps/web/node_modules/@example");
  await mkdir(scope, { recursive: true });
  await symlink(
    path.join(root, "packages/sdk"),
    path.join(scope, "sdk"),
    process.platform === "win32" ? "junction" : "dir",
  );
  await put("apps/api/src/server.ts", "export type Service = string;");
  await put(
    "apps/web/src/client.ts",
    'import {value} from "@example/sdk"; export {value};',
  );
  const valid = graph();
  assert.equal(run().status, 0, JSON.stringify(valid.summary.violations));
  assert.ok(
    valid.modules.some(
      ({ source, dependencies }) =>
        source === "apps/web/src/client.ts" &&
        dependencies.some(
          ({ resolved }) => resolved === "packages/sdk/src/index.ts",
        ),
    ),
  );
  await put(
    "apps/web/src/wrong.ts",
    'import "fs"; import type {Service} from "../../api/src/server.js"; export type { Service };',
  );
  await put("packages/sdk/src/wrong.ts", 'import "node:fs";');
  await put("apps/web/src/runtime.ts", 'import "../../api/src/server.js";');
  const rejected = graph();
  assert.ok(run().status > 0, JSON.stringify(rejected.summary.violations));
  for (const [from, rule] of [
    ["apps/web/src/wrong.ts", "no-client-node-builtins"],
    ["packages/sdk/src/wrong.ts", "no-client-node-builtins"],
    ["apps/web/src/wrong.ts", "no-cross-application-imports"],
    ["apps/web/src/runtime.ts", "no-cross-application-imports"],
  ])
    assert.ok(
      rejected.summary.violations.some(
        (v) => v.from === from && v.rule.name === rule,
      ),
      JSON.stringify(rejected.summary.violations),
    );
});

async function inspect(files) {
  const directory = await mkdtemp(path.join(tmpdir(), "orion-boundary-test-"));
  const original = process.cwd();
  try {
    for (const [name, content] of Object.entries(files)) {
      const destination = path.join(directory, name);
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, content);
    }
    process.chdir(directory);
    const report = await cruise(Object.keys(files), {
      ...config.options,
      tsConfig: { fileName: path.join(repository, "tsconfig.json") },
      ruleSet: config,
      validate: true,
      outputType: "json",
    });
    return JSON.parse(report.output);
  } finally {
    process.chdir(original);
    assert.ok(
      directory.startsWith(
        path.join(path.resolve(tmpdir()), "orion-boundary-test-"),
      ),
    );
    await rm(directory, { recursive: true, force: true });
  }
}

test("flat domain modules cannot import their transport or persistence adapters", async () => {
  for (const adapter of ["routes", "prisma-repository"]) {
    const result = await inspect({
      "apps/api/src/features/example/domain.ts": `import "./${adapter}.js";`,
      [`apps/api/src/features/example/${adapter}.ts`]: "export {};",
    });
    assert.ok(
      result.summary.violations.some(
        ({ rule }) => rule.name === "no-domain-to-infrastructure",
      ),
    );
  }
});

test("API runtime cannot import tests, evaluations or Discovery scripts, which may import runtime code", async () => {
  const result = await inspect({
    "apps/api/src/features/example/application.ts":
      'import "../../../evals/fixtures.js"; import "../../../test/helpers.js"; import "../../../scripts/discovery-config.js";',
    "apps/api/evals/fixtures.ts": 'import "../src/features/example/domain.js";',
    "apps/api/test/helpers.ts": "export {};",
    "apps/api/scripts/discovery-config.ts":
      'import "../src/features/example/domain.js";',
    "apps/api/src/features/example/domain.ts": "export {};",
  });
  const violations = result.summary.violations.filter(
    ({ rule }) => rule.name === "no-runtime-to-verification",
  );
  assert.equal(violations.length, 3);
  assert.ok(violations.every(({ from }) => from.startsWith("apps/api/src/")));
});

test("browser runtime and SDK reject Node builtins while build tooling can use them", async () => {
  const result = await inspect({
    "apps/web/src/unsafe.ts": 'import "node:fs";',
    "packages/sdk/src/unsafe.ts": 'import "node:crypto";',
    "apps/web/vite.config.ts": 'import "node:path";',
  });
  assert.equal(
    result.summary.violations.filter(
      ({ rule }) => rule.name === "no-client-node-builtins",
    ).length,
    2,
  );
  assert.ok(
    !result.summary.violations.some(({ from }) =>
      from.endsWith("vite.config.ts"),
    ),
  );
});

test("cycles and cross-application imports remain blocked; emitted chunks are excluded", async () => {
  const result = await inspect({
    "apps/web/src/a.ts": 'import "./b.js"; import "../../api/src/server.js";',
    "apps/web/src/b.ts": 'import "./a.js";',
    "apps/api/src/server.ts": "export {};",
    "apps/web/dist/a.js": 'import "./b.js";',
    "apps/web/dist/b.js": 'import "./a.js";',
  });
  const names = new Set(result.summary.violations.map(({ rule }) => rule.name));
  assert.ok(names.has("no-cross-application-imports"));
  assert.ok(names.has("no-circular-dependencies"));
  assert.ok(!result.modules.some(({ source }) => source.includes("/dist/")));
});

test("only the composition file may import an API feature module", async () => {
  const module = {
    "apps/api/src/features/example/module.ts": "export const module = {};",
  };
  const shared = await inspect({
    ...module,
    "apps/api/src/app.ts": 'import "./features/example/module.js";',
  });
  assert.ok(
    shared.summary.violations.some(
      ({ rule }) => rule.name === "no-shared-api-to-module",
    ),
  );
  const composition = await inspect({
    ...module,
    "apps/api/src/modules.ts": 'import "./features/example/module.js";',
  });
  assert.deepEqual(composition.summary.violations, []);
});

test("pure feature dependencies stay permitted", async () => {
  const result = await inspect({
    "apps/api/src/features/example/service.ts": 'import "./domain.js";',
    "apps/api/src/features/example/domain.ts": "export const status = 'draft';",
    "apps/web/src/helper.ts":
      "export const format = (value: string) => value.trim();",
  });
  assert.deepEqual(result.summary.violations, []);
});

test("browser and SDK imports reject server libraries at the source boundary", async () => {
  const eslint = new ESLint({ cwd: repository });
  for (const [file, source] of [
    ["apps/web/src/config.ts", 'import "pg";'],
    ["apps/web/src/config.ts", 'import "node:fs";'],
    ["apps/web/src/config.ts", 'import "fs";'],
    ["packages/sdk/src/index.ts", 'import "path";'],
    ["packages/sdk/src/index.ts", 'import "@prisma/client";'],
  ]) {
    const reports = await eslint.lintText(source, {
      filePath: path.join(repository, file),
    });
    assert.ok(
      reports[0].messages.some(
        ({ ruleId }) => ruleId === "no-restricted-imports",
      ),
      `${file}: ${source}`,
    );
  }
});
