# CommerceX Design System Guide

This document defines the visual principles, theme architecture, design tokens, shared UI component inventory (`@commercex/ui`), accessibility standards, and CSS conventions for **CommerceX**.

---

## 1. Visual Principles

- **Clarity Over Decoration:** Avoid generic template cards, heavy gradients, glassmorphism, and arbitrary drop shadows. Use clean borders, deliberate spacing, and strong typographic hierarchy.
- **Same Company, Distinct Contexts:** `apps/storefront` and `apps/operations` share structural primitives and token names (`--cx-*`), while loading separate theme stylesheets so each application fits its users' tasks.
- **Accessibility First (WCAG 2.2 AA Target):** Prefer native semantic HTML (`<button>`, `<label>`, `<nav>`, `<table>`, `<input>`), visible focus rings, keyboard navigation, reduced-motion respect, and non-color status indicators.

---

## 2. Storefront vs. Operations Design Identity

| Aspect               | Customer Storefront (`apps/storefront`)                                                               | Operations Console (`apps/operations`)                                                                                             |
| :------------------- | :---------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **Direction**        | Premium contemporary retail                                                                           | Enterprise commerce operations software                                                                                            |
| **Theme Import**     | `@commercex/ui/themes/storefront.css` (`data-theme="storefront"`)                                     | `@commercex/ui/themes/operations.css` (`data-theme="operations"`)                                                                  |
| **Palette**          | Warm alabaster (`#faf9f7`), crisp white surfaces, deep charcoal (`#1c1917`), restrained bronze accent | Cool neutral canvas (`#f1f5f9`), crisp white panels, slate contrast, authoritative teal primary (`#0f766e`)                        |
| **Density & Rhythm** | Generous editorial whitespace (`--cx-section-space: 4rem`), taller header (`4.5rem`)                  | Information-dense workspace (`--cx-section-space: 2rem`), compact topbar (`3.5rem`), persistent sidebar (`16rem`)                  |
| **Foundations**      | `StorefrontHeader`, `StorefrontFooter`, `StorefrontSection`, `StorefrontShell`                        | `OperationsSidebar`, `OperationsTopbar`, `OperationsPageHeader`, `OperationsToolbar`, `OperationsDataWorkspace`, `OperationsShell` |

Theme files must **never** be cross-imported between applications, preventing theme leakage across contexts.

---

## 3. Token Architecture (`packages/ui/src/tokens/`)

1. **`tokens.css`:** Defines shared typography (`--cx-font-sans`, `--cx-text-display-size` through `--cx-text-label-size`, weights, line heights, letter spacing), spacing (`--cx-space-0`..`--cx-space-16`), layout (`--cx-container-*`, `--cx-sidebar-width`, `--cx-header-height`, `--cx-gutter`), borders & shadows (`--cx-radius-*`, `--cx-shadow-*`, `--cx-focus-ring-*`), motion (`--cx-transition-short`, `--cx-transition-standard` with `@media (prefers-reduced-motion: reduce)`), and semantic status colors.
2. **`storefront.css` & `operations.css`:** Override `--cx-color-*` and layout density tokens scoped to `:root` / `[data-theme="..."]` for each application independently.

**Rule:** Never hardcode raw hex colors, arbitrary spacing, or magic border radii inside reusable components when a `--cx-*` token exists.

---

## 4. Shared Component Inventory (`@commercex/ui`)

| Category               | Components                                                                                  |
| :--------------------- | :------------------------------------------------------------------------------------------ |
| **Layout & Structure** | `Stack`, `Inline`, `Container`, `Divider`, `Surface`                                        |
| **Typography**         | `Heading`, `Text`, `Label`                                                                  |
| **Actions**            | `Button`, `IconButton`                                                                      |
| **Form Primitives**    | `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`                                |
| **Feedback**           | `Badge`, `StatusIndicator`, `Alert`, `Spinner`, `Skeleton`, `EmptyState`                    |
| **Overlays**           | `Dialog`, `Tooltip`                                                                         |
| **Navigation**         | `Breadcrumbs`, `Tabs`                                                                       |
| **Data Foundations**   | `Table`, `TableHead`, `TableBody`, `TableRow`, `TableHeaderCell`, `TableCell`, `Pagination` |

