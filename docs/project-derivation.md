# Start and Upgrade a Project from Orion

[Repository README](../README.md) · [Development setup](setup.md) · [Validation](validation.md) · [Foundation versioning](versioning.md) · [ADR-0014](adr/0014-derive-projects-from-orion-through-git-ancestry-with-recorded-provenance.md) · [ADR-0017](adr/0017-start-derived-projects-from-a-clean-foundation-baseline.md)

This is the practical reference for turning a revision of Orion into a new, independent project and for keeping that project's foundation current: what to decide and provide, how to run the initialization, what the new repository contains, what to do next, and how provenance and foundation upgrades work. [ADR-0014](adr/0014-derive-projects-from-orion-through-git-ancestry-with-recorded-provenance.md) records the ancestry and provenance decision; [ADR-0017](adr/0017-start-derived-projects-from-a-clean-foundation-baseline.md) records the clean-baseline contract. The commands exist in every Orion checkout; the canonical Orion repository itself is never initialized as a project.

## Model

The canonical `GabriellMDias/Orion` repository is the upstream development foundation. A derived project is an independent Git repository with its own `origin`, branches, pull requests, CI history, human actions, product decisions, and releases. It starts from a clean clone of Orion and keeps Orion's commit history so Git can compute what changed upstream and merge it later. The first product commit removes the example, plan, human actions and acceptance report from the working tree and applies the project identity. Those files remain available at the recorded foundation commit.

| Concern | Mechanism |
| --- | --- |
| Identity and provenance | [`.orion/project.json`](../.orion/project.json), validated by `pnpm orion:check` |
| Clean-baseline contract | [`.orion/derivation.json`](../.orion/derivation.json): foundation-only paths, project-owned files and their templates, and the foundation workspace package scope |
| Immutable starting point | `foundation.initializedFromCommit`: the published Orion commit the project was initialized from; never changes |
| Current foundation | `foundation.baselineCommit`: the newest Orion commit integrated and validated through a reviewed merge |
| Canonical upstream | Local remote `orion-upstream`: fetch-only (its push URL is disabled), fetches no tags, and is tracked by no local branch |
| Product repository | Recorded as `repository.url`; each clone's `origin` is that repository or a fork or mirror of it, never the foundation ([remote rules](#remote-rules)) |

In the Orion repository the manifest has `"kind": "foundation"` and only describes Orion. A derived project's manifest (schema version 2) has `"kind": "project"` and additionally records its npm `packageScope` and its foundation ancestry. The Living Documentation Portal links source files to the manifest's repository.

A derived project inherits [Apache-2.0-licensed Orion source](../LICENSE). The project remains responsible for licensing its independently created product code and for applicable obligations of inherited and third-party material; Orion's license does not choose the project's overall license.

## Before you start

### What you decide and provide

Only the first two inputs are required. Product decisions such as scope, license, identity provider, deployment, and branding are not needed to initialize; the new project's plan and human actions track them afterward.

