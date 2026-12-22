# API Versioning

[Task index](../README.md) · [Cross-system compatibility](../architecture/versioning-and-compatibility.md) · [Release workflow](../database/release-evolution.md) · [Error contract](error-contract.md)

This policy owns consumer-facing API evolution. Prefer compatible evolution; create a new API version only when a meaningful incompatibility cannot reasonably be handled within the existing contract. Versions create parallel contracts, SDKs, documentation, tests, support, and security-maintenance obligations.

[ADR-0007](../adr/0007-establish-api-contract-openapi-sdk-and-configuration-schema-strategy.md) selects executable contracts and generated OpenAPI/SDK tooling. The current API, SDK, and web consumer evolve together in this repository. No independently released consumer baseline, public support window, or API version-routing scheme is recorded. Current-source freshness checks exist; historical breaking-change detection is conditional on a real released baseline, recorded as a human action in the repository's human-action checklist (linked from the README's [Current state](../../README.md#current-state)).

## Released Contract

A contract is a compatibility commitment once supported consumers depend on it, even when its URL has no numeric version or it is called internal. Before a change, identify consumers, deployment coordination, support promises, and actual usage. Web clients deployed together may permit tighter coordination; mobile, desktop, partner, worker, service, CLI, and other independently deployed consumers may lag. Auto-update does not prove atomic migration.

Unreleased shapes with no consumer commitment may be refined instead of retaining development experiments. Update canonical source, tests, generated SDK, and consumers coherently. Git preserves development history; API versions preserve meaningful consumer boundaries. Unlike immutable released SQL migrations, released APIs can evolve compatibly in place.

Do not invent support periods before actual obligations exist. Minimum supported client versions or forced upgrades require a product decision that accounts for availability and user impact; they are not shortcuts around compatibility design. Explicitly identify experimental/beta guarantees if such a lifecycle is needed, rather than relabeling an unstable production contract to evade commitments.

## Breaking Change

A change is breaking if a previously valid consumer can fail, behave incorrectly, or misinterpret data. Review more than a structural schema diff:

| Surface | Compatibility risks |
| --- | --- |
| Operations | Removed/renamed operation or path; changed method, operation ID, request or response shape |
| Request fields | New required field, tighter limits/validation, changed omission/null/default behavior; relaxed validation may still affect downstream assumptions or security |
| Response fields | Removal/rename, required becoming optional, new nullability, types/ranges/formats exceeding client representations; even additive fields fail strict readers |
| Enums and unions | New values/variants break exhaustive consumers; changed discriminator or meaning is breaking even if the type stays the same |
| Identifiers | Format changes affect routing, storage, parsing, and integrations; consumers must not infer structure from opaque IDs |
| Collections | Scope, ordering, page-size defaults/limits, cursor or offset semantics, search/filter meaning |
| Errors | Code meaning/removal/rename, status, details, retry semantics; new error codes need client fallback |
| Behavior | Idempotency, visibility/consistency delay, side effects, accepted inputs, cancellation, timeout/unknown-outcome handling |
| Security and operations | Authentication or authorization changes, materially reduced usable rate limits, timeout changes, or dependency assumptions |

Adding an operation or optional field is often compatible, not automatically safe. Evaluate actual generated clients, runtime readers, numeric precision, and unknown-field handling. Distinguish closed values from intentionally extensible enums/unions; extensible responses need safe unknown-value fallback. Do not make all enums extensible by default, or permit arbitrary request fields without a security and semantic design.

Security and data-integrity fixes take precedence over preserving vulnerable or corrupting behavior. Identify and communicate the breaking impact; apply current security/data-protection rules to every supported version. Safe bug-for-bug compatibility is exceptional and requires evidence of serious consumer dependence.

## Compatible evolution

First consider an additive path: introduce a new capability, support old and new forms, migrate consumers, then deprecate and remove when safe. Define the canonical meaning during coexistence. Compatibility adapters should translate old requests/results at the boundary and reuse application/domain behavior where semantics match. Do not fork the entire domain because a transport version differs.

Compatibility code, fallback reads, aliases, and dual representations need an owner, tests, dependent-consumer inventory, migration path, support window, and observable removal condition. Preserve legacy semantics intentionally when necessary; if their cost becomes disproportionate, plan retirement explicitly. Avoid indefinite legacy support by accident.

Consider rolling backend coexistence as well as external clients: supported old/new applications may temporarily share databases, calls, or events. Backward and forward compatibility are separate questions. No universal bidirectional guarantee should be assumed.

## Deprecation

Deprecation means an element remains functional but should no longer be adopted. Record the element, replacement, reason, affected consumers, migration instructions, support commitment, and removal condition or date. Mark canonical metadata and generated docs/SDK annotations where the tooling supports it. A changelog communicates relevant released changes but does not replace current contract documentation.

Retirement requires evidence that supported consumers have migrated or that the agreed support condition has expired. Observe usage where practical with safe bounded operation/version/client-class dimensions; do not log payloads solely to discover deprecated fields. A contract with no remaining consumers need not endure a ceremonial delay. Security/correctness can require urgent retirement, with its impact recorded explicitly.

Keep tests for deprecated behavior until retirement. Update SDKs, examples, recommended-version guidance, and migration documentation together. Retain retired consumer documentation when support or investigation obligations require it, clearly separated from current guidance.

## New versions and routing

Before creating a version, establish:

1. The incompatible meaning and why additive evolution or in-place deprecation is insufficient.
2. The actual consumers requiring the old contract and the smallest understandable version boundary.
3. Deterministic selection/routing, explicit unsupported-version behavior, and any cache implications.
4. Shared application logic versus justified semantic differences in boundary adapters.
5. A support/retirement commitment, migration guide, documentation and SDK strategy, usage visibility, security maintenance, and test matrix.

Path, header, media-type, date-based, whole-API, and per-capability schemes are alternatives, not selected defaults. Avoid per-endpoint version combinations without a real benefit. Explicit version selection is preferable when an implicit default could change consumer meaning. A mutable `latest` alias is not a stable long-term contract; retired/unsupported versions must fail predictably instead of silently receiving an incompatible newer version.

API contract versions are independent of application releases, SDK package versions, and database migration identifiers. A new backend or SDK release does not automatically require a new API version. Conversely, a breaking SDK public API may require its own package compatibility change even when the server contract stays stable.

## Mechanical Enforcement

`pnpm references:check` verifies generated OpenAPI and SDK alignment with current executable sources and checks [module registration and anonymous access](../../apps/api/README.md#modules). Current server/browser tests protect the implemented contract. Historical consumer compatibility needs a separate baseline. Follow [release and evolution](../database/release-evolution.md#review-api-and-temporary-compatibility) when a real external or independently deployed consumer activates historical obligations.

When upgrading a project that relied on implicit JSON conversion or discarded fields, exercise representative payloads against [the current validation rules](principles.md#validation). Send declared JSON types and fields, handle [input failures](error-contract.md#validation-errors) as client errors, and check clients that made optional headers mandatory. Review any supported legacy consumers before deploying stricter input handling.

Retain the actual released contract as a comparison baseline when needed. Structural comparison should detect removed operations, required fields, types, enum/union changes, and response changes. It complements semantic review of defaults, permissions, errors, ordering, side effects, and retry behavior. A historical snapshot is evidence, not a replacement authoring source.

Protect real promises with contract/consumer tests; test old requests, deprecated responses/errors, version routing, unknown-value fallback, and generated-client behavior as applicable. Do not invent unsupported release combinations or update a historical fixture merely to hide a failure. Consumer-driven tests, deprecation telemetry, baseline format, and routing tooling should be added when actual topology benefits from them.

## Change checklist

Before handing off a compatibility-sensitive change, verify the actual consumer inventory, assess every applicable surface in the breaking-change table, prefer compatible alternatives, define any migration/removal conditions, preserve security across supported versions, and update canonical contracts, generated references, consumers, and tests. Document unavailable historical checks without implying that current-source validation proves them.
