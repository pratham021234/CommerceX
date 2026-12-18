# `@commercex/ui`

## Purpose

Shared presentation-only React UI primitives, CSS custom property design tokens, and storefront/operations theme stylesheets for **CommerceX**.

## Architectural Responsibility

- Provide accessible (WCAG 2.2 AA targeted), framework-agnostic React components and CSS Modules consumed by `apps/storefront` and `apps/operations`.

## Allowed Dependencies

- `@commercex/shared` only (with `react` and `react-dom` declared as peer dependencies).

## Must Not Contain or Depend On

- **Must never** depend on `@commercex/domain`, `@commercex/contracts`, `@commercex/config`, `@commercex/api`, Next.js routing, Prisma, Redis, or business logic.
- Must not include third-party UI frameworks (Tailwind, MUI, Chakra, shadcn/ui) or external font network calls.

## Exports

- `@commercex/ui` — Shared UI components (`Layout`, `Typography`, `Actions`, `Forms`, `Feedback`, `Overlays`, `Navigation` including `PageTitleBar`, `Data`) and framework-agnostic navigation helpers (`isRouteActive`, `resolveBreadcrumbs`, `toggleExpandedGroup`, `shouldCloseOnEscape`).
- `@commercex/ui/tokens.css` — Core design tokens (typography, spacing, layout, elevation, motion, reduced-motion).
- `@commercex/ui/themes/storefront.css` — Storefront retail theme tokens.
- `@commercex/ui/themes/operations.css` — Operations Console enterprise theme tokens.

## Current Implementation Status

- **Phase 1, Step 1.2:** Design tokens, theme files, and foundational shared component inventory implemented and verified via `pnpm.cmd run ui:test` (`tsx --test` + `react-dom/server`) and Next.js production builds in both applications.
- **Phase 1, Step 1.3:** Added `PageTitleBar`, optional `Breadcrumbs` custom link rendering, and pure route-matching/breadcrumb/group-toggle utilities consumed by both `apps/storefront` and `apps/operations`.
