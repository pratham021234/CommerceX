# CommerceX Storefront Product Detail Experience (PDP)

This document defines the Product Detail Page (`/products/[slug]`) component architecture, interactive gallery and modal lightbox controls, illustrative variant selection and validation rules, accessible product details accordion, size guide boundaries, responsive layout behavior, and test coverage in `apps/storefront`.

> **Illustrative Showcase Boundary:** All PDP data (SKU references, pricing, unavailable option markers, care instructions, and size-guide measurements) exists solely for local storefront demonstration. Purchasing, cart additions, live SKU stock checks, and Salesforce B2C Commerce (`SFCC`) integrations remain out of scope at Phase 1, Step 1.6.

---

## 1. PDP Component Architecture

The PDP maintains clean Server/Client separation under `apps/storefront/src/components/catalogue/`:

| Component                 | Mode                    | Responsibility                                                                                                                                                                           |
| :------------------------ | :---------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ProductDetailLayout`     | Server                  | Composes Next.js `<Link>` breadcrumbs, balanced two-column `.pdpLayout`, divider, and `RelatedProducts`.                                                                                 |
| `ProductGallery`          | Client (`'use client'`) | Active image state, position counter, Prev/Next buttons, thumbnail strip with arrow-key focus movement, empty/single-image fallbacks, and lightbox trigger.                              |
| `ProductLightbox`         | Client (`'use client'`) | Extends shared `@commercex/ui` `<Dialog size="lg">` to inspect full-size imagery with keyboard navigation, `Escape` dismissal, backdrop blocking, and focus restoration.                 |
| `ProductInformation`      | Server                  | Renders category link, badge, optional SKU reference (`Ref: ...`), sole `<h1>`, `ProductPrice`, summary, `ProductVariantSelector`, and `ProductDetailsAccordion`.                        |
| `ProductVariantSelector`  | Client (`'use client'`) | Illustrative color/size chips, explicitly disabled unavailable states, required-option validation banner, `Reset options`, non-purchasable showcase CTA, and eligible `SizeGuideDialog`. |
| `SizeGuideDialog`         | Client (`'use client'`) | Conditional `"Size guide"` trigger and accessible `@commercex/ui` `<Dialog>` measurement table shown only when `product.sizes.length > 0`.                                               |
| `ProductDetailsAccordion` | Client (`'use client'`) | Expandable semantic `<button aria-expanded aria-controls>` sections for `Product details`, `Materials and care`, and `Specifications`.                                                   |
| `RelatedProducts`         | Server                  | Excludes the active product, deduplicates/validates `relatedProductIds`, reuses `ProductCard`, and falls back to `EmptyState`.                                                           |

---

## 2. Gallery & Lightbox Behavior

- **Edge-Case Resilience:**
  - `images.length === 0`: Renders an outlined `EmptyState` container cleanly instead of throwing.
  - `images.length === 1`: Renders the primary `<Image preload>` and position bar (`Image 1 of 1`) without redundant thumbnail grids or prev/next arrows.
  - `images.length > 1`: Provides circular `Prev` / `Next` controls (`stepGalleryImageIndex`), thumbnail buttons with `aria-pressed` and explicit labels (`View image X of Y: ...`), and `ArrowLeft`/`ArrowRight` keyboard switching with focus synchronization.
- **Lightbox Modal:** Clicking the main gallery frame trigger opens `ProductLightbox`, powered by `@commercex/ui`'s `<Dialog>` (`role="dialog"`, `aria-modal="true"`, `Tab`/`Shift+Tab` focus trap, `Escape` closing, background pointer isolation, and focus restoration back to the gallery trigger on close). `ArrowLeft`/`ArrowRight` inside the modal navigate across product images cleanly.

---

## 3. Variant Selection, Unavailable Options & Validation

- **Deterministic Helpers (`src/lib/catalogue.ts`):** `getDefaultAvailableColorId`, `getDefaultAvailableSize`, `isVariantOptionUnavailable`, and `validateVariantSelection`.
- **Unavailable Options:** When `unavailableColorIds` or `unavailableSizes` includes an option (for example, `charcoal` on `merino-wool-overshirt` or `XL` on `relaxed-linen-chore-jacket`), the control is disabled (`disabled` + `aria-disabled="true"`) and explicitly labeled `(Unavailable)` in visible text rather than color alone.
- **Required Option Validation & Reset:** Clicking `"Reset options"` or toggling off an active color/size immediately surfaces an accessible warning `Alert` (`role="alert"`) identifying which required option (`color`, `size`) needs selection before previewing a complete demo configuration.
- **Purchase Control Honesty:** Step 1.6 initially used a disabled `"Purchasing Unavailable (Demo Only)"` button; Step 1.8 replaced it with the local demo quantity stepper and `Add to Cart` action paired with explicit `"Local demo cart only—live SKU stock checks, checkout, and payment processing are not active."` messaging.

---

## 4. Product Information Accordion & Size Guide

- **`ProductDetailsAccordion`:** Organizes `Product details`, `Materials and care`, and `Specifications` behind `<h3><button aria-expanded aria-controls>` triggers paired with `<div role="region" hidden={!isOpen}>` containers managed via `toggleAccordionSection`. Optional `skuReference`, `materialsAndCare`, and `attributes` fall back gracefully when omitted.
- **`SizeGuideDialog`:** Renders **only** for products defining size variants (`sizes.length > 0`). Accessories and Homeware items omit the trigger entirely. Displays `DEMO_APPAREL_SIZE_GUIDE` inside `@commercex/ui` `<Table>` with both inches (`in`) and centimeters (`cm`) and an explicit disclosure that measurements are illustrative showcase figures rather than manufacturer-certified sizing.

---

## 5. Responsive Layout & Accessibility Decisions

- **Desktop (`> 1024px`):** Asymmetric two-column `.pdpLayout` (`1.15fr` gallery column / `1fr` product details column) above a `4`-column `RelatedProducts` strip.
- **Tablet & Mobile (`<= 1024px` / `<= 640px`):** Collapses cleanly to a single column, wraps controls comfortably with >= `2.5rem` button heights, constrains lightbox images to `max-height: 60vh` inside `@commercex/ui` dialog bounds (`max-height: 90vh`), and stacks specification `<dl>` rows on small screens to prevent horizontal overflow.
- **Reduced Motion:** Hover zoom and transitions inherit `--cx-transition-standard` collapse rules under `@media (prefers-reduced-motion: reduce)`.

---

## 6. Test Coverage & Known Limitations

- **Verified via `pnpm.cmd run catalogue:test`:** Covers circular gallery stepping, empty/single gallery states, lightbox open/closed markup and modal ARIA attributes, unavailable-option defaults, required-option validation, eligible-only size guide rendering, accordion state toggling, missing optional metadata resilience, and full `DEMO_PRODUCTS` data integrity.
- **Known Limitations:** Tests run via Node (`tsx --test` + `react-dom/server`) rather than a live headless browser DOM/screen-reader suite (Playwright/axe); visual focus trapping and pointer click flows are verified at the component contract and CSS level and via `@commercex/ui` Dialog tests, not end-to-end browser automation.
