# CommerceX Routing & Navigation Architecture

This document specifies the App Router architecture, centralized navigation models, breadcrumb resolution, active-route matching, responsive drawer/menu behavior, and future authentication boundaries for **Customer Storefront** (`apps/storefront`) and **Operations Console** (`apps/operations`).

> **Platform Positioning:** CommerceX uses Next.js 16 App Router and React 19 TypeScript foundations across both web applications. Neither application uses SFCC SFRA controllers, ISML templates, or Salesforce Business Manager—the Operations Console is an independently engineered workspace inspired by commerce administration workflows.

---

## 1. Architectural Decisions

| Concern                          | Decision                                                                                                                                                 | Rationale                                                                                                                                                             |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Routing Framework**            | Native Next.js App Router (`src/app/`)                                                                                                                   | Established in ADR-003; supports Server Components, Metadata API, error/loading/not-found boundaries, and route groups without extra routing libraries.               |
| **Single Source of Truth**       | `apps/storefront/src/navigation/routes.ts` and `apps/operations/src/navigation/routes.ts`                                                                | Eliminates duplicated titles, descriptions, breadcrumb labels, and navigation destinations across layouts, headers, sidebars, and pages.                              |
| **Route Groups**                 | `(store)`, `(checkout)`, `(auth)`, `(account)`, `(content)` in Storefront                                                                                | Separates composition width and future customer session boundaries cleanly without altering public URLs.                                                              |
| **Shared Navigation Primitives** | `PageTitleBar`, `Breadcrumbs`, and pure helpers (`isRouteActive`, `resolveBreadcrumbs`, `toggleExpandedGroup`, `shouldCloseOnEscape`) in `@commercex/ui` | Avoids duplicating URL normalization, dynamic breadcrumb resolution, and group toggle logic while keeping UI framework-agnostic (`packages/ui` never imports `next`). |
| **Auth Middleware Deferral**     | Boundary metadata (`authBoundary`, `futurePermission`) tracked in registries without active middleware                                                   | Authentication and RBAC do not exist at Step 1.3; zero unverified redirects or fake session cookies are introduced prematurely.                                       |

---

## 2. Layout Hierarchy

### Storefront (`apps/storefront/src/app/`)

```text
app/layout.tsx                      # Loads @commercex/ui tokens + storefront theme, StorefrontShell (Header + Footer)
├── page.tsx                        # / (Landing shell & route discovery)
├── not-found.tsx / error.tsx / loading.tsx
├── (store)/                        # Public retail discovery & basket placeholders
├── (checkout)/                     # Narrow checkout & confirmation composition
├── (auth)/                         # Narrow centered authentication entry routes
├── (account)/
│   └── account/
│       └── layout.tsx              # Adds StorefrontAccountNav secondary sidebar across all /account/* routes
└── (content)/                      # Editorial, support & policy reading routes
```

### Operations Console (`apps/operations/src/app/`)

```text
app/layout.tsx                      # Loads @commercex/ui tokens + operations theme, OperationsShell (Sidebar + Topbar)
├── page.tsx                        # / (Workspace root status)
├── overview/page.tsx               # /overview
├── catalogue/...                   # /catalogue/* routes
├── merchandising/...               # /merchandising/* routes
├── pricing/... & promotions/...    # Commercial management routes
├── inventory/...                   # Warehouse, stock, reservation & ledger routes
├── orders/... & customers/...      # Order & customer support routes
├── content/...                     # Page & editorial management routes
└── administration/...              # Operator RBAC & audit/system log routes
```

Both applications keep a shallow layout tree: Storefront only adds one focused nested layout under `(account)/account/layout.tsx` to host secondary account navigation across six related pages, and Operations keeps a single persistent workspace shell around all 34 routes.

---

## 3. Storefront Route Map (`apps/storefront`, 29 Routes)

