# Design system walkthrough

[Web guide](../apps/web/README.md) · [Component policy](architecture/web-components.md) · [Generated component reference](generated/components/web.md) · [Verification](validation.md#focused-checks)

## Start without an assistant

After [setup](setup.md#prepare-a-clean-checkout), run `pnpm ui:catalog` from the repository root. This refreshes generated documentation and starts the local web server on loopback. Use the printed address with `/docs/design-system` if the browser does not open. Stop it with Ctrl+C. Reading examples needs no running database, account, model or application API. Keep the [portal local or explicitly internal](architecture/living-documentation.md#build-and-deployment-boundary).

| Goal | Where to go | What to verify |
| --- | --- | --- |
| Understand the theme | **Foundations** at `/docs/design-system` | Read the active color values, type specimen, spacing, radius, shadow and layout variables. |
| Compare presentation | **Visual directions** at `/docs/design-system/directions` | Toggle Compact, Editorial and High contrast. Switch to a narrow preview and filter the same inventory. These choices stay local. |
| Find a control | **Components** at `/docs/components` | Search for a responsibility, browse categories and check ownership and reuse scope. |
| Assemble a screen | **Patterns** at `/docs/design-system/patterns` | Try the actions, inspect failure states and copy the complete TypeScript example. |
| Check expectations | **Guidelines** at `/docs/design-system/guidelines` | Review accessibility, wording, visual consistency and contribution steps. |

## Choose a direction before implementing the product

Start with the owner's existing guidance. IA-MNS preserves its [established design](project/design/README.md) and uses the catalog to check its own controls and themes. New products have a design record at `docs/project/design/README.md`, linked from their README. The [approval workflow](project-derivation.md#product-design-approval) names the files, evidence and initial guard. Keep the technical reference application separate from the product's design decisions.

Discuss the primary task, users, devices, density, preferred visual references, brand assets, accessibility, navigation, motion, typography, light or dark modes and any component library. If the owner is undecided, prepare **three alternatives for one representative screen**. Hold the content and goals constant. Show narrow and wide layouts, keyboard focus, empty results and a recoverable failure. The portal provides generic examples to start this discussion. Adapt the proposals to actual product work before requesting a decision.

Record the approved direction, reviewer, date, rationale, evidence and constraints. Follow the product plan and checklist. The owner can combine alternatives or request changes. Never infer consent from a generic preview or passing test. Keep prototype data synthetic. Engineers can develop services independently while the visual choice is pending.

In a new product, set semantic values once in [tokens.css](../apps/web/src/design/tokens.css). Keep presentation in [theme.css](../apps/web/src/design/theme.css), the [layout](../apps/web/src/product-layout.tsx) and [home](../apps/web/src/home.tsx). Shared controls inherit the scoped `.product-theme` variables. Record the design intent in the product guides. Revisit the layout, interaction patterns and references when requirements change. Neither a brand palette nor a third-party UI library is mandatory.

## Try a form

1. Open `/docs/components/Button`. Toggle **Primary**, **Pending** and **Disabled**. Notice how pending prevents activation. Read the props, states, accessibility guidance and product usage links. Use `pnpm ui:usage` for a terminal inventory.
2. Open `/docs/design-system/patterns/form` or read the [complete form implementation](../apps/web/src/documentation/recipes/form.tsx). Try a short name, then `Field recorder`, then a unique name. Check which value stays available after an error and where focus moves.
3. Use **Copy code**, or select the source if clipboard access is unavailable. Adjust relative imports from the displayed file location. Keep presentation in product-owned CSS. Inspect [sample styles](../apps/web/src/documentation/patterns.css) for relevant selectors. Never import portal code or demo state into application modules.
4. Replace synthetic handlers with the product's actual contract, route and authorization behavior. Add a browser test for the real workflow and a denial or recovery case. Run [focused checks](validation.md#focused-checks).

The [pattern index](../apps/web/src/documentation/patterns.tsx) also includes [combined filters](../apps/web/src/documentation/recipes/filters.tsx), a [sortable paginated table](../apps/web/src/documentation/recipes/table.tsx), [confirmation with focus restoration](../apps/web/src/documentation/recipes/confirmation.tsx), [detail disclosure](../apps/web/src/documentation/recipes/detail.tsx), [loading with previous data](../apps/web/src/documentation/recipes/loading.tsx), an [empty list](../apps/web/src/documentation/recipes/empty.tsx) and [error recovery](../apps/web/src/documentation/recipes/error.tsx). Keep route state and business effects in the owning module.

## Contribute a component

Search the catalog and source before coding. If the same responsibility exists, extend it compatibly. Prefer a local implementation when the behavior belongs to a single workflow. See [classification rules](architecture/web-components.md#responsibility-and-placement).

For a **new shared control with an established need**, run the following command using your own unused PascalCase name.

```sh
pnpm ui:create ProgressMeter
```

This explicit write creates a small **draft** under `apps/web/src/ui/ProgressMeter/`, including `index.tsx` and `components.docs.json`. It registers a public export, adds a local TSX recipe and its preview case, and creates a browser test. Review the diff. A customized example registry may require manual registration.

- Implement the real behavior and remove sample wording. Describe the owner, category, scope, responsibility, alternative choices, props, defaults, states, accessibility and narrow-screen behavior. Use only synthetic data.
- Keep the rendered example and copyable code together in the registered file. Adapt the test to assert actual interaction and semantics. Run the catalog to review the result in the current theme.
- Remove `draft` only after review. A draft fails the inventory check. A feature-specific component belongs in its own module with local metadata. Keep sensitive examples static.

```sh
pnpm docs:references:write
pnpm ui:check
pnpm -C apps/web test:browser
pnpm validate
```

Use [the generated reference](generated/components/web.md) for offline review and automated tools. Product usage links report detected JSX consumers. Verify dynamic composition and consider similar responsibilities before removing or duplicating anything. Review generated differences together with their canonical changes.

## Existing projects

Keep the product's existing identity, assets and interface. During an upgrade, review the new layout boundary, import the product's tokens in that layout, and map existing styling to the shared controls. Copy the [design starter](../tooling/project/templates/design/README.md.tmpl) and its linked templates when adopting the workflow. Replace template placeholders, link the record from the project README and retain actual decisions. Projects initialized before design records are supported without a retroactive approval requirement. Reconcile custom example registries and fix incompatible documented props and snippets before enabling the changes. Rebuild and verify that the production artifact excludes internal documentation.
