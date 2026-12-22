# IA-MNS interaction patterns

[Design record](README.md) · [Component policy](../../architecture/web-components.md) · [Component catalog](../../generated/components/web.md)

Use native controls and the existing [shared components](../../../apps/web/src/components.tsx). Check `pnpm ui:usage` for consumers before changing a control. Preserve the product button variants, loading state and labeled fields. Keep conversation, sales and product controls with their features.

Use Portuguese for product guidance and errors. Make the source explicit and keep totals separate. Keep the material menu inside the composer, avoid moving messages when it opens and restore focus on dismissal. Show actual execution progress and retain unconfirmed submissions for safe replay. Confirm destructive actions. Preserve empty results, denials, retry guidance and scope caveats as distinct states. The [agent](../../domains/corporate-agent.md) and [identity](../../domains/identity.md) specifications own the workflow and authorization details.