| Category                 | Public URL                             | Dynamic Params | Auth Boundary            | Layout Width |
| :----------------------- | :------------------------------------- | :------------- | :----------------------- | :----------- |
| **Discovery & Shopping** | `/`                                    | —              | `public`                 | `wide`       |
| **Discovery & Shopping** | `/shop`                                | —              | `public`                 | `wide`       |
| **Discovery & Shopping** | `/categories/[slug]`                   | `slug`         | `public`                 | `wide`       |
| **Discovery & Shopping** | `/search`                              | —              | `public`                 | `wide`       |
| **Discovery & Shopping** | `/products/[slug]`                     | `slug`         | `public`                 | `wide`       |
| **Shopping Utilities**   | `/wishlist`                            | —              | `public`                 | `standard`   |
| **Shopping Utilities**   | `/cart`                                | —              | `public`                 | `wide`       |
| **Checkout**             | `/checkout`                            | —              | `public`                 | `narrow`     |
| **Checkout**             | `/checkout/confirmation/[orderNumber]` | `orderNumber`  | `public`                 | `narrow`     |
| **Authentication**       | `/login`                               | —              | `guest-only`             | `narrow`     |
| **Authentication**       | `/register`                            | —              | `guest-only`             | `narrow`     |
| **Authentication**       | `/forgot-password`                     | —              | `guest-only`             | `narrow`     |
| **Authentication**       | `/reset-password`                      | —              | `guest-only`             | `narrow`     |
| **Customer Account**     | `/account`                             | —              | `customer-authenticated` | `standard`   |
| **Customer Account**     | `/account/profile`                     | —              | `customer-authenticated` | `standard`   |
| **Customer Account**     | `/account/addresses`                   | —              | `customer-authenticated` | `standard`   |
| **Customer Account**     | `/account/orders`                      | —              | `customer-authenticated` | `standard`   |
| **Customer Account**     | `/account/orders/[orderNumber]`        | `orderNumber`  | `customer-authenticated` | `standard`   |
| **Customer Account**     | `/account/returns`                     | —              | `customer-authenticated` | `standard`   |
| **Engagement**           | `/contact`                             | —              | `public`                 | `narrow`     |
| **Engagement**           | `/faq`                                 | —              | `public`                 | `narrow`     |
| **Engagement**           | `/about`                               | —              | `public`                 | `narrow`     |
| **Engagement**           | `/reviews`                             | —              | `public`                 | `standard`   |
| **Content & Policies**   | `/pages/[slug]`                        | `slug`         | `public`                 | `narrow`     |
| **Content & Policies**   | `/editorial`                           | —              | `public`                 | `standard`   |
| **Content & Policies**   | `/privacy-policy`                      | —              | `public`                 | `narrow`     |
| **Content & Policies**   | `/terms-and-conditions`                | —              | `public`                 | `narrow`     |
| **Content & Policies**   | `/shipping-policy`                     | —              | `public`                 | `narrow`     |
| **Content & Policies**   | `/returns-policy`                      | —              | `public`                 | `narrow`     |

Supporting boundary files: `not-found.tsx`, `error.tsx`, and `loading.tsx` at `apps/storefront/src/app/`.

---

## 4. Operations Console Route Map (`apps/operations`, 34 Routes)

