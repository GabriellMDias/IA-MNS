import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import console from "node:console";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const identity = JSON.parse(
  readFileSync(join(root, ".orion/project.json"), "utf8"),
);
if (identity.kind === "project") {
  console.log(
    "Product checkout already validated directly. No nested derivation.",
  );
} else {
  assert.equal(identity.kind, "foundation");
  const scratch = mkdtempSync(join(tmpdir(), "orion-product-test-"));
  try {
    exercise(scratch);
  } finally {
    assert.ok(
      scratch.startsWith(join(resolve(tmpdir()), "orion-product-test-")),
    );
    rmSync(scratch, { recursive: true, force: true, maxRetries: 4 });
  }
}

function exercise(scratch) {
  const cwd = join(scratch, "product");
  // Leave the caller's Git state, integration settings and telemetry behind.
  // Preserve tool locations and Docker / browser runtime settings.
  const env = {
    ...Object.fromEntries(
      Object.entries(process.env).filter(
        ([name]) => !/^(?:GIT_|ORION_|VITE_ORION_|OTEL_)/i.test(name),
      ),
    ),
    GIT_CONFIG_GLOBAL: join(scratch, "empty.gitconfig"),
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_COUNT: "0",
    GIT_AUTHOR_NAME: "Orion Fixture",
    GIT_AUTHOR_EMAIL: "fixture@example.invalid",
    GIT_COMMITTER_NAME: "Orion Fixture",
    GIT_COMMITTER_EMAIL: "fixture@example.invalid",
    GIT_ALLOW_PROTOCOL: "file",
  };
  const gitAt = (dir, ...args) =>
    execFileSync("git", args, { cwd: dir, env, encoding: "utf8" }).trim();
  const git = (...args) => gitAt(cwd, ...args);
  const cli = (...args) =>
    execFileSync(process.execPath, ["tooling/project/cli.ts", ...args], {
      cwd,
      env,
      encoding: "utf8",
    });
  // Only fixed test commands are passed to the Windows shell.
  const pnpm = (...args) => {
    const options = { cwd, env, stdio: "inherit" };
    if (process.platform === "win32")
      execFileSync(["pnpm", ...args].join(" "), { ...options, shell: true });
    else execFileSync("pnpm", args, options);
  };
  const read = (file) => readFileSync(join(cwd, file), "utf8");
  const write = (file, content) => writeFileSync(join(cwd, file), content);
  const clean = () => assert.equal(git("status", "--porcelain"), "");
  assert.equal(
    gitAt(root, "status", "--porcelain"),
    "",
    "This test clones HEAD. Run it from a clean checkout of the candidate.",
  );
  const baseline = gitAt(root, "rev-parse", "HEAD");
  const branch = identity.repository.defaultBranch;
  gitAt(
    scratch,
    "clone",
    "--quiet",
    "--no-tags",
    "--no-hardlinks",
    "--no-checkout",
    root,
    cwd,
  );
  // Model a full clone of the candidate on the default branch, even in a
  // detached pull request checkout. All Git transports except file are off.
  git("checkout", "--quiet", "-B", branch, baseline);
  git("update-ref", "refs/remotes/origin/" + branch, baseline);
  git("remote", "set-url", "origin", identity.repository.url);
  pnpm("install", "--frozen-lockfile");
  const init = [
    "init-project",
    "--name",
    "Sample Ledger",
    "--repository",
    "https://example.invalid/products/ledger",
  ];
  assert.match(cli(...init), /Nothing changed/);
  clean();
  assert.equal(git("rev-parse", "HEAD"), baseline);
  cli(...init, "--apply");
  clean();
  assert.equal(git("rev-parse", "HEAD^"), baseline);
  assert.equal(git("tag", "--list"), "");
  assert.equal(
    JSON.parse(read(".orion/project.json")).foundation.baselineCommit,
    baseline,
  );
  const manifest = () =>
    JSON.parse(read("apps/web/src/generated/manifest.json"));
  assert.ok(
    !manifest().entries.some(({ id }) =>
      id.startsWith("repository/docs/domains/"),
    ),
  );
  assert.ok(
    manifest().entries.some(
      ({ id }) => id === "repository/docs/project/adr/README",
    ),
  );
  console.log("Validating initialized product from", baseline);
  const design = "docs/project/design/README.md";
  const home = "apps/web/src/home.tsx";
  const tokens = "apps/web/src/design/tokens.css";
  assert.match(read(design), /\*\*Status:\*\* pending/);
  assert.doesNotMatch(
    read(home) +
      read("apps/web/src/product-layout.tsx") +
      read("apps/web/src/design/theme.css"),
    /site-header|home-panel|app-shell/,
  );
  pnpm("validate");
  clean();

  // Prove that UI development requires a product decision and that an
  // independently styled, documented component survives a subsequent merge.
  const expectRejection = (script, args, reason) =>
    assert.throws(
      () =>
        execFileSync(process.execPath, [script, ...args], {
          cwd,
          env,
          stdio: "pipe",
        }),
      (error) => {
        assert.match(String(error.stderr), reason);
        return true;
      },
    );
  write(
    home,
    'import { LedgerBadge } from "./components.js";\n\nexport function HomePage() {\n  return (\n    <section>\n      <h1>Ledger overview</h1>\n      <LedgerBadge label="Ready for review" />\n    </section>\n  );\n}\n',
  );
  expectRejection(
    "tooling/project/cli.ts",
    ["check"],
    /Approve the product design/,
  );
  write(
    design,
    read(design)
      .replace("**Status:** pending", "**Status:** approved")
      .replace("**Approved by:** Pending", "**Approved by:** Fixture reviewer")
      .replace("**Approved on:** Pending", "**Approved on:** 2026-12-15")
      .replace(
        "**Direction:** Pending",
        "**Direction:** Compact ledger with evergreen actions",
      )
      .replace(/No decision recorded\..+/, "Synthetic fixture review only."),
  );
  write(
    tokens,
    read(tokens).replace(
      "--ui-color-action: #262626;",
      "--ui-color-action: #005f4e;",
    ),
  );
  assert.match(read(tokens), /#005f4e/);
  pnpm("ui:create", "LedgerBadge");
  const badge = "apps/web/src/ui/LedgerBadge/components.docs.json";
  expectRejection("tooling/ui/check.mjs", [], /LedgerBadge is a draft/);
  const metadata = JSON.parse(read(badge));
  delete metadata.components[0].draft;
  metadata.components[0].summary = "Displays a review label in the ledger.";
  write(badge, JSON.stringify(metadata, null, 2) + "\n");
  cli("check");
  pnpm("docs:references:write");
  pnpm("ui:check");
  pnpm("-C", "apps/web", "test:browser");
  const usage = () =>
    JSON.parse(
      read("apps/web/src/generated/pages/components/LedgerBadge.json"),
    ).usages.map((item) => item.file);
  assert.deepEqual(usage(), [home]);
  git("add", "--all");
  git(
    "commit",
    "--quiet",
    "-m",
    "Customize the product after synthetic review",
  );

  // Independently publish equal numeric identifiers in different series.
  const files = readdirSync(join(cwd, "docs/adr"));
  const number = String(
    1 +
      Math.max(
        ...files
          .filter((f) => /^\d{4}-/.test(f))
          .map((f) => Number(f.slice(0, 4))),
      ),
  ).padStart(4, "0");
  const decision = (directory, series) => {
    const name = number + "-fixture.md";
    write(
      directory + "/" + name,
      `# ${series}-${number}: Fixture decision\n\n**Status:** proposed\n**Date:** 2026-12-15\n\n## Context\n\nTest an upgrade.\n\n## Decision\n\nKeep both records.\n\n## Rationale\n\nDecisions evolve independently.\n\n## Consequences\n\nReview both indexes.\n`,
    );
    appendFileSync(
      join(cwd, directory, "README.md"),
      `\n[${series}-${number}](${name})\n`,
    );
    git("add", "--", directory);
  };
  git("switch", "--quiet", "-c", "codex/fixture-foundation", baseline);
  decision("docs/adr", "ADR");
  const contract = JSON.parse(read(".orion/derivation.json"));
  const exclusive = "docs/fixture-only.md";
  contract.foundationOnly.push(exclusive);
  write(".orion/derivation.json", JSON.stringify(contract, null, 2) + "\n");
  write(exclusive, "# Fixture only\n");
  git("add", "--", exclusive, ".orion/derivation.json");
  git("commit", "--quiet", "-m", "Extend the sample foundation");
  const incoming = git("rev-parse", "HEAD");
  git("update-ref", "refs/remotes/orion-upstream/" + branch, incoming);
  git("switch", "--quiet", branch);
  decision("docs/project/adr", "PADR");
  mkdirSync(join(cwd, "docs/domains"), { recursive: true });
  write(
    "docs/domains/ledger.md",
    "# Ledger rules\n\nEach entry has one owner.\n",
  );
  appendFileSync(
    join(cwd, "README.md"),
    "\n[Ledger rules](docs/domains/ledger.md)\n",
  );
  git("add", "--", "docs/domains/ledger.md", "README.md");
  git("commit", "--quiet", "-m", "Record product decisions and domain");
  git("merge", "--no-ff", "--no-commit", incoming);
  assert.match(cli("prune"), /fixture-only/);
  assert.ok(existsSync(join(cwd, exclusive)));
  cli("prune", "--apply");
  assert.ok(!existsSync(join(cwd, exclusive)));
  cli("check");
  pnpm("docs:check");
  // A code block with the expected title or a similarly named subsection
  // must not satisfy the independent product record checks.
  const record = "docs/project/adr/" + number + "-fixture.md";
  const valid = read(record);
  write(
    record,
    valid
      .replace("# PADR-", "# ADR-")
      .replace("## Decision\n", "### Decisions\n") +
      "\n```md\n# PADR-" +
      number +
      ": Fake\n## Decision\n```\n",
  );
  assert.throws(
    () =>
      execFileSync(process.execPath, ["tooling/validate/docs.ts"], {
        cwd,
        env,
        stdio: "pipe",
      }),
    (error) => {
      assert.match(
        String(error.stderr),
        /title does not match PADR identifier/,
      );
      assert.match(String(error.stderr), /missing Decision section/);
      return true;
    },
  );
  write(record, valid);
  pnpm("docs:references:write");
  pnpm("docs:references:check");
  const ids = manifest().entries.map(({ id }) => id);
  for (const directory of ["docs/adr", "docs/project/adr"])
    assert.ok(ids.includes(`repository/${directory}/${number}-fixture`));
  assert.ok(ids.includes("repository/docs/domains/ledger"));
  assert.deepEqual(usage(), [home]);
  env.ORION_UI_FIXTURE = "ledger";
  pnpm("-C", "apps/web", "test:e2e", "design-system.spec.ts");
  pnpm("-C", "apps/web", "test:e2e", "--grep=every.documentation.section");
  console.log(
    "Derived product, merge, independent decision series and domain navigation passed.",
  );
}