---

## 5. Component API Conventions

- Keep component APIs focused and composable—avoid monolithic "do-everything" props.
- Declare `readonly` TypeScript prop interfaces extending standard React HTML element attributes where natural.
- `IconButton` requires `aria-label` at the type level so icon-only controls are never unlabeled.
- Form components (`Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`) require `label` and auto-generate `useId()` bindings for `htmlFor`, `aria-describedby` (hint + error), and `aria-invalid`.
- Interactive components using browser hooks (`Dialog`, `Tooltip`, `Tabs`, `Pagination`, `Table`) mark `'use client'` cleanly for Next.js App Router compatibility.

---

## 6. Accessibility Expectations (WCAG 2.2 AA)

- **Semantic HTML:** Use native `<button>`, `<a href>`, `<nav>`, `<main>`, `<header>`, `<footer>`, `<h1>`–`<h4>`, `<table>` (`<caption>`, `<th scope="col">`). Do not add redundant `role` attributes to native elements.
- **Keyboard & Focus:**
  - `Dialog` implements `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, initial focus placement, `Tab`/`Shift+Tab` focus trapping, `Escape` key closing, and focus restoration to the triggering element on close.
  - `Tabs` implements `ArrowLeft`, `ArrowRight`, `Home`, and `End` navigation skipping disabled tabs.
  - `Tooltip` exposes `aria-describedby` on hover/focus and dismisses on `Escape`.
- **Non-Color Status:** `StatusIndicator` and `Alert` pair semantic color tokens with non-color glyphs (`✓`, `!`, `×`, `i`, `•`) and visible labels.
- **Motion:** `@media (prefers-reduced-motion: reduce)` collapses transition durations and slows spinner rotation.

---

## 7. Responsive & CSS Conventions

- Global stylesheets (`globals.css`) are strictly limited to box-sizing resets, base typography defaults, link defaults, and `:focus-visible` outlines.
- Component styles live in **CSS Modules** (`*.module.css`)—no `!important`, no global element leakage, and logical properties (`margin-inline`, `padding-block`, `inset-inline-start`, `border-block-end`) preferred.
- Narrow viewports (`max-width: 640px` / `768px`) adapt container gutters, display heading sizes, table horizontal scrolling (`overflow-x: auto`), and Operations sidebar grid collapse.

---

## 8. Adding New Components

1. Verify the component is genuinely reusable across both `apps/storefront` and `apps/operations` (app-specific compositions belong in `apps/<app>/src/components/`).
2. Place the component and its CSS Module under `packages/ui/src/components/<category>/` using only `--cx-*` design tokens.
3. Export the component and its public prop types from `packages/ui/src/index.ts`.
4. Add rendering, variant, label/ARIA, and keyboard/helper tests in `packages/ui/tests/`.
5. Run `pnpm.cmd run check` and both Next.js production builds (`build:storefront`, `build:operations`).

---

## 9. Usage Examples (Correct vs. Incorrect)

### Correct Usage

```tsx
// Uses semantic Heading, native Button loading/disabled states, and label-bound Input
<Stack gap="md">
  <Heading level={2}>Shipping Contact</Heading>
  <Input label="Email Address" type="email" required error={emailError} />
  <Button variant="primary" loading={isSubmitting}>
    Continue
  </Button>
</Stack>
```

### Incorrect Usage

```tsx
// WRONG: clickable div, unlabeled input, raw hex colors, and non-text-accessible icon button
<div onClick={submit} style={{ background: '#123456', padding: '13px' }}>
  <input placeholder="Email" />
  <button>X</button>
</div>
```

---

## 10. Current Testing Scope & Known Limitations

- `pnpm.cmd run ui:test` (`tsx --test` + `react-dom/server` `renderToStaticMarkup`) verifies static SSR rendering, variants, disabled/loading attributes, label/`aria-describedby` bindings, `Dialog` open/closed ARIA markup, keyboard navigation helpers (`getNextFocusTrapIndex`, `getNextTabIndex`), pagination ranges, and CSS token/responsive rules.
- **Limitation:** Full browser-rendered DOM event testing and automated axe-core WCAG audits are not yet installed in Step 1.2 (Playwright and DOM test runners belong to dedicated testing setup phases).
