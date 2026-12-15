# ADR-0019: Preserve Product Work During Foundation Upgrades

**Status:** proposed

**Date:** 2026-12-15

## Context

[ADR-0017](0017-start-derived-projects-from-a-clean-foundation-baseline.md) classifies files by owner. A reserved path can still contain local work. A conventional clone also brings foundation release tags into a product, and two repositories can allocate the same next decision number before an upgrade.

## Decision

Keep Git ancestry and reviewed merges. Start new products without copying release tags. Give product decisions an independent `PADR` series and index under `docs/project/adr/` while retaining the same review and metadata checks. Preview the cleanup plan before explicit application. Only remove material whose origin and unchanged contents can be established. Stop for local edits, ambiguous ownership or durable migration history.

## Rationale

Path ownership answers which files a product should contain. Git evidence establishes which changes came from the upgrade. Explicit application protects contributors and automation from ambiguous flags. A separate series keeps references stable even when independent teams publish decisions concurrently.

## Alternatives considered

Coordinating numeric ranges across independent repositories would couple release schedules. Automatically deleting existing tags or local files by name risks losing unrelated product work. Replacing merges with source exports loses the common ancestry used to review changes.

## Consequences

Product maintainers consult two decision indexes. Older projects adopt the index when adding a decision. Published records keep their identities. The new explicit application step changes upgrade automation and calls for a major foundation release under the [version policy](../versioning.md#compatibility-meaning). Existing tags require manual ownership review. No published release or recorded migration is changed here.

## References

See the [upgrade procedure](../project-derivation.md#upgrade-to-a-newer-orion-revision) and [record identity rules](authoring.md#identity-and-metadata).
