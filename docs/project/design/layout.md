# IA-MNS workspace layout

[Design record](README.md) · [Product layout](../../../apps/web/src/product-layout.tsx) · [Route composition](../../../apps/web/src/modules.tsx)

The signed-in home route opens the corporate agent. Keep the conversation full-window with independent scrolling for history and messages. Keep the source selector beside the composer, with results, caveats and next actions close to the relevant message. The [workspace specification](../../domains/corporate-agent.md#progress-and-presentation) owns the width and resizing rules.

Desktop users can resize or collapse history with the pointer or keyboard. Narrow screens use a modal drawer that restores focus on dismissal. Opening it must preserve the underlying chat and composer. Check long Portuguese labels, keyboard navigation, result tables and zoom in both layouts. Account, administration and provider entry points retain their own routes. Preserve the [host boundaries](../../domains/identity.md) for PDT and Sankhya.
