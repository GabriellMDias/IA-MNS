# IA-MNS upgrade to Orion v4.0.0

[Implementation plan](implementation-plan.md#current-work) · [Human actions](human-actions.md) · [Upgrade procedure](../project-derivation.md#upgrade-to-a-newer-orion-revision)

PJ-61 integrates [Orion v4.0.0](https://github.com/GabriellMDias/Orion/releases/tag/v4.0.0) at `7b92e4bf338d8c38e4a4b89a4f5db6853e59c7f7`. The comparison point is IA-MNS `9271a5277ba9a2cae8c57b41c72bb0772ff8dd75` on the v3.0.0 baseline `aafb920a3616f51c0da4b145dbee61a4bf5c3cc7`. Keep both parents of the upgrade merge and record the new baseline in a separate commit. The original initialization commit remains unchanged.

## Product decisions

- Reviewed the pruning preview before applying it. The product keeps its module registrations, identity providers, permissions, source restrictions, conversation storage, WhatsApp channel and ERP adapters. No database schema, released migration, runtime grant, add-on or production configuration change is required.
- The shared API verifies request types and declared errors. Invalid JSON input, oversized bodies and unsupported content types have explicit error contracts. Preserve authentication per operation, provider callbacks, signed WhatsApp payloads and deployment path prefixes. See [API principles](../api/principles.md) and the [error contract](../api/error-contract.md).
- The sales source catalog now owns the common metric type. Queries use the same values without importing the query definition back into the catalog. Calculation, selection and filtering rules stay in place.
- The existing [design](design/README.md) supplies the product layout, tokens and themes. The [development catalog](../design-system.md) demonstrates real controls with isolated examples. Catalog pages, recipes and engineering documents stay outside the product bundle.
- The mobile accessibility check caught a mismatch between the attachment badge and the button's accessible name. The button now announces the visible count, including after a reload. Removing the last attachment restores the original name. Consent and upload behavior stay unchanged.
- All earlier numbered decisions retain their identifiers. Orion decisions 0019 and 0020 are indexed locally as [0040](../adr/0040-preserve-product-work-during-foundation-upgrades.md) and [0041](../adr/0041-separate-product-design-and-verify-reusable-ui.md). Future product decisions have a [separate index](adr/README.md).

## Verification and handoff

Use a frozen install and regenerate Prisma, API and database references, the SDK and the portal in the [documented order](../project-derivation.md#upgrade-to-a-newer-orion-revision). Run `pnpm validate` before the merge commit and after recording the baseline. Compare the generated API operations with the product parent and verify the [release history](../database/migrations.md). Use `pnpm orion:status` to confirm provenance.

Exercise the [scripted conversation suite](../architecture/ai-evaluation.md), the [add-on model tests](../../apps/sankhya-addon/README.md) and the [production image checks](../../infra/production/README.md) separately. The pull request records the results for its revision. Local fixtures do not establish live provider availability or ERP privileges. Merge with a merge commit to keep the foundation ancestor. Release and deployment require separate authorization.
