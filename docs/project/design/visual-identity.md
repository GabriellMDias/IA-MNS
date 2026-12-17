# IA-MNS visual identity and themes

[Design record](README.md) · [Brand and palette](../../visual-identity.md) · [Theme implementation](../../../apps/web/src/design/theme.css)

The existing MNS artwork, color roles, contrast requirements and typography are defined in the brand guide. Keep the blue speech bubble and red signature, theme-specific sign-in lockups and system font fallback. Use [semantic tokens](../../../apps/web/src/design/tokens.css) in shared and feature styles. Error states have their own text, surface and border colors.

Start in light mode and respect the user's explicit theme choice. The PDT Connect host controls the embedded theme. Change foreground and background together when switching themes so controls remain legible throughout the transition. Respect reduced motion and preserve keyboard focus indicators. Test the existing error, disabled, focus, selection and loading states in both themes.
