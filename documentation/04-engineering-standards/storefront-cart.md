# Storefront Shopping Cart & Cart Management Architecture

**Status:** Phase 1, Step 1.8 Implemented  
**Applies To:** `apps/storefront`

> **Independent Platform Notice:** This shopping cart is a local browser demonstration for CommerceX. It is **not** a production transactional commerce cart, does not reserve inventory, does not process payments, and has no connection to Salesforce B2C Commerce (`sfcc`) basket APIs (`dw.order.Basket`, SCAPI, or OCAPI).

---

## 1. Architecture & Component Boundaries

- `apps/storefront/src/lib/cart.ts` — Pure cart types, deterministic line ID generation, variant/quantity validation, integer minor-unit math, persistence parsing/reconciliation, and storage wrappers.
- `apps/storefront/src/components/cart/CartProvider.tsx` — `CartContext`, `CartProvider`, and `useCart()` mounted inside `StorefrontShell` alongside `WishlistProvider`.
- `apps/storefront/src/components/cart/CartItem.tsx` — Semantic cart line card (`<li>`) showing product media/link, variant color/size metadata, sample unit price, keyboard-accessible `-` / numeric `<input>` / `+` quantity controls, line total, and explicit `Remove item` button.
- `apps/storefront/src/components/cart/CartSummary.tsx` — Illustrative summary card showing cart line count, total item quantity, sample subtotal, tax/shipping/discount exclusion disclosure, and disabled `Checkout Unavailable (Demo Only)` button.
- `apps/storefront/src/components/cart/CartPageClient.tsx` — Interactive `/cart` client view with count summary, local-storage notice, empty state linking to `/shop`, and `Clear Cart` `@commercex/ui` `Dialog` confirmation.
- `apps/storefront/src/components/catalogue/ProductVariantSelector.tsx` — PDP quantity stepper (`1..10`) and `Add to Cart` action wired to `useCart()` with variant enforcement and re-entry/double-click guarding.

---

## 2. Cart-Line Identity & Variant Behavior

- **Deterministic Line IDs:** `buildCartLineId(productId, selectedColorId, selectedSize)` computes `${encodeURIComponent(productId)}::color=${encodeURIComponent(color)}::size=${encodeURIComponent(size)}`.
- **Variant Merging & Separation:**
  - Same `productId`, `selectedColorId`, and `selectedSize` merges quantities on a single line (capped at `CART_MAX_QUANTITY_PER_LINE = 10`).
  - Different sizes or different colors for the same product create distinct cart lines.
  - Products without variants (`colors: []`, `sizes: []`) remain addable cleanly.
- **Catalogue Validation:** `validateCartVariantSelection` requires every non-empty product axis (`colors`, `sizes`) to have a valid selection and rejects options present in `unavailableColorIds` or `unavailableSizes`.
- **ProductCard Restraint:** `ProductCard` omits ambiguous quick-add controls on variant-dependent products so customers configure options explicitly on PDPs.

---

## 3. Quantity Validation & Integer Minor-Unit Pricing

- **Quantity Rules:** Quantities must be safe integers between `CART_MIN_QUANTITY = 1` and `CART_MAX_QUANTITY_PER_LINE = 10`. Decreasing quantity stops at `1`; line deletion requires clicking `Remove item` or confirming `Clear Cart`. Negative numbers, zero, floats, and `NaN` are rejected.
- **Integer Minor-Unit Arithmetic:** `calculateLineTotalMinorUnits` multiplies integer `sampleUnitPriceMinorUnits * quantity` and asserts `Number.isSafeInteger`. `calculateCartTotals` sums `totalQuantity` and `subtotalMinorUnits` from validated lines without floating-point arithmetic.
- **Currency Formatting:** `formatCartCurrency` guards non-negative safe integers before formatting via centralized `formatMinorUnitsUsd`.
- **Excluded Calculations:** Shipping, tax, promo discounts, and compare-at-price discount math are intentionally excluded in Phase 1.

---

## 4. Persistence Schema, Price Reconciliation & Hydration

- **Versioned Storage Key:** Persists minimal line records (`lineId`, `productId`, optional `selectedColorId`/`selectedSize`, `quantity`, `sampleUnitPriceMinorUnits`) under `commercex:cart:v1` (`CART_SCHEMA_VERSION = 1`).
- **Catalogue Authority & Price Reconciliation:** Calculated subtotals are never persisted as authoritative truth. On `parsePersistedCart`, every line's `sampleUnitPriceMinorUnits` is validated as a non-negative safe integer and then overwritten with the current `product.samplePriceMinorUnits` from `DEMO_PRODUCTS`. Tampered or stale local prices are reconciled immediately and written back to storage.
- **SSR & Hydration Safety:** SSR renders `lineCount = 0`, `totalQuantity = 0`, and never reads `window.localStorage`. `CartProvider` hydrates strictly inside `useEffect` post-mount, gracefully degrades when browser storage throws (`storageAvailable = false`), and syncs updates across tabs via `window` `'storage'` events.
- **Wishlist Independence:** `commercex:cart:v1` and `commercex:wishlist:v1` use separate keys, providers, and UI state; adding/removing items in one never alters the other.

---

## 5. Accessibility & Testing Strategy

- **Accessibility:**
  - Explicit `aria-label` attributes on decrease/increase buttons, quantity `<input>`, and remove buttons, plus `aria-live="polite"` item count summaries and `@commercex/ui` `Alert` / `Dialog` focus management.
  - Header and mobile drawer display total item quantity inside `.navCountPill` with `.srOnly` context (`<n> item(s) in cart`) only after hydration when `totalQuantity > 0`.
- **Verification Scope (`apps/storefront/tests/cart.test.tsx`):**
  - Pure unit tests cover deterministic line IDs, variant merging/splitting, variantless products, unavailable/missing variant rejection, quantity min/max and non-integer guards, integer minor-unit calculations, currency formatting, malformed JSON/version rejection, tampered-price reconciliation, throwing storage mocks, and wishlist key independence.
  - SSR markup tests (`renderToStaticMarkup`) verify PDP add-to-cart controls, `/cart` empty state, resolved `CartItem` / `CartSummary` markup, disabled demo-only checkout, and hidden pre-hydration header badge.
  - Interactive browser click/DOM state changes and cross-tab events are not automated under a headless browser runner in Phase 1 (planned for Playwright in `tests/e2e/`).

---

## 6. Known Limitations (Non-Transactional Demo)

No backend `/api/v1` cart persistence, PostgreSQL storage, Redis reservation locking, real stock lookup, tax/shipping engine, coupon evaluation, or authenticated checkout exists in Phase 1.
