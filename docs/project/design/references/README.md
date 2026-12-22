# IA-MNS design references

[Design record](../README.md) · [Visual identity](../visual-identity.md) · [Layout](../layout.md)

Use the [product-owned marks and palette](../../../visual-identity.md) and the existing application as the reference for this migration. Preserve the established artwork and usage rules. The [previous audit](../../orion-v3-post-upgrade-audit.md) describes the baseline workspaces and access boundaries.

Review the [agent journeys](../../../../apps/web/test/e2e/agent.spec.ts) for source selection, conversation states and responsive behavior, and the [identity journeys](../../../../apps/web/test/e2e/identity.spec.ts) for sign-in, administration and embedding. Use synthetic fixtures only. Keep credentials, production conversations and ERP records out of screenshots and the catalog.
