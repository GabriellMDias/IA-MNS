# Human Actions for Implementation

[Implementation plan](implementation-plan.md) · [Documentation index](README.md) · [Secrets policy](security/secrets-management.md)

## Purpose and current state

Product visual direction is a decision for each product owner during onboarding. The derived checklist records that decision. Test fixtures use synthetic approvals and do not establish a real product preference. The independent human exercise remains tracked in [H-17](#h-17).

This checklist records implementation prerequisites of the Orion foundation repository that require a project-owner decision, human-controlled account action, unavailable privilege, or securely supplied external configuration. Every contributor or coding agent performing implementation work must maintain it and must never silently skip work because human intervention is needed.

The actions below were requested and verified for `GabriellMDias/Orion`. This checklist stays in the foundation and is removed during clean-project initialization. The project's own checklist is `docs/project/human-actions.md`, created by [project derivation](project-derivation.md) with pending equivalents. Copies inherited before the clean-baseline contract do not establish Renovate, branch protection, or security settings for the project's repository.

Phases 1-11 and the original development foundation are complete. The Approval Request owner decisions are recorded in H-04 and H-05; the API, database, generated SDK, web workflow, [configuration schema](../apps/api/src/config.ts), [local setup](setup.md), and [Living Documentation Portal](architecture/living-documentation.md) are implemented. The owner completed the current portal's manual browser acceptance in [H-12](#h-12); automated validation is recorded separately. Phase 12 remains unstarted. A selected identity provider or production environment is not required for the foundation. Conditional items become necessary only when their stated trigger applies; the [generated configuration reference](generated/configuration/api.md) records current API variable names.

## Maintaining this checklist

1. Inspect existing decisions, access, tools, configuration, and prior authorization before requesting human intervention. Complete authorized automation and all useful preparation first. Do not ask a human to repeat work an agent or contributor can already perform safely within scope.
2. Keep one stable ID per coherent action. As providers, environments, or owners become concrete, split broad anticipated items into independently verifiable actions and update the plan's links. Add newly discovered actions immediately; this initial list is not exhaustive.
3. Every action must retain its stable ID, checkbox, owner, status, applicability, dependency, and evidence. Active or conditional requests also need the exact action, reason, non-secret configuration names, and verification method. Completed actions may summarize the fulfilled request and link its canonical result. Use `pending`, `in progress`, `completed`, `blocked`, or `changed` consistently with the [plan](implementation-plan.md#maintaining-this-plan).
4. Before asking the user, provide a concrete request: the exact setting or decision, prepared configuration or options where appropriate, why automation cannot finish it, affected task IDs, and how completion will be checked. Do not ask for approval again when existing authorization covers the action.
5. If an action blocks work now, mark the dependent plan task `blocked`, link this entry, and explicitly surface the request to the user. Record the blocker here. Continue independent authorized work; do not mark the whole phase complete while required work remains blocked.
6. Use `[x]` and `completed` only after verification. Record safe evidence and, when completed, the verification date. For owner decisions, the recorded decision is evidence; for technical actions, test the intended access or behavior. If direct verification is unavailable, record the limitation and the remaining verification task rather than claiming success.
7. Reopen an action with `[ ]` if later evidence invalidates completion, access expires, or configuration changes. Record why and update affected plan tasks.
8. A conditional item that is unnecessary remains `[ ]` with status `changed`, an explicit not-applicable/deferred reason, and its future trigger or replacement. It is not a completed action. Update plan applicability too; do not silently remove it or let inapplicable work block foundation completion.

## Safe configuration handoff

- Record configuration names, required scopes, environment, purpose, non-secret resource identifiers, and secure destination. Never record passwords, tokens, API keys, connection strings containing credentials, private keys, or complete environment dumps here, in the plan, in chat, or in tracked example files.
- When a schema exists, replace each relevant `not defined yet` entry with the exact implemented configuration keys or `.env` names and a link to the schema/reference. Do this before requesting a value; do not invent variable names in advance.
- Humans should place secrets directly into the selected protected secret store or an explicitly documented ignored local file, where appropriate. Agents and contributors should verify presence and authorized behavior without printing secret contents. Public client identifiers must be distinguished from server-only credentials.
- Use synthetic local/test data and ephemeral credentials where possible. Production secrets must not be prerequisites for ordinary development or CI.
- Prefer delegated, short-lived identity over raw long-lived credentials where supported. Existing [production-access policy](security/production-access.md) continues to govern privileged actions; a checkbox is not blanket authorization.

External settings below were verified on the stated dates. They are evidence of completed prerequisites, not a live assertion about GitHub settings today. Reinspect them before relying on remote enforcement for a new release or changing their configuration.

## H-01

- [x] **Enable Renovate for Orion.**

**Status:** completed. **Owner:** repository administrator. **Dependency:** Phase 2, P2.5.

**Result and evidence (2026-09-24):** The owner authorized the Renovate GitHub App for `GabriellMDias/Orion`; its [bot-authored Dependency Dashboard](https://github.com/GabriellMDias/Orion/issues/2) detected the committed dependencies and expected update schedule. [Configuration](../renovate.json) passed strict validation. This establishes processing of the repository, not a guarantee about future update PRs.

**Reverification:** Inspect the app's effective repository access, dashboard/run and update PR behavior against the configuration. No application environment variable or personal token is required.

## H-02

- [x] **Require pull requests and Orion's CI gate on the default branch.**

**Status:** completed. **Owner:** repository administrator. **Dependency:** Phase 2, P2.3/P2.6.

**Result and evidence (2026-09-24):** GitHub's effective `Protect main` ruleset (ID `23941496`) applied to the default branch, required pull requests and `Orion required gate`, blocked deletion/force pushes, and had no bypass actors. The check passed in [run #3](https://github.com/GabriellMDias/Orion/actions/runs/36004323007). Effective ruleset inspection supplied the enforcement evidence; no failing test PR was created.

**Reverification:** Read effective rules and the exact required check from [CI](../.github/workflows/ci.yml); confirm branch applicability and bypass actors. Never weaken protection to test it. A workflow file alone does not enforce merges; no application environment variable is involved.

## H-03

- [x] **Enable and verify applicable GitHub security controls.**

**Status:** completed. **Owner:** repository administrator. **Dependency:** Phase 2, P2.6.

**Result and evidence (2026-09-24):** The public repository had CodeQL default setup configured, secret scanning/push protection enabled, dependency graph/vulnerability alerts available, and `DEPENDENCY_REVIEW_ENABLED=true`. [PR #3 run #6](https://github.com/GabriellMDias/Orion/actions/runs/36009789640) executed Dependency Review with the high/critical threshold and passed the aggregate gate.

**Reverification:** Inspect current effective security settings, the Actions variable, and a PR run showing the enabled review path. Record feature-specific entitlement limits. Keep Renovate as version-update owner; do not enable competing Dependabot version updates. No production secret is required.

## H-04

- [x] **Define the reference feature and business acceptance criteria.**

**Status:** completed. **Owner:** project owner. **Dependency:** Phase 3, P3.1–P3.3; feature work in Phases 5–7.

**Result and evidence (2026-09-24):** The owner selected Approval Request. The [business specification](domains/approval-request.md) owns actors, states, operations, invariants, concurrent/repeated-operation behavior, internal data classification, and acceptance scenarios. No external integration, automatic deletion, legal retention duration, or authoritative business-audit persistence is required by this reference feature. Identity is resolved in H-05. No configuration or credentials are needed.

**Reverification:** Trace changed behavior to the canonical specification and acceptance tests; ask only about genuinely missing product meaning. Illustrative examples in general policy are not requirements.

## H-05

- [x] **Resolve reference-feature identity, authorization, and tenancy.**

**Status:** completed. **Owner:** project owner. **Dependency:** Phase 3, P3.3; protected behavior in P5.4/P6.6.

**Result and evidence (2026-09-24):** The [identity/access matrix](domains/approval-request.md#identity-and-authorization-boundary) requires authenticated human actors, creator ownership, scoped owner/reviewer operations, mandatory self-review denial, no tenancy, and no admin override. The owner selected a provider-independent bearer access-token boundary; [ADR-0012](adr/0012-verify-jwt-access-tokens-at-the-first-api-boundary.md) specifies JWT verification. Provider login/session/refresh/revocation choices remain conditional H-07.

**Reverification:** Trace allow/deny tests to the matrix and token boundary. Current variable names belong to the [generated configuration reference](generated/configuration/api.md); they are implemented even though real provider values are not selected.

## H-06

- [ ] **Supply host administration only when required tooling cannot be made available autonomously.**

**Status:** changed (conditional; no current host blocker). **Owner:** developer or host administrator. **Dependency:** required local/container/browser checks in Phases 1, 5, 6 and ongoing validation.

**Trigger and request:** First inspect the host. Request only the exact missing capability when administrator privileges, virtualization, reboot, licensing acceptance, or managed policy prevents authorized automation. Follow [setup](setup.md); Testcontainers use does not select the deployment platform.

**Configuration / verification:** State the missing runtime/version, host error, and any runtime endpoint without exposing secrets. Verify executable versions, daemon access, disposable database migration/cleanup, and browser launch with the actual repository checks; an installed executable alone is insufficient.

**Evidence:** For this review Node.js 24.13.0, pnpm 11.25.0, frozen installation, and reachable Docker 28.4.0 were verified on 2026-09-26. On 2026-09-27, `pnpm validate` passed, including disposable PostgreSQL, real browser tests, builds, process-recovery smoke checks, and all five end-to-end journeys. [D3](implementation-plan.md#maintaining-this-plan) records completed review verification; no runtime setup action remains.

## H-07

- [ ] **Provision an external service only after it is selected and required.**

**Status:** changed (conditional; no concrete provider selected). **Owner:** service account owner/administrator where delegated authority is insufficient. **Dependency:** actual integration work, including P5.4/P6.6 or Phase 12.

**Trigger and request:** Prepare the integration, exact configuration contract, minimum scopes, safe destination, and verification path first. Split by provider/environment before requesting account creation, consent, billing, origins/callbacks, or scoped credentials. Local development, tests, telemetry verification, CI, and the portal need no external account.

**Configuration:** Current server-only keys are `ORION_TOKEN_ISSUER`, `ORION_TOKEN_AUDIENCE`, and `ORION_TOKEN_JWKS_URL`; see [configuration](generated/configuration/api.md). A trusted issuer must map stable `orion_principal_id`, `orion_actor_type=human`, and optional `approval:review` scope. No real issuer values, client ID, redirects, extra scopes, secure destination, or rotation owner are selected. Do not invent or commit them.

**Verification:** Validate without printing values; test bounded connectivity, token/claim mapping, intended redirects and allow/deny/revocation behavior where applicable. Record inaccessible provider settings and remaining technical verification separately.

**Current evidence:** The API verifies JWTs; the browser holds an issued token in memory. [Manual setup](../apps/web/test/e2e/approval-requests/manual.ts) and automated journeys use a loopback synthetic issuer and disposable database. No provider login/session/refresh workflow is claimed.

## H-08

- [ ] **Identify durable release boundaries and supported consumers when they exist.**

**Status:** changed (conditional; no durable release or independently released consumer is recorded). **Owner:** release owner/environment operator only for facts unavailable to authorized inspection. **Dependency:** P8.1/P8.3/P8.4; before refining uncertain migration history or introducing a persistent environment.

**Trigger and request:** Inspect release/deployment evidence first. Identify non-secret environment names, deployed revisions, applied migrations, supported API/client versions, and rollback/support windows. Unknown migration release status remains immutable. An empty [release registry](../apps/api/prisma/release-history.json) does not prove no private durable environment exists.

**Verification:** Correlate supplied facts with available release metadata and database migration state; record immutable baselines using [release evolution](database/release-evolution.md). Run upgrade/compatibility checks for actual supported combinations. No credentials or new environment keys are inherently required; use scoped read-only access if needed.

**Current evidence:** Repository workflows validate but do not deploy; the registry is empty and automated databases are disposable. Historical upgrade/API-baseline checks remain conditional, not falsely completed.

## H-09

- [ ] **Define deployment and operational requirements before activating Phase 12.**

**Status:** changed (conditional; Phase 12 unstarted). **Owner:** project owner and actual operational owners. **Dependency:** P12.1–P12.5; not foundation maintenance.

**Trigger and request:** For an authorized real deployment, specify hosting/environment constraints, release/distribution model, consumers/workload, service and recovery objectives, retention/disposal obligations, budget, operators, alert recipients, incident ownership, and access expectations. Orion selects none of these by default.

**Configuration / verification:** Record non-secret environment/domain/region and provider identifiers once selected, actual objectives/owners, release permissions, and retention policies. Use schema-defined configuration names. Link requirements/ADRs to deployment, alert, backup, recovery and access work; do not invent thresholds, durations, owners, or guarantees.

**Current evidence:** No deployment target or operational objectives are selected. The reference feature's absence of automatic deletion or a legal retention duration does not supply a production retention policy.

## H-10

- [ ] **Enable selected resources and operational access beyond available authority.**

**Status:** changed (conditional on H-09 and selected resources). **Owner:** account/environment administrator and operational owners. **Dependency:** P12.2–P12.7.

**Trigger and request:** After the design is concrete, prepare deployable definitions and least-privilege requirements. Split any unavailable external administration by resource/environment: accounts, DNS, secret stores, workload identities, protected environments, backup access, telemetry destinations, or notifications. Do not request hypothetical resources.

**Configuration / verification:** Supply exact non-secret IDs/endpoints/configuration names, identity scopes/trust, runtime versus migration access, backup destination, alert contacts, and access expiry. Store secrets only in the selected protected destination. Verify effective permissions, DNS/TLS where applicable, identity exchange, bounded access, staging deployment, telemetry and notifications; exercise restore/rotation/recovery under actual authorization. Granted access alone does not prove recovery passed.

**Current evidence:** Conditional; no resources selected or provisioning begun.

## H-11

- [ ] **Resolve product-specific distribution licensing when required.**

**Status:** changed (Orion repository license selected; product distribution remains conditional). **Owner:** project owner, with legal input when needed. **Dependency:** P12.8 or earlier product distribution.

**Trigger and request:** For a concrete product distribution, choose its overall licensing, copyright notices where supported by ownership evidence, distribution model, and applicable dependency-license obligations. Orion's repository license does not decide these for an independent derived project. Agents must not choose legal/distribution policy by assumption. No environment variables or credentials are needed.

**Verification:** Match the product owner's decision to its license and publication metadata. Add license checks only for a concrete policy; there is no global dependency-license allowlist/denylist by default.

**Current evidence (2026-09-30):** The Orion owner selected Apache License 2.0 for the foundation repository. The [root license](../LICENSE), [README](../README.md#license), and [ADR-0016](adr/0016-license-the-orion-foundation-under-apache-2-0.md) record that decision. No separate product distribution or licensing decision is made here.

## H-12

- [x] **Verify the improved Living Documentation portal in a browser.**

**Status:** completed. **Owner:** project owner. **Dependency:** [L4](implementation-plan.md#maintaining-this-plan), current portal browser acceptance only.

**Result:** On 2026-09-29 the owner explicitly reported H-12 manual browser acceptance complete. The [manual browser checklist](validation.md#living-documentation-manual-browser-checks) records the scope. This is owner-observed acceptance, not an automated browser-test result or a claim that the agent independently reproduced every observation.

**Configuration:** No external account or production credentials. Use the standalone local portal for reading and a disposable module stack (the former `pnpm dev:approval` workflow, now [the Approval Request end-to-end stack](../apps/web/test/e2e/approval-requests/stack.ts)) for API execution. Its synthetic identities and database exist only for local verification; keep tokens out of evidence.

**Reverification:** Repeat the checklist after material portal changes; record the tested revision, browser/version, viewport, development and production-preview results, and any failing route or control. The current owner attestation did not include that granular log, so automated validation and future regression evidence remain separate.

**Evidence (2026-09-29):** Direct owner instruction to record completed H-12 acceptance. Existing automated browser suites remain enabled as the normal repository gate. The acceptance does not activate Phase 12 or choose a provider/deployment.

## H-13

- [x] **Open the agent-portability and project-derivation pull request.**

**Status:** completed. **Owner:** repository owner. **Dependency:** [PD5](implementation-plan.md#maintaining-this-plan).

**Request and reason:** The agent pushed `feature/agent-portability-and-project-derivation` over the existing SSH access but could not open a pull request: the environment had no GitHub CLI or token, and the agent's browser was not signed in and must not handle credentials. The owner was asked to open the pull request into `main` without merging it before review and a passing required gate.

**Configuration:** none.

**Verification:** The pull request exists against `main`, and its `Orion required gate` run passes; the run link is recorded under PD5.

**Evidence (2026-09-29):** The owner opened [PR #15](https://github.com/GabriellMDias/Orion/pull/15) from that branch into `main`. On head `d593d7e` the [`Orion required gate`](https://github.com/GabriellMDias/Orion/actions/runs/36626454325) passed. Review, remaining CI results, and merge are tracked under PD5 rather than this action.

## H-14

- [x] **Open the clean-project-baseline pull request.**

**Status:** completed. **Owner:** repository owner. **Dependency:** [CB5](implementation-plan.md#maintaining-this-plan).

**Request and reason:** Pushing `feature/clean-project-baseline` and opening its pull request publish the change, so they required the owner's explicit authorization. The pull request must not be merged before review and a passing required gate, and the change creates no tag or GitHub Release.

**Configuration:** none.

**Verification:** The pull request exists against `main`, and its `Orion required gate` run passes; the links are recorded under CB5.

**Evidence (2026-10-01):** The owner authorized the submission; the agent pushed the branch and opened [PR #21](https://github.com/GabriellMDias/Orion/pull/21) through the authenticated GitHub CLI. On head `0d75edf` all seven remote checks passed, including the [`Orion required gate`](https://github.com/GabriellMDias/Orion/actions/runs/36863164319). Review, later CI runs, and merge are tracked under CB5 rather than this action.

## H-15

- [ ] **Authorize and verify hosting access before an internal documentation deployment.**

**Status:** conditional; does not block local implementation. **Owner:** the deploying project's owner/operator. **Dependency / trigger:** [DI4](implementation-plan.md#maintaining-this-plan), only when an internal deployment is requested.

**Request and reason:** Select an authorized internal audience and host that enforces authentication and authorization for the complete static artifact, including direct hashed assets, search shards, downloads, and caches. The static portal has no selected identity provider; a build acknowledgement cannot prove host enforcement.

**Configuration:** Non-secret process environment controls `ORION_WEB_DOCUMENTATION=internal` and `ORION_WEB_INTERNAL_DOCS_ACCESS=external`, under [the distribution policy](architecture/living-documentation.md#build-and-deployment-boundary). Configure any hosting credentials only in the selected host's secure mechanism, never in browser values or generated files.

**Verification:** Show anonymous denial and authorized access for pages, assets and downloads, retain API permission enforcement, and confirm a separate default product build excludes documentation. Record deployment-specific evidence without tokens or user data.

**Evidence / blocker (2026-10-23):** Local artifact and browser tests exercise selection/exclusion; no host or deployment is selected, changed, or verified. This action does not activate Phase 12.

## H-16

- [x] **Publish the reviewed foundation release and retain independent authorization for product upgrades.**

**Status:** foundation publication completed; actual product upgrades remain conditional. **Owner:** repository/project owner. **Dependency / trigger:** [RR4](implementation-plan.md#maintaining-this-plan), local review completion and explicit authorization of each operation.

**Request and reason:** The owner authorized the complete GitHub CLI publication process, including security corrections, PR merges, an immutable annotated tag and the GitHub Release. Require CI on the actual candidate before merging and publishing. IA-MNS and Teluni still require separate instructions before any changes; their current provenance, adopted behavior and released migrations must be inspected first.

**Configuration:** none. The [release-readiness report](foundation-acceptance.md#documentation-and-component-release-readiness) supplies the version rationale, proposed notes and publishing/adoption sequence. Use existing authorized Git/GitHub access; no credentials belong in documentation.

**Verification:** Record the reviewed commit, required remote CI, merged revision, immutable annotated tag and matching Release. For each later product upgrade, retain product code/identity/docs, validate its actual gates, record the verified SHA baseline with ancestry, and require its own reviewed merge PR. Internal documentation hosting remains separately conditional on H-15.

**Evidence / blocker (2026-10-23):** The owner authorized publication; Renovate PRs #23/#24/#25 and release PR #26 merged after their required checks passed. Complete local validation and [merged-revision CI](https://github.com/GabriellMDias/Orion/actions/runs/40041617040) passed. The published [v3.0.0 Release](https://github.com/GabriellMDias/Orion/releases/tag/v3.0.0) and immutable annotated tag resolve to `aafb920a3616f51c0da4b145dbee61a4bf5c3cc7`. See the [publication record](foundation-acceptance.md#authorized-publication) for validation and advisory-state timing. No actual product upgrade or deployment is authorized.

## H-17

- [ ] **Observe the same onboarding task with a human and an agent.**

**Status:** pending. **Owner:** product maintainer and a human contributor. **Dependency / trigger:** [FH5](implementation-plan.md#current-work-and-decisions) provides the exercise. A human comparison requires an actual participant and is independent of the automated foundation checks.

**Request and reason:** When scheduling an onboarding evaluation, give each participant a fresh copy and the [same practice brief](first-module.md#handoff-exercise). An automated run cannot measure a human's discovery time or decisions.

**Configuration:** none. Use synthetic identities and disposable data.

**Verification:** Record the baseline, first-test timing, assumptions, negative and replay cases, review cost and independent handoff in the exercise projects.

**Facilitator clarification.** Keep this answer sheet out of the participant brief. Use one organisation per synthetic actor, uniqueness within an organisation, exact case-sensitive codes and a separate idempotency key per creation intent. A different intent with the same code conflicts. Another organisation may reuse the code.

**Evidence / blocker (2026-12-15):** A separate agent located the baseline example offline, distinguished missing product decisions and proposed denial and replay checks. The pilot exposed the clarifications too early, so they now live here outside the derived working tree. This was a discovery trial only. No human observation or full participant implementation has been recorded.

**Design discovery (2026-12-15).** In a separate read-only walkthrough of a fresh product, an agent located the pending visual decision, three-direction workflow, TextField semantics, examples, usage command and checks. The walkthrough exposed an extra lookup between the recipe index and its source. The [form walkthrough](design-system.md#try-a-form) now links directly to each TSX file. Human observation remains outstanding.

## New action template

Allocate a new stable H-number; do not reuse existing IDs. Link it from the blocked or conditional plan task.

```markdown
## H-NN

- [ ] **Concrete human action.**

**Status:** pending. **Owner:** actual person or responsible role.
**Dependency / trigger:** Linked task; whether it blocks current work.
**Request and reason:** Exact need, completed preparation, and why authorized automation cannot finish it.
**Configuration:** Exact non-secret names, minimum scopes and secure destination; never secret values. Use "none" if no configuration is needed.
**Verification:** Observable checks required before completion.
**Evidence / blocker:** Dated safe evidence, outstanding limit, or changed applicability.
```
