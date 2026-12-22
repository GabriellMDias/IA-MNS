import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import ts from "typescript";
import { readComponents } from "../documentation/components.mjs";
import { readSources } from "../documentation/files.mjs";
import { checkContracts } from "./contracts.mjs";
import { createComponent } from "./create.mjs";
import { inspectUi } from "./usage.mjs";

const src = "apps/web/src";
const entry = src + "/components.tsx";
const registry = src + "/documentation/examples.tsx";
const directory = src + "/ui/StatusBadge";
const recipe = src + "/documentation/recipes/StatusBadgeExample.tsx";
const browserTest = "apps/web/test/StatusBadge.browser.test.tsx";
const options = {
  target: "ES2024",
  noEmit: true,
  module: "ESNext",
  moduleResolution: "Bundler",
  jsx: "react-jsx",
  strict: true,
  skipLibCheck: true,
  types: [],
  paths: {
    "react/jsx-runtime": [
      path
        .resolve(
          import.meta.dirname,
          "../../apps/web/node_modules/@types/react/jsx-runtime.d.ts",
        )
        .split(path.sep)
        .join("/"),
    ],
  },
};

function checkout(t) {
  const prefix = path.join(path.resolve(tmpdir()), "orion-ui-test-");
  const scratch = mkdtempSync(prefix);
  t.after(() => {
    assert.ok(path.resolve(scratch).startsWith(prefix));
    rmSync(scratch, { recursive: true, force: true, maxRetries: 3 });
  });
  const root = path.join(scratch, "product");
  const file = (name) => path.join(root, name);
  const read = (name) => readFileSync(file(name), "utf8");
  const write = (name, value) => {
    mkdirSync(path.dirname(file(name)), { recursive: true });
    writeFileSync(file(name), value);
  };
  for (const [name, text] of Object.entries({
    ".orion/project.json": '{"kind":"project"}',
    "docs/generated/api/openapi.json": "{}",
    "docs/generated/api/errors.md": "# Errors",
    "docs/generated/database/schema.md": "# Database",
    "apps/web/tsconfig.json": JSON.stringify({ compilerOptions: options }),
    [entry]: "export {};\n",
    [src + "/components.docs.json"]: '{"components":[]}',
    [registry]:
      "export function Example({id}:{id:string}) {switch(id) {default:return null;}}\n",
  }))
    write(name, text);
  execFileSync("git", ["init", "--quiet"], { cwd: root });
  return { root, scratch, file, read, write };
}

test("a scaffold is usable through the public entry, enforces review and compiles its actual recipe", async (t) => {
  const { root, read, write, file } = checkout(t);
  assert.equal(await createComponent(root, ["StatusBadge"]), directory);
  const sources = await readSources(root);
  const { components } = readComponents(sources);
  assert.equal(components.length, 1);
  const [badge] = components;
  assert.equal(badge.draft, true);
  assert.equal(badge.scope, "shared");
  assert.equal(badge.source, directory + "/index.tsx");
  assert.equal(badge.examples[0].code, read(recipe).trimEnd());
  assert.match(read(browserTest), /<StatusBadge label="Ready"/);
  assert.match(read(entry), /export \{ StatusBadge \}/);
  assert.deepEqual(inspectUi(sources, components).errors, []);
  assert.match(
    checkContracts(root, sources, components).join("\n"),
    /StatusBadge is a draft/,
  );
  const checked = JSON.parse(read(badge.metadataSource));
  delete checked.components[0].draft;
  write(badge.metadataSource, JSON.stringify(checked));
  const reviewed = await readSources(root);
  assert.deepEqual(
    checkContracts(root, reviewed, readComponents(reviewed).components),
    [],
  );

  const compiler = ts.convertCompilerOptionsFromJson(options, root).options;
  const diagnostics = () =>
    ts
      .getPreEmitDiagnostics(ts.createProgram([file(registry)], compiler))
      .map((error) => ts.flattenDiagnosticMessageText(error.messageText, "\n"));
  assert.deepEqual(diagnostics(), []);
  write(recipe, read(recipe).replace('label="Ready"', "label={42}"));
  assert.match(diagnostics().join("\n"), /number.*not assignable.*string/);
});

test("invalid arguments and duplicate requests leave existing drafts and registrations intact", async (t) => {
  const { root, file, read } = checkout(t);
  for (const args of [
    [],
    ["../StatusBadge"],
    ["Bad\\Name"],
    ["CON"],
    ["X".repeat(65)],
    ["Badge", "extra"],
    ["lowercase"],
  ])
    await assert.rejects(createComponent(root, args), /Usage:/);
  assert.equal(existsSync(file(src + "/ui")), false);
  await createComponent(root, ["StatusBadge"]);
  const snapshot = [
    entry,
    registry,
    directory + "/components.docs.json",
    directory + "/index.tsx",
    recipe,
    browserTest,
  ].map(read);
  await assert.rejects(createComponent(root, ["StatusBadge"]), /already/);
  await assert.rejects(createComponent(root, ["Statusbadge"]), /already/);
  assert.deepEqual(
    [
      entry,
      registry,
      directory + "/components.docs.json",
      directory + "/index.tsx",
      recipe,
      browserTest,
    ].map(read),
    snapshot,
  );
});

test("ignored files and a customized registry are preserved before any writes", async (t) => {
  const { root, file, read, write } = checkout(t);
  write(".gitignore", "apps/web/test/\n");
  write(browserTest, "product work");
  const before = [entry, registry].map(read);
  await assert.rejects(
    createComponent(root, ["StatusBadge"]),
    /Existing or linked/,
  );
  assert.deepEqual([entry, registry].map(read), before);
  assert.equal(read(browserTest), "product work");
  write(registry, "export function Gallery(){return null;}");
  await assert.rejects(createComponent(root, ["Tag"]), /customized/);
  assert.equal(existsSync(file(src + "/ui")), false);
  assert.equal(existsSync(file(recipe)), false);
});

test("a linked test directory cannot redirect writes outside the project", async (t) => {
  const { root, scratch, file, read } = checkout(t);
  const outside = path.join(scratch, "outside");
  mkdirSync(outside);
  symlinkSync(
    outside,
    file("apps/web/test"),
    process.platform === "win32" ? "junction" : "dir",
  );
  const before = [entry, registry].map(read);
  await assert.rejects(
    createComponent(root, ["StatusBadge"]),
    /Existing or linked/,
  );
  assert.deepEqual([entry, registry].map(read), before);
  assert.equal(existsSync(file(directory)), false);
  assert.deepEqual(readdirSync(outside), []);
});
