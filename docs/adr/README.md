# Architecture Decision Records

Use this index to locate governing decisions without reading the full history. Each linked record owns its status, decision, rationale, and consequences. Acceptance does not imply implementation; see [validation availability](../validation.md) and the [technology map](../architecture/technology-decisions.md).

For a new decision, read [authoring policy](authoring.md), inspect related records, and use the [proposed template](template.md). Current behavior belongs in the [policy index](../README.md), not in rewritten historical ADRs.

This index retains the original IA-MNS product records ADR-0018 through ADR-0038. Orion ADR-0018 through ADR-0020 appear here as ADR-0039 through ADR-0041, with their upstream identities recorded in each entry. Use the [product decision index](../project/adr/README.md) for new IA-MNS decisions.

## Decision index

| Record                                                                                                        | Decision                                                                                    |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [ADR-0001](0001-select-typescript-and-nodejs-as-primary-language-and-runtime.md)                              | Select TypeScript and Node.js as the Primary Language and Runtime                           |
| [ADR-0002](0002-select-pnpm-for-package-and-workspace-management.md)                                          | Select pnpm for Package and Workspace Management                                            |
| [ADR-0003](0003-establish-repository-validation-and-architecture-enforcement.md)                              | Establish Repository Validation and Architecture Enforcement                                |
| [ADR-0004](0004-select-fastify-as-the-backend-http-framework.md)                                              | Select Fastify as the Backend HTTP Framework                                                |
| [ADR-0005](0005-select-postgresql-as-the-primary-database.md)                                                 | Select PostgreSQL as the Primary Database                                                   |
| [ADR-0006](0006-select-prisma-orm-for-database-access-and-migrations.md)                                      | Select Prisma ORM for Database Access and Migrations                                        |
| [ADR-0007](0007-establish-api-contract-openapi-sdk-and-configuration-schema-strategy.md)                      | Establish API Contract, OpenAPI, SDK, and Configuration Schema Strategy                     |
| [ADR-0008](0008-select-react-vite-and-tanstack-for-web-applications.md)                                       | Select React, Vite, and TanStack for Web Applications                                       |
| [ADR-0009](0009-establish-testing-strategy-and-tooling.md)                                                    | Establish Testing Strategy and Tooling                                                      |
| [ADR-0010](0010-establish-observability-logging-tracing-metrics-and-error-reporting-strategy.md)              | Establish Observability, Logging, Tracing, Metrics, and Error Reporting Strategy            |
| [ADR-0011](0011-establish-continuous-integration-dependency-automation-and-supply-chain-security-strategy.md) | Establish Continuous Integration, Dependency Automation, and Supply Chain Security Strategy |
| [ADR-0012](0012-verify-jwt-access-tokens-at-the-first-api-boundary.md)                                        | Verify JWT Access Tokens at the First API Boundary                                          |
| [ADR-0013](0013-keep-agents-md-as-the-agent-neutral-instruction-source.md)                                    | Keep AGENTS.md as the Agent-Neutral Instruction Source                                      |
| [ADR-0014](0014-derive-projects-from-orion-through-git-ancestry-with-recorded-provenance.md)                  | Derive Projects from Orion through Git Ancestry with Recorded Provenance                    |
| [ADR-0015](0015-name-stable-orion-foundation-revisions-with-semantic-tags.md)                                 | Name Stable Orion Foundation Revisions with Semantic Tags                                   |
| [ADR-0016](0016-license-the-orion-foundation-under-apache-2-0.md)                                             | License the Orion Foundation under Apache-2.0                                               |
| [ADR-0017](0017-start-derived-projects-from-a-clean-foundation-baseline.md)                                   | Start Derived Projects from a Clean Foundation Baseline                                     |
| [ADR-0018](0018-bound-natural-language-sales-to-a-read-only-query-capability.md)                              | Bound Natural Language Sales to a Read-Only Query Capability                                |
| [ADR-0019](0019-compose-a-corporate-agent-with-durable-conversations.md)                                      | Compose a Corporate Agent with Durable Conversations                                        |
| [ADR-0020](0020-bound-temporary-device-testing-to-an-authenticated-development-proxy.md)                      | Bound Temporary Device Testing to an Authenticated Development Proxy                        |
| [ADR-0021](0021-license-ia-mns-under-apache-2-0.md)                                                           | License IA-MNS under Apache-2.0                                                             |
| [ADR-0022](0022-own-the-ia-mns-identity-with-verified-external-links.md)                                      | Own the IA-MNS Identity with Verified External Links                                        |
| [ADR-0023](0023-serve-one-frontend-to-three-surfaces-with-host-identity-proofs.md)                            | Serve One Frontend to Three Surfaces with Host Identity Proofs                              |
| [ADR-0024](0024-interpret-analytics-through-structured-state-and-evaluate-ai-behavior.md)                     | Interpret Analytics through Structured State and Evaluate AI Behavior                       |
| [ADR-0025](0025-administer-the-authentication-policy-within-fixed-safeguards.md)                              | Administer the Authentication Policy within Fixed Safeguards                                |
| [ADR-0026](0026-host-ia-mns-in-sankhya-om-through-an-in-repository-add-on.md)                                 | Host IA-MNS in Sankhya Om through an In-Repository Add-on                                   |
| [ADR-0027](0027-select-the-sales-source-in-the-interface-and-read-each-source-separately.md)                  | Select the Sales Source in the Interface and Read Each Source Separately                    |
| [ADR-0028](0028-administer-operational-parameters-separately-from-secrets-and-bootstrap-configuration.md) | Administer Operational Parameters Separately from Secrets and Bootstrap Configuration       |
| [ADR-0029](0029-serve-the-web-and-api-from-one-origin-behind-restricted-trusted-proxies.md) | Serve the Web and API from One Origin behind Restricted Trusted Proxies |
| [ADR-0030](0030-name-ia-mns-releases-with-product-tags-distinct-from-orion.md) | Name IA-MNS Releases with Product Tags Distinct from Orion |
| [ADR-0031](0031-deploy-on-one-ubuntu-host-with-docker-compose-and-a-release-tool.md) | Deploy on One Ubuntu Host with Docker Compose and a Release Tool |
| [ADR-0032](0032-resolve-product-selections-through-a-verified-semantic-catalog.md) | Resolve Product Selections through a Verified Semantic Catalog |
| [ADR-0033](0033-use-one-reader-and-the-existing-administrator-per-erp.md) | Use One Reader and the Existing Administrator per ERP |
| [ADR-0034](0034-apply-verified-product-selections-to-sales-without-materializing-display-lists.md) | Apply Verified Product Selections to Sales without Materializing Display Lists |
| [ADR-0035](0035-compose-conversations-over-authorized-evidence-and-semantic-tools.md) | Compose Conversations over Authorized Evidence and Semantic Tools |
| [ADR-0036](0036-add-whatsapp-as-an-agent-channel-authorized-by-owner-linked-numbers.md) | Add WhatsApp as an Agent Channel Authorized by Owner-Linked Numbers |
| [ADR-0037](0037-grant-identified-per-source-permissions-to-people-and-groups-with-data-restrictions.md) | Grant Identified Per-Source Permissions to People and Groups with Data Restrictions |
| [ADR-0038](0038-join-default-user-groups-after-verified-provider-sign-in.md) | Join Default User Groups after Verified Provider Sign-In |
| [ADR-0039](0039-isolate-internal-documentation-from-product-distribution.md) | Isolate Internal Documentation from Product Distribution (Orion ADR-0018) |
| [ADR-0040](0040-preserve-product-work-during-foundation-upgrades.md) | Preserve Product Work During Foundation Upgrades (Orion ADR-0019) |
| [ADR-0041](0041-separate-product-design-and-verify-reusable-ui.md) | Separate Product Design and Verify Reusable UI (Orion ADR-0020) |
