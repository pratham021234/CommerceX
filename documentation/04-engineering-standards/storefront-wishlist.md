# Storefront Wishlist & Saved Products Architecture

**Status:** Phase 1, Step 1.7 Implemented  
**Applies To:** `apps/storefront`

> **Independent Platform Notice:** This wishlist implementation is a client-side local browser demonstration for CommerceX. It is **not** an authenticated customer wishlist service, does not use a database or backend API, and is not connected to Salesforce B2C Commerce (`sfcc`) customer lists or wishlists.

---

## 1. Architecture Overview

The Storefront wishlist connects product cards, product detail pages (PDPs), navigation chrome, and the dedicated `/wishlist` page through one shared React context backed by pure, deterministic TypeScript helpers.

### Module Layout

- `apps/storefront/src/lib/wishlist.ts` — Pure wishlist transformations, schema serialization/parsing, storage read/write wrappers, and catalogue resolution helpers.
- `apps/storefront/src/components/wishlist/WishlistProvider.tsx` — `WishlistProvider`, `WishlistContext`, and `useWishlist()` managing React state, mount-time hydration, and cross-tab `storage` synchronization.
- `apps/storefront/src/components/wishlist/WishlistToggleButton.tsx` — Reusable accessible toggle (`variant="icon"` for cards and `variant="button"` for PDPs), disabled safely if a product ID does not exist in `DEMO_PRODUCTS`.
- `apps/storefront/src/components/wishlist/WishlistPageClient.tsx` — Interactive `/wishlist` client surface with count status, local-storage disclosure, ordered `ProductCard` grid with explicit removal actions, empty state, and `Clear Wishlist` confirmation dialog.
- `apps/storefront/src/components/wishlist/WishlistIcon.tsx` & `Wishlist.module.css` — Token-aligned SVG heart icon and styling.

---

## 2. State & Pure Domain Rules

All collection updates are implemented as pure functions in `src/lib/wishlist.ts`:

- **Deduplication & Order:** `addWishlistProduct` and `sanitizeWishlistProductIds` preserve original insertion order and ignore duplicate entries.
- **Catalogue Authority:** Only IDs present in `DEMO_PRODUCTS` (checked via `getValidCatalogueProductIdSet` / `isValidWishlistProductId`) are accepted or retained. Stored data never duplicates product titles, prices, images, or category records.
- **Resolution:** `resolveWishlistProducts` maps saved product IDs back to authoritative `DemoProduct` records in insertion order and reports any unrecognized IDs (`invalidProductIds`) for cleanup.
- **Product-Level Scope:** Wishlist membership is strictly product-level (`productId`). Selected PDP color swatches or garment sizes are not stored or reserved.

---

## 3. Local Browser Persistence & Hydration Safety

- **Storage Key & Schema:** Payloads are stored under `commercex:wishlist:v1` as JSON `{ "version": 1, "productIds": string[] }`.
- **Zero SSR Storage Access:** Server rendering never reads `window.localStorage`. Initial render starts with `count = 0` and `isHydrated = false`, preventing React hydration mismatches.
- **Post-Mount Hydration:** On mount, `WishlistProvider` calls `readWishlistFromStorage(window.localStorage)`.
  - Malformed JSON, non-object payloads, non-array `productIds`, or mismatched `version` numbers safely fall back to an empty wishlist.
  - Stale or unknown product IDs are pruned immediately and rewritten back to `localStorage`.
  - When browser storage throws (`SecurityError`, quota errors, or blocked storage), `storageAvailable` becomes `false`, an informative `Alert` is surfaced, and updates remain in memory for the current view.
- **Cross-Tab Sync:** A `window` `'storage'` listener updates in-memory state when `commercex:wishlist:v1` changes in another tab.

---

## 4. UI & Accessibility Guarantees

- **Non-Nested Interactive Controls (`ProductCard`):** `ProductCard` uses an outer `<article>` container (`catalogueStyles.productCard`) so `<WishlistToggleButton variant="icon" />` sits as a sibling of `<Link>` inside `.productMediaWrap`. Interactive `<button>` elements are never nested inside `<a>` links, ensuring clicks on the wishlist button never trigger navigation and tabbing order remains predictable.
- **Accessible States:** Toggle buttons expose `aria-pressed={saved}` and descriptive `aria-label` strings (`Save <name> to wishlist` / `Remove <name> from wishlist`), and use `:focus-visible` outlines from `@commercex/ui` tokens without hover-only hiding.
- **PDP Feedback:** `ProductInformation` embeds `<WishlistToggleButton variant="button" showFeedback />`, displaying inline `@commercex/ui` `Alert` confirmation with a link to `/wishlist` and a clear notice that variant choices are not reserved.
- **Navigation Count Badge:** `StorefrontHeader` renders the saved count inside `.navCountPill` alongside `.srOnly` explanatory text (`<n> item(s) saved`) in both desktop utility navigation and the mobile navigation drawer only when `isHydrated && count > 0`.
- **Confirmation Dialog:** Clearing non-empty saved lists on `/wishlist` uses the shared accessible `@commercex/ui` `Dialog` (`Cancel` / `Clear All`), restoring focus cleanly on dismissal.

---

## 5. Verification Scope

`apps/storefront/tests/wishlist.test.tsx` (`pnpm.cmd run wishlist:test`) verifies:

- Pure insertion-order add/toggle/remove/clear transitions and invalid ID rejection.
- Versioned payload serialization/parsing, malformed JSON recovery, wrong schema version rejection, and stale ID pruning.
- Mock storage reads/writes and throwing-storage fallback (`storageAvailable === false`).
- Server-rendered markup (`renderToStaticMarkup`) for `ProductCard` non-nested HTML, unavailable-item disabled button state, PDP wishlist block, `/wishlist` empty state + disclosure, and `StorefrontHeader` hidden zero count.

Interactive DOM click/hydration behavior in a live browser engine is not yet covered by an automated browser E2E runner in Phase 1 (planned for `tests/e2e/` with Playwright in a later phase).