| Sidebar Group              | Route Path                        | Dynamic Params | Future RBAC Scope               |
| :------------------------- | :-------------------------------- | :------------- | :------------------------------ |
| **Workspace**              | `/`                               | —              | `operations:workspace:read`     |
| **Workspace**              | `/overview`                       | —              | `operations:overview:read`      |
| **Catalogue**              | `/catalogue`                      | —              | `catalogue:read`                |
| **Catalogue**              | `/catalogue/products`             | —              | `catalogue:products:read`       |
| **Catalogue**              | `/catalogue/products/[productId]` | `productId`    | `catalogue:products:write`      |
| **Catalogue**              | `/catalogue/categories`           | —              | `catalogue:categories:read`     |
| **Catalogue**              | `/catalogue/variants`             | —              | `catalogue:variants:read`       |
| **Catalogue**              | `/catalogue/attributes`           | —              | `catalogue:attributes:read`     |
| **Catalogue**              | `/catalogue/images`               | —              | `catalogue:media:read`          |
| **Search & Merchandising** | `/merchandising`                  | —              | `merchandising:read`            |
| **Search & Merchandising** | `/merchandising/search`           | —              | `merchandising:search:write`    |
| **Search & Merchandising** | `/merchandising/synonyms`         | —              | `merchandising:synonyms:write`  |
| **Search & Merchandising** | `/merchandising/redirects`        | —              | `merchandising:redirects:write` |
| **Commercial Management**  | `/pricing`                        | —              | `pricing:read`                  |
| **Commercial Management**  | `/pricing/price-books`            | —              | `pricing:price-books:write`     |
| **Commercial Management**  | `/promotions`                     | —              | `promotions:read`               |
| **Commercial Management**  | `/promotions/coupons`             | —              | `promotions:coupons:write`      |
| **Inventory**              | `/inventory`                      | —              | `inventory:read`                |
| **Inventory**              | `/inventory/locations`            | —              | `inventory:locations:write`     |
| **Inventory**              | `/inventory/stock`                | —              | `inventory:stock:read`          |
| **Inventory**              | `/inventory/reservations`         | —              | `inventory:reservations:read`   |
| **Inventory**              | `/inventory/movements`            | —              | `inventory:movements:read`      |
| **Orders & Customers**     | `/orders`                         | —              | `orders:read`                   |
| **Orders & Customers**     | `/orders/[orderId]`               | `orderId`      | `orders:write`                  |
| **Orders & Customers**     | `/customers`                      | —              | `customers:read`                |
| **Orders & Customers**     | `/customers/[customerId]`         | `customerId`   | `customers:read`                |
| **Content**                | `/content`                        | —              | `content:read`                  |
| **Content**                | `/content/pages`                  | —              | `content:pages:write`           |
| **Content**                | `/content/editorial`              | —              | `content:editorial:write`       |
| **Administration**         | `/administration/users`           | —              | `admin:users:write`             |
| **Administration**         | `/administration/roles`           | —              | `admin:roles:write`             |
| **Administration**         | `/administration/permissions`     | —              | `admin:permissions:read`        |
| **Administration**         | `/administration/audit-logs`      | —              | `admin:audit-logs:read`         |
| **Administration**         | `/administration/system-logs`     | —              | `admin:system-logs:read`        |

Supporting boundary files: `not-found.tsx`, `error.tsx`, and `loading.tsx` at `apps/operations/src/app/`.

---

## 5. Active-Route Matching & Navigation Configuration

Active matching uses `isRouteActive(currentPathname, targetHref, matchMode)` from `@commercex/ui`:

- **`exact` mode:** Matches normalized pathnames identically after stripping query strings, hash fragments, and trailing slashes (for example, `/account` stays highlighted only on `/account`, not `/account/profile`).
- **`prefix` mode:** Matches both the target route and descendant routes (for example, `/catalogue/products/prod-42` activates `Products` at `/catalogue/products` and `/account/orders/ord-99` activates `Orders` at `/account/orders`).
- **Accessibility:** Active navigation links receive `aria-current="page"`. No placeholder link renders fake cart or wishlist counters.

---

## 6. Breadcrumb & Dynamic Route Strategy

Next.js 16 dynamic routes receive `params` asynchronously (`params: Promise<{ ... }>`). Breadcrumbs are resolved centrally by `resolveBreadcrumbs(pathname, rules, options)`:

1. **No Raw ID Exposure:** When no entity data is loaded yet, dynamic segments resolve to their pattern rule's human-readable label (for example, `Product Details`, `Order Details`, `Category`, `Customer Details`) instead of rendering raw UUIDs, SKUs, or slugs.
2. **Explicit Entity Labels in Future Phases:** Once `apps/api` feeds real catalogue or order data, pages pass `dynamicLabels={{ [pathname]: entityDisplayName }}` to `StorefrontPlaceholderPage` / `OperationsPlaceholderPage` (or directly to `resolveBreadcrumbs`) so breadcrumbs display real fetched names rather than raw database keys.
3. **Non-Routable Structural Parents:** Intermediate URL segments without standalone `page.tsx` views (`/categories`, `/products`, `/pages`, `/checkout/confirmation`, `/administration`) declare `routable: false`, rendering descriptive text rather than broken links.

