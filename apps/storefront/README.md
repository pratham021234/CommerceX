# `@commercex/storefront`

## Purpose

Customer-facing B2C retail web application built with Next.js App Router, React, and TypeScript (`127.0.0.1:3000`).

## Architectural Responsibility

- Render responsive, accessible storefront UI consuming `apps/api` exclusively over `/api/v1` REST endpoints in upcoming phases.

## Allowed Dependencies

- `next`, `react`, `react-dom`
- `@commercex/ui`, `@commercex/contracts`, `@commercex/shared`, `@commercex/config`

## Must Not Contain or Depend On

- **Must not** import `@commercex/api`, `@commercex/operations`, `@commercex/domain`, Prisma, PostgreSQL drivers, or Redis clients.
- Must not compute authoritative prices, promotion discounts, or inventory reservations client-side.
- Uses React/Next.js rather than SFCC ISML templates.

## Current Implementation Status

- **Phase 1, Step 1.1:** Runnable Next.js 16 App Router application shell (`layout.tsx`, `page.tsx`, `not-found.tsx`, `error.tsx`, `loading.tsx`, `StorefrontShell`, CSS Modules).
- **Phase 1, Step 1.2:** Styled with `@commercex/ui` storefront theme tokens and shared accessible primitives, plus `StorefrontHeader`, `StorefrontSection`, `StorefrontFooter`, and `StorefrontShell` retail layout components.
- **Phase 1, Step 1.3:** Centralized 29-route App Router architecture (`(store)`, `(checkout)`, `(auth)`, `(account)` with sub-navigation, `(content)`), responsive mobile navigation drawer, keyboard/click Categories disclosure, breadcrumb resolution, `StorefrontPlaceholderPage`, and automated route/navigation tests (`pnpm.cmd run routes:test`).
- **Phase 1, Step 1.4:** Full Storefront homepage experience built with reusable `components/homepage/` sections (`AnnouncementBar`, `HeroSection`, `CategoryGrid`, `FeaturedCollection`, `EditorialFeature`, `BrandValues`, `NewsletterSection`), original assets in `public/images/homepage/`, typed demo content in `src/data/homepage.ts`, and homepage tests (`pnpm.cmd run homepage:test`).
- **Phase 1, Step 1.5:** Illustrative catalogue and product discovery experience across `/shop`, `/categories/[slug]`, `/search`, and `/products/[slug]` (`12` minor-unit priced demo items, unified `ProductCard`, multi-facet filtering & sorting with URL param sync, interactive `ProductGallery` & `ProductVariantSelector`, `notFound()` handling on invalid slugs, and `pnpm.cmd run catalogue:test`).
- **Phase 1, Step 1.6:** Upgraded PDP (`/products/[slug]`) with `ProductDetailLayout`, `ProductLightbox` via `@commercex/ui` `Dialog`, `ProductGallery` Prev/Next & arrow-key focus controls, `ProductVariantSelector` unavailable-option rules, reset, and required-option validation, `SizeGuideDialog` for sized apparel, and semantic `ProductDetailsAccordion`. No live inventory, cart, or checkout exists yet.
- **Phase 1, Step 1.7:** Client-side Wishlist & Saved Products experience (`WishlistProvider`, `useWishlist`, pure helpers in `src/lib/wishlist.ts`, versioned `commercex:wishlist:v1` browser `localStorage`, non-nested `ProductCard` toggle button, PDP `ProductInformation` feedback, `/wishlist` management page with empty state & confirmation dialog, header/mobile nav count badge, and `pnpm.cmd run wishlist:test`). Not connected to customer accounts or server persistence.
- **Phase 1, Step 1.8:** Local Shopping Cart experience (`CartProvider`, `useCart`, pure cart domain & integer minor-unit helpers in `src/lib/cart.ts`, versioned `commercex:cart:v1` storage with catalogue price reconciliation, variant-aware PDP `Add to Cart`, `/cart` management page with quantity stepper, summary & disabled demo checkout, header/mobile total quantity badge, and `pnpm.cmd run cart:test`). Checkout, tax, shipping, and stock reservation remain inactive.
