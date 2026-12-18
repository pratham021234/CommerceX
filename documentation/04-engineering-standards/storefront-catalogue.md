# CommerceX Storefront Catalogue & Product Discovery Guide

This document defines the frontend catalogue data model, category relationships, search/filter/sort pipelines, URL state strategy, product detail gallery and variant presentation, and future backend integration points for `apps/storefront`.

> **Illustrative Data Boundary:** All categories, 12 products, attributes, variants, and sample prices in Step 1.5 are static local demo entries. There is no real database, live inventory lookup, checkout cart, or Salesforce B2C Commerce (`SFCC`) integration.

---

## 1. Typed Demo Catalogue Model (`src/data/catalogue.ts`)

- **`DemoCategory` (`DEMO_CATEGORIES`):** Defines four storefront departments (`new-arrivals`, `apparel`, `accessories`, `homeware`) aligned with `STOREFRONT_CATEGORY_NAV`.
- **`DemoProduct` (`DEMO_PRODUCTS`):** Contains 12 curated illustrative items (4 Apparel, 4 Accessories, 4 Homeware; 6 flagged `isNewArrival: true`, 4 flagged `featured: true`).
  - Pricing uses **integer minor units** (`samplePriceMinorUnits` and optional `sampleCompareAtMinorUnits`) and formats via integer division/modulo (`formatMinorUnitsUsd` / `formatSamplePrice`) with zero JavaScript floating-point math.
  - Every item carries stable demo IDs (`cx-prod-01`..`cx-prod-12`, kept internal and omitted from URLs), unique slugs, multiple `DemoProductImage` entries, `colors` (hex swatch + label), `sizes` (for garments), structured `attributes`, optional `badge`, `releaseOrder`, valid `relatedProductIds`, and `isIllustrativeDemo: true`.
- **Single Source Across Homepage & Catalogue:** `apps/storefront/src/data/homepage.ts` derives homepage categories and featured items directly from `DEMO_CATEGORIES` and `DEMO_PRODUCTS`, and homepage/catalogue grids both render the single shared [ProductCard](../../apps/storefront/src/components/catalogue/ProductCard.tsx).

---

## 2. Storefront Discovery Route Architecture

| Route                | Component Entry                              | Server Behavior & Parameters                                                                                                                                                                                              |
| :------------------- | :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/shop`              | `src/app/(store)/shop/page.tsx`              | Awaits `searchParams`, displays department cards, featured showcase, and full cross-department `CatalogueExplorer`.                                                                                                       |
| `/categories/[slug]` | `src/app/(store)/categories/[slug]/page.tsx` | Awaits `params` and `searchParams`, validates `getCategoryBySlug(slug)`, invokes Next `notFound()` for unknown slugs, renders category banner + locked-category `CatalogueExplorer`.                                      |
| `/search`            | `src/app/(store)/search/page.tsx`            | Awaits `searchParams`, enables search bar mode (`?q=...`), performs normalized case-insensitive local matching.                                                                                                           |
| `/products/[slug]`   | `src/app/(store)/products/[slug]/page.tsx`   | Awaits `params`, invokes `notFound()` on unknown slugs, renders `Breadcrumbs` (`dynamicLabels` with product name), `ProductGallery`, `ProductInformation` (`ProductVariantSelector` + attributes), and `RelatedProducts`. |

---

## 3. Search, Filtering & Sorting (`src/lib/catalogue.ts`)

All discovery logic lives in pure TypeScript helpers independent of React UI:

- **Search Normalization & Matching:** `normalizeSearchQuery` trims whitespace and collapses consecutive spaces. `matchesSearchQuery` checks normalized case-insensitive matches across product title, short/full description, department name, product type, color names, and specification attributes.
- **Filter Composition:** `filterCatalogueProducts` composes `q`, `category` (`new-arrivals` evaluates `isNewArrival`), integer minor-unit `priceRange` (`under-75` `< 7500`, `75-to-125` `7500..12500`, `125-and-over` `>= 12500`), `color`, `size`, and `productType`.
- **Sorting & Pagination:** `sortCatalogueProducts` supports `featured`, `name-asc`, `price-asc`, `price-desc`, and `newest` (`releaseOrder`). `paginateCatalogueProducts` slices deterministically and bounds pages safely.

---

## 4. URL Search Parameter Strategy

- Server route components parse initial URL `searchParams` with `parseCatalogueSearchParams` and pass `initialState` directly to `CatalogueExplorer`, ensuring SSR and initial client hydration match cleanly without duplicate state or `useSearchParams()` Suspense warnings.
- User interactions serialize state cleanly with `serializeCatalogueSearchParams` (omitting defaults such as `sort=featured`, `page=1`, empty query strings, and locked route categories) and update the URL via `router.replace(..., { scroll: false })`.

---

## 5. Product Gallery, Variants & Related Products

- **`ProductGallery` (`'use client'`):** Renders a prioritized primary `<Image preload>` (`4:5` ratio), descriptive caption counter (`Image X of Y`), and interactive thumbnail selector buttons supporting click and `ArrowLeft`/`ArrowRight` keyboard switching (`selectGalleryImageIndex`).
- **`ProductVariantSelector` (`'use client'`):** Pairs color swatch circles with visible text labels (`aria-pressed`), garment size buttons when applicable, and an explicit informational `Alert` noting variants are illustrative only and cannot be added to cart or checked against live stock.
- **`RelatedProducts`:** Uses `getRelatedProducts` to exclude the current product ID, deduplicate repeated references, ignore invalid IDs, render shared `ProductCard`s, or display an `EmptyState` fallback.

---

## 6. Automated Verification & Future API Replacement

- **`pnpm.cmd run catalogue:test`** (`apps/storefront/tests/catalogue.test.tsx`) tests catalogue uniqueness/integrity, minor-unit price formatting and filtering, query normalization, filter composition, sorting, pagination, URL parsing/serialization, invalid slug resolution, gallery bounds, variant defaults, related-product exclusion/deduplication, and SSR rendering of cards/explorer/PDP components.
- In Phase 2+, `src/data/catalogue.ts` reads will transition cleanly to `apps/api` `/api/v1/catalog/*` and `/api/v1/search` endpoints (`@commercex/contracts`) while retaining identical filter, gallery, and card presentation components.