---

## 7. Responsive & Keyboard Navigation Behavior

- **Storefront Header (`StorefrontHeader.tsx`):**
  - Desktop displays primary navigation (`Shop`, `Editorial`, `About`, `Contact`), a click/keyboard-activated `Categories` disclosure button (`aria-expanded`, `aria-controls="storefront-categories-panel"`, zero hover-only menus), and utility links (`Search`, `Account`, `Wishlist`, `Cart`).
  - Below `900px`, navigation collapses behind a labeled toggle button (`aria-expanded`, `aria-controls="storefront-mobile-nav"`). Pressing `Escape` closes the open menu or categories panel and restores focus to its trigger button.
- **Operations Sidebar (`OperationsWorkspaceFrame.tsx`):**
  - Sidebar navigation organizes links into 8 expandable/collapsible sections (`<button aria-expanded aria-controls>`), automatically expanding the active route's section on navigation while allowing manual collapse via `toggleExpandedGroup`.
  - Below `768px`, the sidebar switches to a slide-in drawer toggled from the topbar button (`aria-expanded`, `aria-controls="ops-sidebar-nav"`), dismissible via backdrop click, close button, or `Escape` key with focus restoration.

---

## 8. Future Authentication Boundary Strategy

Each route registry declares planned protection expectations without active session enforcement:

- **Storefront:** Routes distinguish `public`, `guest-only` (`/login`, `/register`, `/forgot-password`, `/reset-password`), and `customer-authenticated` (`/account/**`). Later authentication phases will enforce server-side session checks (`apps/api` HTTP-only cookies) before rendering account data.
- **Operations Console:** Every Operations route annotates its `futurePermission` capability key (such as `catalogue:products:write` or `admin:audit-logs:read`). Server-enforced RBAC in `apps/api` remains authoritative regardless of sidebar visibility.

---

## 9. Page Composition Foundations

- **Storefront (`StorefrontPlaceholderPage`):** Composes width-scoped containers (`narrow` for auth/checkout/legal, `standard` for wishlist/account/reviews, `wide` for shopping/catalogue), `PageTitleBar` with Next.js `<Link>` breadcrumbs, and consistent `EmptyState` boundaries.
- **Operations (`OperationsPlaceholderPage`):** Composes `OperationsPageHeader` (wrapping compact `PageTitleBar` + breadcrumbs), `OperationsToolbar` (filter/action bar boundary), and `OperationsDataWorkspace` (main workspace plus optional `secondaryPanel` for detail pages).

---

## 10. Automated Testing Strategy

Route and navigation verification runs under Node's test runner without heavyweight browser-test dependencies:

- **`pnpm.cmd run ui:test` (`packages/ui/tests/ui-components.test.tsx`):** Tests `PageTitleBar` rendering, `isRouteActive`, `resolveBreadcrumbs` (dynamic pattern fallback, explicit `dynamicLabels` override, non-routable ancestors), `toggleExpandedGroup`, `includeExpandedGroup`, and `shouldCloseOnEscape`.
- **`pnpm.cmd run routes:test` (`apps/storefront/tests/routing-navigation.test.ts` & `apps/operations/tests/routing-navigation.test.ts`):** Walks `src/app/**/page.tsx` on disk to assert 1:1 coverage with `STOREFRONT_ROUTES` (29) and `OPERATIONS_ROUTES` (34), verifies zero conflicting URLs across route groups, confirms every navigation link resolves to a real route, verifies zero unintentional duplicate links, checks nested active-route highlighting, and asserts zero raw-ID leakage in breadcrumbs.

Because tests run with `react-dom/server` and Node assertions rather than a real browser engine, visual focus rings, viewport drawer animations, and end-to-end keyboard focus traversal are verified structurally and inspected in CSS/HTML rather than claimed as Playwright browser test results.