| Input | Option | How the project uses it | Rules |
| --- | --- | --- | --- |
| Project name | `--name`, required | Manifest `name`, README and documentation titles, browser title, web shell, portal, OpenAPI title (`<name> API`), plan, human actions, and the initialization commit message | 1–80 letters, digits, spaces, dots, underscores, or hyphens, starting with a letter or digit; accented letters are allowed |
| Product repository | `--repository`, required | Recorded, normalized, as `repository.url`; configured as `origin` | HTTPS, SSH, or scp-like URL of the repository the project will publish to; it need not exist yet. It must not embed credentials, use a non-default SSH port (supply its HTTPS URL instead), or identify Orion ([repository identities](#remote-rules)) |
| Package scope | `--package-scope`, optional | Workspace packages `@<scope>/api`, `@<scope>/web`, and `@<scope>/sdk`, the root package `<scope>`, and the telemetry service name `<scope>-api` | Defaults to the name in lowercase, without accents, with other characters replaced by hyphens (`Pedido Fácil` → `@pedido-facil`). Otherwise `@` and 1–50 lowercase letters, digits, or hyphens, starting with a letter or digit, and not the foundation scope `@orion` |
| Orion revision | optional | Becomes `foundation.initializedFromCommit` and the first `foundation.baselineCommit` | Defaults to the latest commit on Orion's `main`. Any commit on `main` that contains `.orion/derivation.json` may be chosen; [stable tags](versioning.md) name released points. A revision from before the clean-baseline contract runs its own older initialization and produces that revision's layout instead |

### Prerequisites

- Git with `user.name` and `user.email` configured, Node.js 24.13.0, and pnpm 11.25.0.
- A running Testcontainers-compatible container runtime: initialization regenerates the database reference from a migrated PostgreSQL.
- Playwright Chromium for the browser tests in `pnpm validate` ([setup](setup.md#prepare-a-clean-checkout)).
- A fresh, full clone of Orion that contains no other work. Shallow clones cannot preserve Orion's ancestry.
- Permission to create the product repository before publishing. Initialization never contacts the product repository: it creates no repositories and pushes nothing.

## Start a new project

1. Clone the full history without Orion's release tags to keep version names available for the product. To start from an older published Orion revision, use its commit SHA and run `git reset --hard <commit>` on `main` in this fresh clone before initializing.

   ```sh
   git clone --no-tags https://github.com/GabriellMDias/Orion.git acme-ledger
   cd acme-ledger
   pnpm install --frozen-lockfile
   ```

2. Preview the changes. Initialization checks local preconditions and lists the actions. It warns about existing local tags and leaves them untouched. In an older clone, inspect `git tag --list` before publishing any product tags. The upstream's fetch settings affect future fetches only.

   ```sh
   pnpm orion:init-project --name "Acme Ledger" --repository git@github.com:acme/acme-ledger.git
   ```

3. Initialize. Add `--package-scope @acme` to choose a scope other than the default. Only the literal flag `--apply` requests changes. Omit it to preview. Both initialization and pruning reject `--apply=false`, `--apply false`, duplicate options and extra arguments before writing.

   ```sh
   pnpm orion:init-project --name "Acme Ledger" --repository git@github.com:acme/acme-ledger.git --apply
   ```

4. Verify the result. `pnpm orion:status` shows the identity, package scope, and recorded Orion commits; the last commit is `Initialize Acme Ledger from Orion <commit>` on top of Orion's history.

   ```sh
   pnpm orion:status
   git log --oneline -2
   pnpm validate
   ```

5. Create an empty repository at the URL you supplied, without a generated README, license, or ignore file (project human action PH-01), and publish:

   ```sh
   git push -u origin main
   ```

Initialization refuses, without changing anything, when:

- the checkout is not the repository root, is shallow, or has uncommitted or untracked changes (ignored files such as `node_modules/` and `.env.local` are allowed outside removal targets);
- the manifest already describes a project, `docs/project/` exists, or an `orion-upstream` remote exists;
- `main` is not checked out, any configured `origin` URL does not identify the canonical Orion repository, or `HEAD` has commits that are not on `origin/main`;
- the project name is invalid, the package scope is not a valid npm scope or equals the foundation scope, the repository URL embeds credentials, uses a non-default SSH port (see [repository identities](#remote-rules)), or identifies the Orion repository;
- the derivation contract is invalid or a template is missing;
- the migration release registry records durable releases, which would describe another deployment;
- Git has no committer identity.

With `--apply`, it:

1. writes the project manifest;
2. removes every foundation-only path;
3. renders the project-owned files with the project name, repository, package scope, date, and Orion baseline;
4. renames the workspace package scope in package manifests, `pnpm-lock.yaml`, and source, and names the root package after the scope (authored Markdown and ADRs are not rewritten);
5. regenerates workspace links, the Prisma client, API and database references, SDK types, and portal data;
6. commits `Initialize <name> from Orion <commit>` on top of Orion's history, renames `origin` to the protected `orion-upstream`, and adds the project repository as `origin`.

It never creates remote repositories or pushes. If a step before the commit fails, it restores the clean checkout; run `pnpm install --frozen-lockfile` before retrying.

## What carries over, what is removed, and what is adapted

| Outcome | Content |
| --- | --- |
| Preserved from the foundation | Architecture, principles, policies, accepted ADRs, setup and validation guides, runbook guidance, and this guide; the validation gate, agent instructions, CI workflow, and Renovate configuration; the API runtime (configuration, telemetry, health, error registry, module contract, PostgreSQL client, optional JWT verification); the web shell and Living Documentation Portal; the SDK package; the derivation tooling and contract; Orion's full Git history |
| Removed as foundation-only | Orion's Approval Request reference implementation: its API feature, Prisma models, migration, metadata, runtime grants, smoke, tests, web module, browser tests and journeys, and domain documentation. Orion's own implementation plan, human actions, and acceptance and release history |
| Adapted or created for the project | The manifest (`kind: project`, name, package scope, provenance), `README.md`, empty API and web composition files, neutral identity assets, page, layout and theme, the project's plan, design brief, human actions and [product decision index](adr/authoring.md#identity-and-metadata) under `docs/project/`, workspace package names, lockfile, imports, generated references, portal data and the remotes `origin` and `orion-upstream` |
| Kept as the foundation's technical namespace | `ORION_*` configuration names, `orion_*` token claims and database role names, the `Orion required gate` check name, the `.orion/` directory, the `orion:*` commands, and the `orion-upstream` remote. Renaming them would touch shared files throughout the repository and conflict on every upgrade; the check name is also referenced by branch protection. Accepted ADRs keep their original wording |

The [content ownership](#content-ownership) contract defines these categories precisely and how each behaves during upgrades.

## A newly derived project

The full internal engineering catalog, generators, references, search, previews, and `/docs` development workflow remain in the repository for developers and AI agents. Default production builds exclude the portal and its generated assets through [the build boundary](architecture/living-documentation.md#build-and-deployment-boundary). This requires no generated environment setting or manifest schema change. The application owns its UI and any product/public documentation sources; the internal catalog is never automatically published. Existing projects adopting this change follow [the migration guidance](architecture/living-documentation.md#existing-project-migration).

Immediately after initialization the repository contains:

| Area | State |
| --- | --- |
| Identity | `README.md`, `<title>`, the web shell, the portal, the OpenAPI title (`<name> API`), and the telemetry service name (from `@<scope>/api`) use the project name; workspace packages are `@<scope>/api`, `@<scope>/web`, and `@<scope>/sdk`; the brand mark is a neutral placeholder |
| API | The shared runtime with health endpoints, configuration, telemetry, error registry, module contract, PostgreSQL client, and optional JWT verification; `apps/api/src/modules.ts` composes no modules |
| Database | The Prisma schema folder with only shared configuration, no migrations, no metadata or grants, an empty release registry, and a generated database reference stating that no application tables exist |
| Web | Shared routing and the Living Documentation Portal. A neutral home page, product layout and theme replace the demonstration. `apps/web/src/modules.tsx` mounts no module routes. |
| Documentation | Shared architecture, policies, foundation ADRs, setup, validation, runbook guidance, this guide, the project's README, plan (PJ-01 to PJ-06), human actions (PH-01 to PH-07), [design record](#product-design-approval) and product decision index at `docs/project/adr/README.md` |
| Tooling and CI | Unchanged validation gate, agent instructions, CI workflow, Renovate configuration, and derivation commands |
| Provenance | Orion's full history plus the initialization commit; `foundation.initializedFromCommit` and `foundation.baselineCommit` both name the Orion commit; `orion-upstream` fetch-only; `origin` the project repository |
| Worktree | Clean; nothing is pushed until you publish |

`pnpm validate` passes in this state, including the shell and portal browser journeys.

## Next steps after creation

The project's [README](../README.md) routes to its plan and human actions, which track these steps with stable IDs.

1. **Publish and validate (PH-01, PJ-01).** Push `main` to the new repository and confirm that `pnpm validate` passes locally and that the repository's CI runs.
2. **Protect the repository (PH-02 to PH-04).** Require pull requests and the `Orion required gate` check on `main`, keep merge commits available for foundation upgrades, enable Renovate, and enable the applicable GitHub security controls. Settings verified for Orion do not apply to the new repository.
3. **Onboard contributors.** Each clone needs `pnpm install --frozen-lockfile` and the local configuration from [setup](setup.md). Run `pnpm orion:upstream` and `git fetch orion-upstream` in any clone that will inspect or perform foundation upgrades; clones receive no `orion-upstream` remote automatically.
4. **Define the product (PH-05, PJ-02).** Record the product scope, actors, first capabilities, data classification, and acceptance criteria, then replace the README introduction and current state.
5. **Review visual direction (PH-07, PJ-06).** Follow [product design approval](#product-design-approval) before starting product screens.
6. **Apply the agreed foundations (PJ-04).** Establish the theme, layout and shared interaction patterns. Replace the brand mark and regenerate the touch icon as described under [web identity](../apps/web/README.md#identity).
7. **Build the first module (PJ-03).** Add its schema, reviewed migration, contract, SDK use, web workflow, tests, and documentation as described for [API modules](../apps/api/README.md#modules) and [web modules](../apps/web/README.md#modules), and compose it in `apps/api/src/modules.ts` and `apps/web/src/modules.tsx`. [Orion's reference implementation](#orions-reference-implementation) shows a complete module.
8. **Decide the product license (PH-06)** before distribution requires it.
9. **Add conditional work when it becomes real (PJ-05).** An identity provider, durable releases, or a deployment environment become new tasks and human actions in the project's own files.

Keep the project's plan and human actions current as work proceeds; `AGENTS.md` routes contributors and agents to them through the README's Current state.

## Product design approval

Open `docs/project/design/README.md` in the derived checkout. Its [template](../tooling/project/templates/design/README.md.tmpl) links visual identity, layout, interaction patterns and references. Inspect existing decisions, then review the primary users and task, target devices, desired density, brand materials, accessibility, theming and library constraints with the owner. For an undecided owner, show three distinct proposals of the same realistic screen with synthetic data. `pnpm ui:catalog` exposes illustrative directions at `/docs/design-system/directions`. Tailor proposals to the actual task. Record the owner's choice or requested adjustments and retain review evidence. Apply the agreed foundations through [product-owned files](#content-ownership) and follow [component reuse practices](architecture/web-components.md#inspect-before-implementing).

For projects initialized with this brief, `pnpm orion:check` checks the four decision fields immediately after the title as separate Markdown paragraphs. Keep `pending` during discovery. While pending, leave `apps/web/src/modules.tsx`, `home.tsx` and `product-layout.tsx` at their initial template contents, including comments. The check compares those three files to their templates at `foundation.initializedFromCommit`, with line endings and outer whitespace normalized. Backend changes, UI experiments outside these entry points, catalog work and theme studies can proceed. On approval, set `approved`, record the reviewer or responsible role, a valid ISO calendar date and the chosen direction. The check verifies the record format and the three entry points. Human review still verifies consent, suitability, actual styling and evidence.

Existing projects initialized before the design templates retain their prior workflow. To adopt the process, copy the [design templates](../.orion/derivation.json) to their product paths, substitute the name, link the brief from the README and add the decisions to the existing plan and checklist using available IDs. On upgrade, preserve existing visual assets and custom layouts. Review any changes to `styles.css` and `shell.tsx` and move existing product presentation into `product-layout.tsx` and `design/` as appropriate. Preserve the shared routing and internal portal boundary. The initial-template comparison applies only to new projects.

## Content ownership

[`.orion/derivation.json`](../.orion/derivation.json) divides Orion's content into three categories. `pnpm orion:check` enforces the boundaries in both Orion and projects.

| Category | Contents | In Orion | In a new project | Upgrade behavior |
| --- | --- | --- | --- | --- |
| Shared foundation | Architecture, policies, ADRs, tooling, CI, the API runtime and module contract, the web shell and portal, generated-reference machinery, and `.orion/derivation.json` | Present; must not import, link to, name, or describe foundation-only content | Identical to Orion except for package-scope renames | Normal three-way merges; product changes to the same lines need review |
| Foundation-only | Orion's reference implementation and Orion's own implementation plan, human actions, and acceptance history | Present | Absent | Review `pnpm orion:prune`, then remove verified incoming paths with `pnpm orion:prune --apply` |
| Project-owned | `README.md`, `apps/api/src/modules.ts`, `apps/web/src/modules.tsx`, `home.tsx`, `product-layout.tsx`, `design/tokens.css`, `design/theme.css`, the brand mark and touch icon, `docs/project/implementation-plan.md`, `docs/project/human-actions.md`, `docs/project/design/`, `docs/project/adr/README.md` | Orion composes its own example and ships templates for project documentation | Rendered from [templates](../.orion/derivation.json) at initialization, then owned by the project | Keep each project's files and deliberately port relevant upstream facts |
| Generated | OpenAPI, SDK types, configuration/error/database references, portal data | Derived from Orion's sources | Regenerated from the project's sources at initialization | Resolve source conflicts, then regenerate; never hand-merge |

`AGENTS.md` routes implementation work to the plan and human actions linked from the README's Current state; in a project that is `docs/project/`. Orion's completed human actions verified settings for the Orion repository only; initialization creates pending project actions for the new repository's equivalents.

## Orion's reference implementation

The Orion repository composes a complete Approval Request module that demonstrates the architecture from database to browser and is exercised by Orion's validation gate. It is foundation-only: initialization removes it, and no project-owned or shared file refers to it. To study it while building a module, read it in Orion at the commit recorded as the project's baseline, for example in a separate Orion clone or with `git show <baseline>:<path>` after `git fetch orion-upstream`. The paths it occupies are listed in [`.orion/derivation.json`](../.orion/derivation.json). Copy patterns, not the feature: a product module belongs under its own name and is composed in the project's `modules.ts` and `modules.tsx`.

### Find the exact example

The product starts with empty composition files. Recover the source map and implementation conventions at the recorded baseline from local Git history. This works offline with a complete clone and leaves the working tree untouched.

PowerShell

```powershell
$baseline = (Get-Content -Raw .orion/project.json | ConvertFrom-Json).foundation.baselineCommit
git show "${baseline}:docs/foundation-acceptance.md"
git show "${baseline}:docs/domains/approval-request-implementation.md"
```

POSIX shell

```sh
baseline=$(node -p "require('./.orion/project.json').foundation.baselineCommit")
git show "$baseline:docs/foundation-acceptance.md"
git show "$baseline:docs/domains/approval-request-implementation.md"
```

Follow the evidence map with `git show <baseline>:<path>`. Inspect source together with its tests. Follow the current project's policies if the example predates a change.

## Provenance and foundation upgrades

Initialization records the Orion commit in both `foundation.initializedFromCommit`, which never changes, and `foundation.baselineCommit`. Because the project keeps Orion's history, Git can compute what changed upstream since the baseline and merge it with a normal three-way merge. Each upgrade merges a newer Orion commit with its history and then records it as the new baseline. `pnpm orion:check` verifies that the baseline is an ancestor of `HEAD`, and `pnpm orion:status` compares it with a fetched `orion-upstream`. The derivation contract travels with every upgrade. [Reviewed pruning](#preview-and-apply-pruning) keeps the project free of foundation-only content and preserves its own package scope. A project can identify a [stable Orion release](versioning.md) when its initialization commit matches that tag, while the manifest continues to record the exact commit SHA.

### Inspect provenance

```sh
pnpm orion:status
```

It prints the project identity and package scope, the initialization and recorded baseline commits, whether `orion-upstream` is configured and fetch-only, and, after `git fetch orion-upstream`, how many upstream commits follow the baseline and whether integrated commits are not yet recorded. It does not fetch or change anything.

`pnpm orion:check` runs in `pnpm validate`.

- In Orion, it validates the manifest and derivation contract, requires every foundation-only path and template to exist, and rejects shared tracked files that link to, import, name, or mention foundation-only content. Derivation tooling, ADRs, this guide, and generated output are exempt.
- In a project, it validates the manifest and contract, requires the project plan and human actions and the root package name of the recorded scope, rejects any foundation-only path and any remaining reference to the foundation package scope in code or configuration, requires both recorded commits to exist with the initialization commit an ancestor of the baseline and the baseline an ancestor of `HEAD`, and applies the [remote rules](#remote-rules). It needs full history; CI already uses `fetch-depth: 0`.

### Remote rules

Git remotes are local configuration, so other clones of the project do not receive `orion-upstream`. Configure it in any clone with:

```sh
pnpm orion:upstream
git fetch orion-upstream
```

| Remote | Rule | Enforced by |
| --- | --- | --- |
| `origin` | Must not identify the Orion foundation through its fetch or push URL, so product work never has the foundation as its normal push target. It need not equal the project's `repository.url`: contributors may work through a fork or mirror. | `pnpm orion:upstream` refuses; `pnpm orion:check` fails |
| `orion-upstream`, when present | Its fetch URL must identify the foundation repository recorded in the manifest. | `pnpm orion:upstream` refuses; `pnpm orion:check` fails |
| `orion-upstream`, when present | Its only push URL must be the disabled `orion-upstream-is-fetch-only`. | `pnpm orion:check` fails and directs you to rerun `pnpm orion:upstream` |
| `orion-upstream`, when absent | Valid; a normal clone has no foundation remote until a developer configures it. | — |
| Local branches | No local branch may track `orion-upstream`; an argument-free `git pull` would otherwise merge foundation changes outside a reviewed upgrade. | `pnpm orion:check` fails and directs you to rerun `pnpm orion:upstream` |

`pnpm orion:upstream` adds `orion-upstream` from the manifest when absent, replaces every push URL of it with the disabled one, disables its tags, and removes upstream tracking of it from every local branch. It is safe to rerun.

Repository identities compare as normalized HTTPS URLs, so HTTPS, SSH, and scp-like forms of the same repository match. Host names are case-insensitive, but repository path case is significant because self-hosted servers may treat `acme/Ledger` and `acme/ledger` as different repositories: accepting a URL as a given repository, as for `orion-upstream` or the `origin` checked before initialization, requires the exact path. Refusing a URL because it could reach the foundation, as for `origin` or a new project's repository, ignores path case, because hosts such as GitHub resolve differently cased paths to the same repository. An explicit non-default HTTPS port is part of the identity: `https://git.example.com:8443/acme/ledger` differs from `https://git.example.com/acme/ledger`, while `:443` is the same endpoint as no port. A non-default SSH port only selects the SSH transport and does not identify the HTTPS endpoint, so such a URL is refused as a project repository and never matches the foundation; supply the repository's HTTPS URL instead.

## Upgrade to a newer Orion revision

An upgrade is a normal reviewable engineering change on a branch. Nothing is applied automatically, and semantic conflicts are resolved by people or agents under review. Tags help humans choose a known release point but do not change this workflow. Ordinary conflicts in project-modified shared files do not by themselves indicate a MAJOR Orion release.

1. Run `git fetch orion-upstream` and `pnpm orion:status`. Review upstream changes with `git log --oneline <baseline>..orion-upstream/main` and `git diff <baseline> orion-upstream/main`, including ADRs, policies, migrations, tooling, and `.orion/derivation.json`.
2. Choose the candidate commit; it must be on `orion-upstream/main`. Create a branch, for example `git switch -c codex/orion-upgrade/<short-commit>`, and run `git merge --no-ff --no-commit <commit>` so even a conflict-free merge remains available for inspection and regeneration before committing.
3. Resolve and stage conflicts in `.orion/project.json`, `.orion/derivation.json`, the release registry and `package.json` first if they prevent the command from loading. While the merge is open, run `pnpm orion:prune` and inspect the path list. Apply the reviewed plan with `pnpm orion:prune --apply` according to the [pruning safeguards](#preview-and-apply-pruning).
4. Resolve remaining conflicts according to [content ownership](#content-ownership). Keep the project's version of project-owned files and merge shared files. Git may also change project-owned files automatically without a conflict. Inspect every `projectFiles` path in `.orion/derivation.json`, restore existing project-owned files from the pre-merge project commit (for example `git restore --source=<project-commit> --staged --worktree -- README.md`), and deliberately port any needed upstream facts. Do not blindly restore paths absent from that commit. New composition seams in a schema version 1 migration need product behavior ported into them. Never hand-merge generated output. Run the generators from step 5, then stage their results (for example `git add -A apps/web/src/generated docs/generated packages/sdk/src/generated`), which resolves conflicts in generated files, including ones the project's output no longer contains. Rerun the preview after staging resolutions, applying any further reviewed changes until the preview reports no outstanding work. Review semantic interactions with product code even where Git reports no conflict.
5. Run `pnpm install --frozen-lockfile`, `pnpm db:generate`, `pnpm -C apps/api references:write`, `pnpm -C packages/sdk generate`, `pnpm docs:references:write`, and `pnpm validate`. Commit the merge.
6. Run `pnpm orion:record-baseline <commit>`. It refuses unless the worktree is clean and `orion-upstream` exists and satisfies the [remote rules](#remote-rules). It then fetches `main` from that verified foundation, so refs fetched earlier from another repository cannot vouch for the commit. Finally it requires the commit to be on `orion-upstream/main`, descend from the recorded baseline, and already be an ancestor of `HEAD`. Commit the manifest change, rerun `pnpm validate`, and open the pull request against the project's `main`.
7. Merge the pull request with a merge commit. Squash or rebase merges discard Orion's commit identities, and `pnpm orion:check` then fails because the recorded baseline is not an ancestor of `HEAD`. The project repository must therefore keep merge commits enabled (project human action PH-02). This applies only to Orion upgrade pull requests.

If the project's default branch requires pull requests, as PH-02 establishes, the merge and baseline update reach `main` together through that pull request. Record the upgrade and any project-specific follow-up in the project plan.

**Existing product decisions.** When reviewing the files in step 4, preserve all published decision IDs and links. Older projects can create `docs/project/adr/README.md` from the [product index template](../tooling/project/templates/product-decisions.md.tmpl) when adding a decision. Replace the project name placeholder, link the index from the project README and follow the [separate product numbering policy](adr/authoring.md#identity-and-metadata).

### Preview and apply pruning

**Compatibility change.** Earlier revisions applied `pnpm orion:prune` immediately. This revision requires a separate `--apply` flag for writes. This is a breaking upgrade workflow change under [foundation versioning](versioning.md#compatibility-meaning). Update automation when adopting it. Before the first preview, confirm that the merged CLI in `tooling/project/cli.ts` includes `orion:prune [--apply]`. Older CLIs can still delete files on a bare invocation.

The preview lists removal paths, workspace scope edits and unresolved shared files. Applying recomputes the plan and checks the current worktree and index before making changes. Only changes during an active merge of a successor of the recorded baseline from the fetched, protected `orion-upstream` branch are eligible. Keep the checkout dedicated to the upgrade while running the command.

- For removal, both contracts must identify the path as foundation-only. Git removes verified tracked files, including incoming changes from modify/delete conflicts. The command refuses project changes, staged or local edits that differ from the incoming files, untracked or ignored files inside affected paths, linked targets and recorded durable migrations. Preserve local work elsewhere or resolve those cases manually. Follow [migration policy](database/migrations.md) for any uncertain release history.
- Scope edits apply only to resolved, tracked files and preserve project-owned files. Stage reviewed resolutions first. Unstaged edits in a file needing a scope change stop the entire operation.
- After applying, review `git diff --cached` and `git status`. Repeating the preview on a clean result reports no changes. Outside an upgrade, investigate unexpected paths or scope references directly.

## Migrate a project from schema version 1

Projects initialized before the clean-baseline contract have a schema version 1 manifest with `referenceImplementations`, Orion's plan, human actions, and acceptance report, and usually the Approval Request implementation and `@orion/*` packages. After merging an Orion revision that contains this contract, `pnpm orion:check` refuses the old manifest. Migrate in the upgrade branch:

1. If the project adopted Approval Request as product behavior, move its code, schema, metadata, grants, and tests out of the foundation-only paths first (for example to `src/features/<product-module>/` and matching paths under the module's own name). Preserve every released migration at its original path and remove that path from the project's `foundationOnly` list in `.orion/derivation.json`; never rename or delete it. Verify uncertain release status under [migration policy](database/migrations.md) before classifying a migration as removable. Only genuinely unreleased reference migrations may be removed or renamed. `orion:prune` refuses removal of recorded durable migrations.
2. Edit `.orion/project.json`: set `schemaVersion` to `2`, remove `referenceImplementations`, and add `"packageScope": "@<scope>"`.
3. During the upgrade merge, preview `pnpm orion:prune` and apply reviewed changes with `pnpm orion:prune --apply`. Review any locally changed example files individually and preserve product work before continuing.
4. Replace the project-owned files that still carry Orion's content: render `README.md`, `apps/api/src/modules.ts`, `apps/web/src/modules.tsx`, and the brand assets from the [templates](../.orion/derivation.json) (substituting each `{{PLACEHOLDER}}`), keeping existing project-specific text. Keep `docs/project/`; remove its references to Orion's plan, human actions, acceptance report, and reference implementation, and port the maintenance rules from the plan and human-action templates.
5. Regenerate as in [upgrade step 5](#upgrade-to-a-newer-orion-revision), run `pnpm validate`, and continue with baseline recording.

## Contributing improvements back to Orion

Product work never goes to `orion-upstream`; its push URL is disabled. To improve the foundation itself, make the change in a separate clone of Orion and submit it there under Orion's own review, then adopt it in projects through the upgrade workflow. Do not move product code, requirements, or history into Orion. In Orion, keep new shared content independent of foundation-only content; extend `.orion/derivation.json` when adding foundation-only or project-owned files.

## Limits

- Provenance proves which Orion commits are ancestors of the project; it does not prove that the project still follows every inherited policy. Validation and review remain the enforcement.
- `pnpm orion:check` can verify that the recorded baseline is integrated, but only `pnpm orion:status` with a fetched upstream can report newer integrated commits that were not yet recorded.
- Upgrades that change foundation-only or project-owned files conflict in projects; projects that diverge heavily from shared files should expect more conflicts there.
- The isolation check matches links, imports, path names, and listed terms; it cannot judge whether shared prose implicitly assumes the reference implementation. Review remains necessary.
- The immutable Git commit remains the exact foundation revision and provenance identity. [Foundation versioning](versioning.md) assigns human-readable tags only to deliberate stable release points; commits between tags remain usable by SHA.
