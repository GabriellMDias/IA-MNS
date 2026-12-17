# Validation

## Current availability

The repository has a pnpm workspace, a committed lockfile, and local validation tooling. Install Node.js 24.13.0 and pnpm 11.25.0 (pinned in `.node-version` and `package.json`), then run from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm validate
```

`pnpm validate` runs the independently available checks below in order and stops at the first failure. It is non-interactive and does not fix tracked files. Run a narrower script to diagnose a particular failure.

| Command | Current check |
| --- | --- |
| `pnpm format:check` | Prettier checks source and configuration files. Existing authored Markdown is covered by structural checks below, not a repository-wide Prettier baseline. |
| `pnpm lint` | ESLint Flat Config checks JavaScript and TypeScript; TypeScript uses typescript-eslint's type-aware rules. |
| `pnpm typecheck` | Strict TypeScript checking of repository tooling, API, generated SDK wrapper, web source, and browser/E2E test code. |
| `pnpm ui:inventory` / `pnpm ui:test` | Require classified reusable UI, reviewed drafts, compatible documented props and compiling static snippets. Temporary fixtures exercise scaffold safety, missing metadata, aliases and incompatible contracts. Compiled examples are covered by web type checking. |
| `pnpm architecture` | dependency-cruiser follows source and type-only edges, including workspace exports and Node built-ins, and checks resolution, cycles and boundaries. |
| `pnpm architecture:test` | The actual command runs against a permitted SDK edge and forbidden imports. Additional fixtures cover flat domains, cycles, server packages and emitted artifacts. |
| `pnpm docs:check` | Tests repository-file discovery, then checks local Markdown targets and heading anchors, single top-level headings, ADR filenames/metadata/index entries, and reachability from the root README. Like the portal, includes tracked and non-ignored new documents; ignored private notes are not repository documentation. It does not verify external URLs or the meaning of a document. |
| `pnpm agents:check` / `pnpm agents:test` | Rejects committed instruction copies such as `CLAUDE.md` or `GEMINI.md`, requires the Gemini CLI adapter to set only `context.fileName: ["AGENTS.md"]`, and keeps each root-to-directory `AGENTS.md` chain within 32 KiB; tests use disposable Git repositories. See [agent instructions](architecture/agent-instructions.md). |
| `pnpm env:example:check` | Compares the safe root `.env.example` with API TypeBox configuration reference metadata and verifies its active development value parses. Runtime and migration credentials remain separate. |
| `pnpm release:check` / `pnpm release:test` | Verifies recorded durable migration SQL and append-only release history against Git; fixture tests prove tampering fails and unrecorded migrations remain refinable. An empty registry records no release but does not certify that no private durable environment exists. |
| `pnpm orion:check` / `pnpm orion:test` | Validates [`.orion/project.json`](../.orion/project.json) and the [derivation contract](../.orion/derivation.json). In the Orion foundation it verifies that shared files never depend on foundation-only content. In a derived project it requires the project plan and human actions and the root package name of the recorded package scope, rejects foundation-only content and the foundation workspace package scope, requires the recorded Orion commits in history with the baseline an ancestor of `HEAD`, and applies the [remote rules](project-derivation.md#remote-rules) to the clone's `origin` and any `orion-upstream`. Tests initialize, prune, protect, upgrade, work through a fork, and refuse unsafe states in disposable local Git repositories. See [project derivation](project-derivation.md). |
| `pnpm references:check` | Checks configuration, errors, OpenAPI, migrated PostgreSQL and [route parity](../apps/api/scripts/route-contracts.ts). Anonymous probes check [bearer protection](api/principles.md#authentication) per operation with synthetic verification and inert handlers. Regenerates SDK types in isolation and compares them with committed output. Run `pnpm db:generate` first. Text comparisons normalize checkout line endings. |
| `pnpm docs:references:check` | Derives the portal catalog, local Markdown/reference pages, search shards, and component Markdown; rejects incomplete metadata, unsafe source content, or missing/stale/orphaned generated output. `pnpm docs:references:write` intentionally regenerates these artifacts. |
| `pnpm docs:references:test` | Tests deterministic generation, local links/heading IDs, hostile content, supported schema/reference handling, large inventories, and generated-output lifecycle. |
| `pnpm test` | Runs API Vitest tests, including module tests against migrated PostgreSQL and replay of every active curated AI evaluation case, and web component tests in a real Chromium-family browser through Vitest Browser Mode/Playwright. The browser runner listens on a port the operating system assigns, with `strictPort`, instead of Vitest's fixed 63315, which Windows can place in a dynamically excluded port range. |
| `pnpm docs:isolation:test` | Builds actual default and explicit internal artifacts in temporary directories; inspects included modules and emitted assets, checks production routes/search/previews in Chromium, preserves application-owned help at `/docs`, and rejects accidental product imports. Tests fail-closed selection and internal-access acknowledgement without imposing a product home layout. Host access controls require separate deployment evidence. |
| `pnpm build` | Emits Node-compatible ESM for `apps/api` and a static Vite production build for `apps/web` to ignored `dist/` directories, then checks browser assets for known server-only markers. |
| `pnpm smoke` | Starts the emitted API to check invalid configuration, trace propagation, failed OTLP export, and health; runs the compiled operational commands (`identity-keys`, `config-check`, `database-deploy`, `identity-bootstrap`) on their refusal and success paths; starts the emitted API serving the emitted web build over an internal HTTPS listener with a disposable certificate from the `openssl` command (present on CI runners and in Git for Windows); then runs each module process smoke in `apps/api/scripts/smoke/` against the same build. |
| `pnpm test:e2e` | Runs Playwright Test in Chromium against the emitted API and the actual Vite web app: the application shell, local documentation navigation/search, safe API exploration, responsive/keyboard behavior, and axe accessibility scans. Module journeys in `apps/web/test/e2e/<module>/` add their own fresh migrated Testcontainers PostgreSQL with a separate restricted runtime role and signed synthetic identities. The `served` project repeats the identity journeys (bootstrap through the compiled command, embedded and direct PDT sign-in with the `/api` callback, local second factor, hostile framing) against the emitted API serving the default product build at one origin. Feature catalog journeys separately build a disposable internal artifact with explicit build and runtime opt-ins, leaving the ordinary `dist/` free of internal documentation. |

The production image and installation rehearsal are not part of `pnpm validate`: they need a Linux Docker host and root. CI runs them in the production-deployment job; locally, Linux hosts run `sudo infra/production/rehearsal/run.sh --source "$PWD" --ref HEAD`, and other hosts run it inside the runner image described in [`runner.Dockerfile`](../infra/production/rehearsal/runner.Dockerfile) with the Docker socket mounted.

`apps/sankhya-addon` is a Gradle project outside the pnpm workspace ([ADR-0026](adr/0026-host-ia-mns-in-sankhya-om-through-an-in-repository-add-on.md)). Prettier, ESLint and `pnpm docs:check` exclude its sources and the Sankhya-supplied template text; its own `README.md` and `AGENTS.md` remain covered by the documentation checks and the portal. No pnpm command builds or tests it: its [local guide](../apps/sankhya-addon/README.md#build-and-verification) lists the Gradle build and the checks in the Sankhya development environment, and reports must say when those were not run.

`pnpm eval:conversation` runs the separate synthetic conversational corpus, including semantic composition and attachment tools; `--subject model` is opt-in provider evaluation with the existing configured key. Scripted conversational replay is part of API tests; provider runs are not part of the full gate.

`pnpm eval` ([AI evaluation](architecture/ai-evaluation.md)) is not part of `pnpm validate`: its scripted run repeats the replay already in `pnpm test`, while live-model, capture, synthesis and simulation commands need provider or database credentials, consume quota and write only ignored local reports. The product commands `pnpm -C apps/api products:catalog` and `products:regression` ([semantic product resolution](architecture/semantic-product-resolution.md#maintaining-the-catalog)) are likewise local: they need the VR Master account (and the model for the regression) and are not part of the gate, which covers product lookup with synthetic PostgreSQL and scripted model output. Sankhya commands `products:sankhya:sync` and `products:sankhya:regression [--model]` are likewise opt-in read-only live checks; the gate covers its compiler, metadata drift, privilege/transaction boundaries and shared state with synthetic fixtures ([evidence and limitations](domains/sankhya-product-lookup.md#validation-evidence-and-remaining-work)).

Use `pnpm format` only when an intentional formatting edit is needed; it writes files and is separate from `pnpm validate`. A formatting failure names the file; type, lint, architecture, and documentation failures report the relevant source location or import/link. Repair the canonical source and rerun the failing script, then the aggregate command.

Tracked text uses LF through `.gitattributes`; reference comparisons normalize checkout line endings. Preserve content when correcting line endings, and do not hide drift by regenerating tracked references.

`pnpm release:checksums <full-deployed-commit-sha>` prints candidate migration source hashes for the [release recording workflow](database/release-evolution.md); it does not record a release or verify what a database applied.

The API runtime, generated SDK, web application, and living documentation portal exist. `pnpm validate` first generates the ignored Prisma client. API references, integration tests, and browser E2E require a Testcontainers-compatible runtime. Browser tests require Playwright Chromium (the local Windows Vitest provider can use installed Edge). CI installs Chromium and its system libraries before running the same validation command. [IA-MNS identity](domains/identity.md) owns sessions and tokens. Tests use synthetic credentials and provider fixtures. A GitHub Actions workflow invokes `pnpm validate`. Its execution and required-check settings are tracked in [CI status](architecture/continuous-integration.md). First-party workspace dependencies use `workspace:`.

## Accepted responsibilities

The [validation ADR](adr/0003-establish-repository-validation-and-architecture-enforcement.md), [testing ADR](adr/0009-establish-testing-strategy-and-tooling.md), and [CI ADR](adr/0011-establish-continuous-integration-dependency-automation-and-supply-chain-security-strategy.md) govern implementation.

| Responsibility | Accepted mechanism |
| --- | --- |
| Formatting checks | Prettier; separate checking from automatic fixes |
| Static analysis | ESLint Flat Config and typescript-eslint, with typed linting where useful |
| Type checking | TypeScript compiler; test execution and linting do not replace it |
| Dependency boundaries | dependency-cruiser, derived from [dependency rules](architecture/dependency-rules.md) |
| Pure logic | Vitest in Node.js |
| Infrastructure integration | Vitest with real dependencies; Testcontainers and migrated PostgreSQL for persistence behavior |
| Browser-dependent component/feature behavior | Vitest Browser Mode with the Playwright provider |
| Complete browser journeys | Playwright Test; Chromium initially, additional browsers according to product requirements |
| Derived artifacts and documentation | Consistency, links, metadata, and generation checks when their canonical sources and tooling exist |

The canonical workflow must be deterministic, non-interactive, composable, and non-mutating with respect to tracked source files. Explicit formatting/fix operations remain separate. Managed generated or ignored execution artifacts are not source modifications.

Add validation capabilities only when their implementations exist. Individual responsibilities should remain independently runnable where practical. CI must invoke the same validation capabilities rather than maintain different correctness logic. See [CI policy](architecture/continuous-integration.md).

## Focused checks

Run from the repository root after [setup](setup.md#prepare-a-clean-checkout). These short routes give feedback during development. Keep `pnpm validate` for the final change. When generating outputs, follow [the regeneration order](setup.md#validate-regenerate-and-build).

| Change | Inspect first | Early feedback |
| --- | --- | --- |
| [First product capability](first-module.md) | Domain rule, negative example and module composition | `pnpm -C apps/api test` and `pnpm architecture`, then `pnpm build` and `pnpm test:e2e` |
| [Table or migration](database/migrations.md) | Release boundary, schema, grants and [metadata](database/schema-documentation.md) | `pnpm release:check`, `pnpm db:generate`, `pnpm -C apps/api test`, then `pnpm references:check` |
| [API route](api/principles.md) | Operation schema, denial and error contracts, route registration | `pnpm db:generate`, `pnpm -C apps/api test`, `pnpm references:check`, `pnpm -C apps/web typecheck` |
| [Web control](architecture/web-components.md#inspect-before-implementing) | Product decision, `pnpm ui:usage`, feature controls, metadata and existing tests | `pnpm ui:check`, `pnpm -C apps/web test:unit` and `pnpm -C apps/web test:browser`. After a build run `pnpm -C apps/web test:e2e visual.spec.ts design-system.spec.ts`. |
| [Regression](architecture/testing-strategy.md) | Reproduce at the lowest reliable boundary and add a failing test first | Run the affected package suite before and after the fix. Add `pnpm build` and `pnpm smoke` for process behavior. |
| Documentation or decision | [Ownership](contributing.md#documentation-ownership), [decision series](adr/authoring.md#identity-and-metadata) and local instructions | `pnpm docs:check`, `pnpm agents:check`, `pnpm docs:references:check`. Run `pnpm docs:references:test` for generator changes. |
| [Foundation upgrade](project-derivation.md#upgrade-to-a-newer-orion-revision) | Provenance, ownership and migration registry | `pnpm orion:status`, reviewed preview and explicit application of pruning during the upgrade, then `pnpm orion:check` and `pnpm release:check` |

### Disposable project check

After `pnpm validate`, run `pnpm orion:test-derived` on a **clean committed foundation checkout** with complete history. CI runs it separately to avoid recursion. It clones HEAD locally without tags, models the candidate as the default branch, exercises the real initializer and runs `pnpm validate` in the new product. It then merges independent foundation and product decisions with the same number, exercises cleanup, regenerates the portal and repeats the menu journey with a domain guide. Git transports are restricted to local files. Dependencies and container images may require registry access. A product checkout skips further derivation.

The same fixture verifies the neutral starter, rejects a premature UI edit, records a synthetic design approval, changes the action color and creates a real shared control. It tests draft rejection, type checking and the live catalog after the upgrade. The [handoff exercise](first-module.md#handoff-exercise) measures human and agent experience separately.

### Design system checks

`pnpm ui:check` combines the inventory, web type checking and generated documentation freshness. The full gate runs these stages separately. See [design system commands](design-system.md) for local catalog startup, scaffolding and usage reports. The [visual journeys](../apps/web/test/e2e/visual.spec.ts) sample painted Chromium pixels with fixed test inputs, exercise focus and layout and attach specimen images to the test results. The [portal journeys](../apps/web/test/e2e/design-system.spec.ts) exercise actual product variables, narrow layouts, clipboard fallback, registered recipes and automated accessibility. Check the intended product appearance, keyboard use and assistive technology manually too.

## Choosing verification

Component checks cover shared exports, reusable UI boundaries and static JSX consumers. The generator verifies legacy defaults, category extensions, re-exports, ignored sources, registered recipe bindings and metadata failures. Browser tests cover native form semantics, associations, scoped tokens, product theme contrast, category navigation, local interactions and inert feature examples. See [component ownership](architecture/web-components.md) for private helpers and the limits of static detection.

Use [testing strategy](architecture/testing-strategy.md) for risk and test-layer selection. During documentation work, run `pnpm docs:check` for links, anchors, reachability, and ADR metadata; use `pnpm docs:references:check` when reviewing generated portal/component output. Run the full `pnpm validate` for substantial work. Structural checks do not replace semantic review, preservation of requirements/ADRs, or the final diff review.

When adding a capability, extend the applicable checks and update this command inventory in the same change. Examples of future commands in ADRs are not evidence that those commands have been implemented.

## Living Documentation manual browser checks

Use the local development portal or an explicitly selected loopback internal preview from [setup](setup.md#living-documentation-portal). Default production previews intentionally have no portal. Keep the anonymous-denial/authorized-access checks for a real internal host separate from local browser evidence.

The automated browser suites run within `pnpm test` and `pnpm validate` and must be reported from actual runs. Use this checklist for human-observed acceptance after material portal changes, and record its results as dated evidence in the repository's plan or human actions.

Start the [standalone portal](setup.md#living-documentation-portal) for checks 1–6. Repeat deep-link and asset checks against the production build using Vite preview. For checks 7–9, also run the API; for authenticated operations, use a disposable stack with a database and synthetic issuer, such as a module's end-to-end stack, and synthetic data only.

1. **Collections and local reading:** From `/docs`, visit API, Data dictionary, Components, Repository docs, and Architecture. Follow Repository docs → Project knowledge → Architecture and use breadcrumbs to return. Read `/docs/repository/docs/setup`, a numbered ADR, and the root README/AGENTS pages. Documentation links and heading anchors should remain local; code links may open the repository host. Select each API group and verify the list changes. Collections with more than 24 direct entries should offer working pagination; an empty collection should say so.
2. **Deep links and recovery:** Open `/docs/api/getReadiness`, a table page under `/docs/database` when tables exist, and `/docs/repository/docs/setup#prepare-a-clean-checkout` directly. Reload and use Back/Forward; the same page/section should remain reachable. Follow an outline link, then visit `/docs/repository/docs/not-a-real-document`; expect a useful missing-page message and working navigation back to Overview. Repeat direct loading and reload against Vite preview.
3. **Search:** Search separately for `destructive integration suites`, `getReadiness`, a column name when tables exist, and `onReload`. Results should reach the testing policy, API operation, table, and ErrorNotice component respectively, including matching sections where present. Narrow by documentation kind, reload the search URL, and try an unmatched query. Confirm clear empty results and that rapidly replacing a query does not show stale results.
4. **Reference completeness and artifacts:** Inspect operation parameters, required fields, authentication, request/response schemas and referenced schemas; inspect table columns, null meaning, lifecycle, constraints and indexes; inspect component props, usage, accessibility and examples. Open the section's OpenAPI/database/component artifact links and confirm they resolve on the local origin with the expected content.
5. **Responsive and accessible use:** At desktop width and approximately 390 px, navigate only with Tab, Shift+Tab, Enter and Space. Verify a visible focus indicator, Skip to documentation, usable search and labels, the collapsible Browse documentation menu and On this page outline, logical focus after navigation, and readable errors/status updates. At 200% zoom, check wrapping and access to all controls; wide tables/code may scroll inside their container, but the page should not overflow horizontally. Run an accessibility scan on Overview, API detail, table, component and setup pages, then inspect heading order, contrast, names and status announcements with a screen reader; automated scans alone do not establish accessibility.
6. **Synthetic previews and passive privacy:** With browser Network and Storage panels open, exercise the ErrorNotice demonstration reload. Browsing, search and previews must make no API calls or external image/search requests and must not store input in URLs, local storage or session storage. The only permitted storage entry is TanStack Router's session marker with value `1`, written when the portal chunk fails to load and the page reloads once. Its key is `tanstack_router_reload:` followed by the browser's exact module-load error for the portal chunk on the same origin, which names that module and holds no user data. Network inspection should show selected detail assets on demand and search shards only after searching.
7. **Explicit API execution:** On `/docs/api/getReadiness`, confirm no API request occurs before Send request. Send once and expect one same-origin `/api/health/ready` request, HTTP 200, elapsed time and JSON status. On an authenticated operation, enter `synthetic-invalid-token`, send and expect HTTP 401 with the public authentication error. Confirm no credential appears in the URL or browser storage.
8. **Authenticated mutation and clearing:** With a synthetic token from the disposable stack, open a write operation, enter declared inputs and any required idempotency key. Sending without acknowledgement must make no request. After acknowledging, invalid JSON must show an error without sending; valid JSON should produce one success response. Confirm the created or changed resource through the API. Clear request and response, leave the operation, and reload; token, response and acknowledgement must not persist.
9. **Connection failure and cancellation:** Using the browser's network throttling/offline controls, exercise failed connection, cancellation and the 15-second timeout. Verify bounded, understandable feedback, recovery of Send request, and no late response after cancellation/navigation. For a mutation, the message must preserve the possibility that the server accepted it; inspect state before retrying. Confirm responses render as text and headers expose only the safe allowlist. Restore normal network settings afterwards.

For rechecks, record the tested commit (or branch and working-tree changes if uncommitted), browser/version, viewport, development versus production preview, results and any failing route/control. Do not attach credentials, request headers or sensitive payloads.
