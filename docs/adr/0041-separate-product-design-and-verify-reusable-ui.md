# ADR-0041: Separate Product Design and Verify Reusable UI

**Status:** accepted
**Date:** 2026-12-15

Imported from [Orion ADR-0020](https://github.com/GabriellMDias/Orion/blob/7b92e4bf338d8c38e4a4b89a4f5db6853e59c7f7/docs/adr/0020-separate-product-design-and-verify-reusable-ui.md) at v4.0.0. IA-MNS indexes this decision as ADR-0041 to preserve the published [IA-MNS ADR-0020](0020-bound-temporary-device-testing-to-an-authenticated-development-proxy.md), “Bound Temporary Device Testing to an Authenticated Development Proxy”.

## Context

The original product starter replaced the mark and application name while retaining the reference layout, home and global styles. A contributor following local conventions could reproduce the foundation's visual identity without an explicit product decision. The curated component catalog left reusable feature controls hard to discover. A displayed snippet could also diverge from its live example.

## Decision

Keep the React stack and the private engineering portal. Give the product ownership of the layout, home, visual tokens and theme. Derive neutral initial files and record the product owner's design direction before changing the initial product interface. Keep discovery and prototyping available during this step.

Use the existing TypeScript compiler and metadata to check component contracts, identify reuse and require documentation at explicit UI boundaries. Register interactive examples in code and publish their source alongside the rendered controls in the internal portal. Demonstrate common interaction patterns with synthetic data. Provide the same navigation, checks and scaffolding to all contributors.

## Rationale

Product owners can choose different visual languages without modifying shared routing or losing component semantics. Checking actual JSX references reduces reliance on remembered names and chat history. Rendering compiled TSX keeps public component examples executable with the same types used by the application.

## Alternatives considered

A single mandatory visual framework would constrain product choices. A separate catalog server and registry would duplicate the current build and publication boundaries. Cataloging every private function would bury reusable pieces in implementation details. Text-only instructions leave omissions and broken examples hard to detect.

## Consequences

New projects maintain a design record. Prior projects retain their existing presentation and can adopt the new layout files deliberately. Teams adopting these checks must classify reusable components and correct incompatible snippets. Type checking adds validation time. Static usage and color samples cannot establish visual quality, human consent or semantic equivalence. Review and real browser checks remain necessary.

## References

- [React application ownership](0008-select-react-vite-and-tanstack-for-web-applications.md)
- [Clean derivation](0017-start-derived-projects-from-a-clean-foundation-baseline.md)
- [Internal documentation isolation](0039-isolate-internal-documentation-from-product-distribution.md)
- [Product workflow](../design-system.md) and [component policy](../architecture/web-components.md)
