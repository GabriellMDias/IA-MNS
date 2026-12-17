# Documentation Task Index

Choose the route relevant to the change, then use the policy's headings and source links for focused reading. Related policies apply when the change crosses their boundaries. The repository has an API runtime with composable modules and PostgreSQL support, a generated SDK, and a web application shell with this portal; the README's [Current state](../README.md#current-state) says which modules this repository composes. [Selected technologies](architecture/technology-decisions.md) are not proof of [implemented commands](validation.md).

## Find the smallest useful context

To inspect available product functions by origin, start with the [feature catalog](features/README.md). Sales entries include the complete generated SQL, bound parameters, analytical options, product filters and permission restrictions for each ERP.

1. Read the root and applicable nested `AGENTS.md`, then select the task route below. Read related policies only when the change crosses their boundaries.
2. Follow the owner to its canonical source and relevant tests. For a complete implemented example, see [Orion's reference implementation](project-derivation.md#orions-reference-implementation). For commands, use [setup](setup.md) and [validation](validation.md).
3. Consult the [technology map](architecture/technology-decisions.md) and governing ADR for an architectural choice or rationale. Accepted ADRs preserve decision-time context; their future-tense examples are not current command inventories.
4. If implementation and policy disagree, record the discrepancy and resolve it within the task's scope. Do not infer that a requirement is implemented or weaken it to match a gap.

[Contributing](contributing.md#documentation-ownership) owns documentation responsibilities. The implementation plan owns execution status and the human-action checklist owns actual owner/access prerequisites; the README's [Current state](../README.md#current-state) links this repository's copies. Neither activates conditional deployment work.

## Architecture and implementation

| Task | Authoritative policy |
| --- | --- |
| Understand IA-MNS as a corporate agent and extend its capability registry | [Corporate agent](domains/corporate-agent.md), [sales capability](domains/sales-chat.md) |
| Change conversational autonomy, evidence reuse, semantic tools, attachments or presentation preferences | [Conversational autonomy](architecture/conversational-autonomy.md), [original proposal](project/agent-autonomy-proposal.md) |
| Change how messages are interpreted, conversation state, the analytical plan, model calls or AI tracing | [AI interpretation](architecture/ai-interpretation.md), [ADR-0024](adr/0024-interpret-analytics-through-structured-state-and-evaluate-ai-behavior.md) |
| Identify products through verified ERP-specific filters; change a semantic catalog, relationship or adapter | [Product lookup](domains/product-lookup.md), [Sankhya dictionary and filters](domains/sankhya-product-lookup.md), [semantic product resolution](architecture/semantic-product-resolution.md), [ADR-0032](adr/0032-resolve-product-selections-through-a-verified-semantic-catalog.md) |
| Evaluate AI behavior, add regression cases, compare prompts or models, generate or simulate scenarios | [AI evaluation](architecture/ai-evaluation.md) |
| Sign-in, Persons, external links (PDT Connect, Sankhya), embedded surfaces, permissions and administration | [Identity](domains/identity.md), [ADR-0022](adr/0022-own-the-ia-mns-identity-with-verified-external-links.md), [ADR-0023](adr/0023-serve-one-frontend-to-three-surfaces-with-host-identity-proofs.md) |
| Permission codes, groups, per-source permissions and data restrictions (companies, stores, buyers…) | [Authorization](domains/identity.md#authorization), [sales access and restrictions](domains/sales-chat.md#access-and-restrictions), [ADR-0037](adr/0037-grant-identified-per-source-permissions-to-people-and-groups-with-data-restrictions.md) |
| WhatsApp channel: owner-linked numbers, Meta webhook, delivery, activation and rollback | [WhatsApp channel](domains/whatsapp-channel.md), [ADR-0036](adr/0036-add-whatsapp-as-an-agent-channel-authorized-by-owner-linked-numbers.md), [runbook](runbooks/whatsapp-channel.md) |
| Change the Sankhya Om add-on that hosts IA-MNS inside the Om                                               | [Sankhya add-on guide](../apps/sankhya-addon/README.md), [add-on instructions](../apps/sankhya-addon/AGENTS.md), [application boundaries](architecture/application-boundaries.md#sankhya-om-add-on), [ADR-0026](adr/0026-host-ia-mns-in-sankhya-om-through-an-in-repository-add-on.md) |
| Execute or track implementation work | The implementation plan linked from the README's [Current state](../README.md#current-state) |
| Start a new project from Orion, check its provenance, or upgrade its Orion baseline | [Start and upgrade a project from Orion](project-derivation.md) |
| Name a stable Orion foundation release or assess derived-project compatibility | [Foundation versioning](versioning.md) |
| Change agent instruction files or tool compatibility adapters | [Agent instructions](architecture/agent-instructions.md) |
| Reproduce development setup, local execution, and the validation gate | [Development setup](setup.md) |
| Run the living API/data/component portal and understand its architecture | [Portal setup](setup.md#living-documentation-portal), [living documentation](architecture/living-documentation.md) |
| Resolve owner decisions, external access, or other human prerequisites | The human-action checklist linked from the README's [Current state](../README.md#current-state) |
| Add an API module or web workflow | [First module](first-module.md), [API runtime](../apps/api/README.md#modules), [web workflow](../apps/web/README.md#modules) |
| Pick a focused check for a table, route, component, fix or upgrade | [Change and verification routes](validation.md#focused-checks) |
| Evaluate a human or agent handoff without prior chat context | [Repeatable onboarding exercise](first-module.md#handoff-exercise) |
| Study a complete implemented example across database, API, SDK, and UI | [Orion's reference implementation](project-derivation.md#orions-reference-implementation) |
| Evaluate architectural tradeoffs or exceptions | [Principles](architecture/principles.md) |
| Find selected technology decisions | [Technology decisions](architecture/technology-decisions.md) |
| Place code or create an application/package | [Repository structure](architecture/repository-structure.md), [application boundaries](architecture/application-boundaries.md) |
| Add imports or shared dependencies | [Dependency rules](architecture/dependency-rules.md) |
| Reuse or create React components, extend their catalog, or define product styling/themes | [Component architecture and design practices](architecture/web-components.md) |
| Choose a visual direction, try interactive patterns, inspect usage or contribute UI | [Design system walkthrough](design-system.md) |
| Model failures and translate boundaries | [Error handling](architecture/error-handling.md) |
| Add configuration | [Configuration](architecture/configuration.md) |
| Choose test coverage and execution layers | [Testing strategy](architecture/testing-strategy.md), [validation availability](validation.md) |
| Change independently deployed or persisted contracts | [Versioning and compatibility](architecture/versioning-and-compatibility.md) |
| Handle delivery, retries, and external side effects | [Delivery and side effects](architecture/delivery-and-side-effects.md) |
| Implement CI or dependency automation | [Continuous integration](architecture/continuous-integration.md) |
| Change backend execution or regenerate derived references | [Backend execution and generated artifacts](architecture/backend-execution-and-generated-artifacts.md) |
| Run or extend the current API feature | [API runtime](../apps/api/README.md), [API-local instructions](../apps/api/AGENTS.md), [generated OpenAPI](generated/api/openapi.json) |
| Run or extend the web workflow or generated SDK | [Web workflow](../apps/web/README.md), [web-local instructions](../apps/web/AGENTS.md), [SDK source](../packages/sdk/src/index.ts) |
| Change IA-MNS colors, logos, or other visual identity | [Visual identity](visual-identity.md), [web identity assets](../apps/web/README.md#identity) |
| Change the SDK public surface or generated types | [SDK package guide](../packages/sdk/README.md), [SDK-local instructions](../packages/sdk/AGENTS.md) |

## APIs and data

| Task | Authoritative policy |
| --- | --- |
| Design an operation or generate a client | [API principles](api/principles.md) |
| Expose an error | [API error contract](api/error-contract.md) |
| Evolve, deprecate, or retire an API contract | [API versioning](api/versioning.md) |
| Model persistent data and ownership | [Database principles](database/principles.md) |
| Change durable schema or migration history | [Migrations](database/migrations.md) |
| Establish release status, test upgrades, or plan application/database recovery | [Release and evolution workflow](database/release-evolution.md) |
| Document or generate database reference | [Schema documentation](database/schema-documentation.md) |
| Inspect the migrated database schema | [Generated database reference](generated/database/schema.md) |
| Find the current machine-readable API contract and public errors | [OpenAPI 3.1](generated/api/openapi.json), [generated error registry](generated/api/errors.md) |
| Inspect API configuration names, types, defaults, and visibility | [Generated configuration reference](generated/configuration/api.md), [configuration policy](architecture/configuration.md) |
| Find the generated frontend component reference | [Web component reference](generated/components/web.md), [component-owned metadata](../apps/web/src/components.docs.json) |
| Protect atomicity or concurrent writes | [Transactions and concurrency](database/transactions-and-concurrency.md) |

## Reliability

| Task | Authoritative policy |
| --- | --- |
| Select or integrate diagnostic signals | [Observability](reliability/observability.md) |
| Add structured events | [Logging](reliability/logging.md) |
| Instrument causal execution and propagation | [Tracing](reliability/tracing.md) |
| Add measurements and bounded dimensions | [Metrics](reliability/metrics.md) |
| Capture and group unexpected failures | [Error reporting](reliability/error-reporting.md) |
| Change startup, liveness, readiness, or shutdown | [Health checks](reliability/health-checks.md) |
| Create actionable alerts | [Alerting](reliability/alerting.md) |

## Security and operations

ERP runtime and administrative Discovery access: [ERP database access](security/erp-database-access.md).

| Task | Authoritative policy |
| --- | --- |
| Classify, expose, copy, or export data | [Data classification](security/data-classification.md) |
| Review OpenAI business-data transmission, provider controls and personal-data gates | [AI data processing](security/ai-data-processing.md) |
| Capture telemetry fields or payloads | [Telemetry redaction](security/telemetry-redaction.md) |
| Introduce, deliver, rotate, or revoke credentials | [Secrets management](security/secrets-management.md) |
| Verify identity or manage authentication state | [Authentication](security/authentication.md) |
| Enforce capabilities and tenant/resource isolation | [Authorization](security/authorization.md) |
| Access production or perform privileged actions | [Production access](security/production-access.md) |
| Retain, delete, restore, or propagate deletion | [Data retention](security/data-retention.md) |
| Contain an incident and verify recovery | [Incident response](security/incident-response.md) |
| Follow or author an operational procedure | [Runbook index](runbooks/README.md), [authoring](runbooks/authoring.md), [template](runbooks/template.md) |

## Decisions and documentation

- [ADR index](adr/README.md): significant decisions and their rationale; status belongs to each ADR.
- [ADR authoring](adr/authoring.md) and [template](adr/template.md): proposals, acceptance, historical integrity, and supersession.
- [Contributing](contributing.md): change workflow, documentation ownership, canonical sources, maintenance, and review.
- [Global agent instructions](../AGENTS.md): invariants, command availability, and conditional routes for every contributor and agent; [agent instructions](architecture/agent-instructions.md) owns tool compatibility.

Current policies describe current architectural expectations. ADRs preserve decision history; [setup](setup.md) and [release evolution](database/release-evolution.md) describe real procedures. Generated references exist for the current API, configuration, errors, database, and web components. The portal renders these sources in the existing web application. Production runbooks exist for the single-host deployment ([ADR-0031](adr/0031-deploy-on-one-ubuntu-host-with-docker-compose-and-a-release-tool.md)) and are drafts until exercised on the production host.
