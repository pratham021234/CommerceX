# CommerceX Domain Architecture

> **Positioning Notice:** All domain modules in CommerceX are independent TypeScript engineering models. They do not wrap or execute Salesforce B2C Commerce (`dw.*`) Script APIs or cartridges.

---

## 1. Domain Overview & Relationship Diagram

CommerceX partitions its business capabilities into **20 cohesive domain modules**. Each module owns a bounded slice of business logic, invariants, and persistence tables.

```mermaid
flowchart TB
    subgraph Access["Identity, Access & Governance"]
        ID["1. Identity & Auth"]
        AUTHZ["2. Authorization (RBAC)"]
        AUDIT["20. Audit & Operations"]
    end

    subgraph CustomerSide["Customer & Experience"]
        CUST["3. Customer"]
        CONTENT["17. Content"]
        REV["18. Reviews"]
        NOTIF["19. Notifications"]
    end

    subgraph CatalogPricing["Merchandising, Discovery & Pricing"]
        CAT["4. Catalogue"]
        MERCH["5. Category & Merchandising"]
        SRCH["6. Search"]
        PRICE["7. Pricing"]
        PROMO["8. Promotions"]
    end

    subgraph Transaction["Inventory, Cart, Checkout & Fulfillment"]
        INV["9. Inventory"]
        CART["10. Cart"]
        CHK["11. Checkout"]
        PAY["12. Payment"]
        SHIP["13. Shipping"]
        TAX["14. Tax"]
        ORD["15. Orders"]
        RET["16. Returns"]
    end

    CUST --> ID
    AUTHZ --> ID
    MERCH --> CAT
    SRCH --> CAT
    SRCH --> MERCH
    SRCH --> PRICE
    CART --> CAT
    CART --> PRICE
    CART --> PROMO
    CART --> INV
    CHK --> CART
    CHK --> PRICE
    CHK --> PROMO
    CHK --> INV
    CHK --> SHIP
    CHK --> TAX
    CHK --> PAY
    CHK --> ORD
    RET --> ORD
    RET --> PAY
    RET --> INV
    REV --> CUST
    REV --> CAT
    NOTIF --> ORD
    NOTIF --> CUST
    AUDIT --> AUTHZ
```

---

## 2. Internal Module Architecture & Design Patterns

Each complex module follows a layered internal structure while keeping simple CRUD modules concise (no ceremonial boilerplate for trivial domains):

```text
<module>/
├── domain/          # Entities, value objects, domain policies, domain errors, domain events
├── application/     # Use cases, application services, port interfaces (Repository/Gateway)
├── infrastructure/  # Prisma repositories, Redis adapters, simulated provider adapters
└── presentation/    # Fastify routes, controllers, Zod request/response schemas
```

### Applied Design Patterns (CommerceX-Specific Justification)

| Pattern                      | CommerceX Example                                                                                                                       | Why It Is Justified                                                                                                |
| :--------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| **Dependency Inversion**     | `CheckoutUseCase` depends on `PaymentProviderPort` and `InventoryRepository`, not Stripe mocks or PrismaClient.                         | Keeps core checkout logic testable in memory and independent of DB/provider implementations.                       |
| **Repository Pattern**       | `OrderRepository`, `PriceBookRepository`, `InventoryRepository`                                                                         | Encapsulates Prisma queries and `SELECT ... FOR UPDATE` SQL behind domain aggregate persistence contracts.         |
| **Strategy Pattern**         | `PromotionDiscountStrategy` (`PercentageOff`, `FixedAmountOff`, `FreeShipping`, `BuyXGetY`)                                             | Adds new promotion mechanics without modifying the core cart/checkout evaluator loop.                              |
| **Adapter Pattern**          | `MockPaymentAdapter` implementing `PaymentProviderPort`; `PostgresSearchAdapter` implementing `SearchPort`                              | Translates external/simulated provider payloads and failure modes into consistent domain results.                  |
| **Factory Pattern**          | `OrderFactory.createFromCheckoutSnapshot(cart, pricingResult, taxResult, shippingResult)`                                               | Guarantees an `Order` aggregate is constructed atomically with immutable price/tax/promotion snapshots.            |
| **Domain Events / Observer** | `OrderPlacedEvent` triggering outbox email notification and search stock projection refresh                                             | Decouples primary transactional checkout from asynchronous side effects.                                           |
| **State Machine**            | `OrderStateMachine` (`PENDING_PAYMENT -> CONFIRMED -> PROCESSING -> SHIPPED -> DELIVERED`), `PaymentStateMachine`, `ReturnStateMachine` | Rejects illegal transitions (e.g., shipping a cancelled order) deterministically via an explicit transition table. |
| **Specification Pattern**    | `PromotionEligibilitySpecification` (minimum subtotal, customer group, active date window, category inclusion)                          | Composes complex boolean eligibility rules cleanly with explainable failure reasons (`PromotionRejectionReason`).  |
| **Dependency Injection**     | Fastify composition root wiring repositories, ports, and use cases per module                                                           | Eliminates global singletons and allows deterministic substitution of mocks in Vitest integration tests.           |

---

## 3. Domain Module Boundaries (Modules 1–20)

### 1. Identity and Authentication

- **Primary Responsibility:** Verify actor identity (customers and operations staff), manage credentials, sessions, and password resets.
- **Concepts & Entities:** `AccountCredential`, `Session`, `PasswordResetToken`, `LoginAttempt`.
- **Example Use Cases:** Register customer, log in, log out, refresh/rotate session, request/complete password reset.
- **Owns:** Password hashes, session records, token hashes, lockout counters.
- **Must Not Own:** Customer shipping addresses, RBAC role definitions, order history.
- **Interacts With:** Customer, Authorization, Notifications, Audit.
- **Invariants:** Passwords always stored as salted adaptive hashes (Argon2id); raw reset tokens never persisted; separate customer vs. operator authentication contexts.

### 2. Authorization

- **Primary Responsibility:** Enforce Role-Based Access Control (RBAC) and permission policies across Operations Console and protected resources.
- **Concepts & Entities:** `Role`, `Permission`, `RoleAssignment`, `AccessPolicy`.
- **Example Use Cases:** Assign role to operator, check permission on endpoint, revoke operator access.
- **Owns:** Role definitions, permission mappings, operator-to-role bindings.
- **Must Not Own:** Authentication credentials, business entity state.
- **Interacts With:** Identity, Audit.
- **Invariants:** Default-deny for operations endpoints; customer accounts cannot hold operations roles; privilege changes require `Administrator` role and emit audit logs.

### 3. Customer

- **Primary Responsibility:** Manage customer profiles, saved addresses, preferences, and wishlist items.
- **Concepts & Entities:** `CustomerProfile`, `Address`, `WishlistItem`, `CustomerSegment`.
- **Example Use Cases:** Update profile, add/delete shipping address, add/remove wishlist SKU.
- **Owns:** Customer contact details, address book, wishlist associations, segment tags.
- **Must Not Own:** Password hashes, payment card numbers, order totals.
- **Interacts With:** Identity, Catalogue (SKU validation for wishlist), Pricing (customer segment eligibility).
- **Invariants:** Customer can only read/modify their own profile, addresses, and wishlist unless accessed by authorized support staff.

### 4. Catalogue

- **Primary Responsibility:** Manage canonical product master data, variants (SKUs), attributes, and product lifecycle status.
- **Concepts & Entities:** `MasterProduct`, `ProductVariant` (SKU), `ProductAttribute`, `MediaAsset`.
- **Example Use Cases:** Create master product, add variant SKU, discontinue SKU, update product metadata.
- **Owns:** Product definitions, SKU codes, variant options, lifecycle state (`DRAFT`, `ACTIVE`, `DISCONTINUED`).
- **Must Not Own:** Stock quantities, monetary prices, category merchandising sort order.
- **Interacts With:** Category & Merchandising, Search, Audit.
- **Invariants:** SKU codes are globally unique; discontinued SKUs cannot be added to carts or purchased; master products cannot be directly purchased without selecting a variant SKU (unless single-SKU simple product).

### 5. Category and Merchandising

- **Primary Responsibility:** Organize products into storefront navigation trees, collections, and merchandising placements.
- **Concepts & Entities:** `Category`, `CategoryAssignment`, `FeaturedCollection`.
- **Example Use Cases:** Build category hierarchy, assign product to categories, reorder merchandising positions.
- **Owns:** Category tree (`parentId`, `slug`, `displayOrder`), product-to-category links.
- **Must Not Own:** SKU technical attributes, prices, inventory levels.
- **Interacts With:** Catalogue, Search, Audit.
- **Invariants:** Category hierarchy must remain acyclic (no circular parent-child loops); slugs must be unique per parent/locale.

### 6. Search

- **Primary Responsibility:** Index and query searchable product projections for keyword search, filtering, and sorting.
- **Concepts & Entities:** `SearchDocument`, `SearchQuery`, `FacetResult`.
- **Example Use Cases:** Search products by keyword, filter by category/price/attributes, reindex product after catalog/price update.
- **Owns:** Search index projections / PostgreSQL `tsvector` materialized columns and `SearchPort` queries.
- **Must Not Own:** Authoritative product, price, or stock truth.
- **Interacts With:** Catalogue, Category & Merchandising, Pricing, Inventory (for availability facet projection).
- **Invariants:** Never return `DRAFT` or `DISCONTINUED` products on storefront search; search degradation must fail gracefully or fall back without breaking checkout.

### 7. Pricing

- **Primary Responsibility:** Resolve authoritative unit prices using price books, effective date windows, currencies, and customer eligibility.
- **Concepts & Entities:** `PriceBook`, `PriceEntry`, `Money`, `Currency`.
- **Example Use Cases:** Create price book, set SKU price with effective dates, resolve active price for cart/PDP.
- **Owns:** Price books, tiered/scheduled price entries, currency minor-unit rules.
- **Must Not Own:** Promotional discounts, tax rates, shipping fees.
- **Interacts With:** Catalogue, Customer (segment), Audit.
- **Invariants:** All monetary amounts represented in integer minor units (e.g., cents); authoritative prices always resolved server-side; active price resolution deterministic for a given `(sku, currency, customerSegment, timestamp)`.

### 8. Promotions

- **Primary Responsibility:** Evaluate promotional campaigns, coupon codes, priority, stackability, exclusions, and usage limits.
- **Concepts & Entities:** `Promotion`, `CouponCode`, `CouponRedemption`, `DiscountApplication`.
- **Example Use Cases:** Validate coupon code, evaluate basket promotions, reserve/consume coupon redemption at checkout, explain rejection reason.
- **Owns:** Promotion rules, coupon definitions, redemption counters, exclusion matrices.
- **Must Not Own:** Base SKU list prices, cart persistence, payment transactions.
- **Interacts With:** Cart, Checkout, Catalogue/Category (qualifying targets), Audit.
- **Invariants:** Usage limits enforced atomically at checkout; non-stackable promotions cannot combine; total discount on a line or order never makes payable amount negative.

### 9. Inventory

- **Primary Responsibility:** Track physical on-hand stock, safety stock, atomic reservations, expiry releases, and stock movement ledger.
- **Concepts & Entities:** `InventoryRecord`, `InventoryReservation`, `InventoryLedgerEntry`.
- **Example Use Cases:** Adjust stock count, compute `AvailableToSell`, reserve stock atomically during checkout, release expired reservations.
- **Owns:** `onHand`, `reserved`, `safetyStock`, active reservation TTL records, immutable ledger history.
- **Must Not Own:** Product descriptions, order payment status.
- **Interacts With:** Catalogue, Checkout, Orders, Returns, Audit.
- **Invariants:** `AvailableToSell = OnHand - Reserved - SafetyStock`; `OnHand >= 0` and `Reserved >= 0`; concurrent checkout reservations serialized at database row level to prevent overselling.

### 10. Cart

- **Primary Responsibility:** Manage guest and authenticated shopping baskets, line items, applied coupons, and guest-to-customer merges.
- **Concepts & Entities:** `Cart`, `CartLineItem`, `AppliedCoupon`.
- **Example Use Cases:** Create guest cart, add/update/remove item, apply/remove coupon, merge guest cart upon login, revalidate cart.
- **Owns:** Cart header, line items, quantities, selected shipping method reference, applied coupon codes.
- **Must Not Own:** Authoritative price book tables, stock ledger, finalized order records.
- **Interacts With:** Catalogue, Pricing, Promotions, Inventory, Shipping, Tax.
- **Invariants:** Line item quantities must be positive integers within configurable bounds; every cart read/mutation revalidates SKU active status and recalculates prices/discounts server-side.

### 11. Checkout

- **Primary Responsibility:** Orchestrate multi-step checkout validation, idempotent submission, inventory reservation, tax/shipping calculation, payment execution, and order creation.
- **Concepts & Entities:** `CheckoutSession`, `IdempotencyRecord`, `CheckoutSnapshot`.
- **Example Use Cases:** Validate checkout readiness, submit checkout with `Idempotency-Key`, recover/reconcile uncertain payment outcome.
- **Owns:** Checkout orchestration state, idempotency locks/responses.
- **Must Not Own:** Long-term order fulfillment lifecycle, raw card data, inventory ledger tables.
- **Interacts With:** Cart, Pricing, Promotions, Inventory, Shipping, Tax, Payment, Orders.
- **Invariants:** Never trust client-submitted totals; idempotent replay returns original outcome without double-reserving stock or double-charging; payment timeout transitions to uncertain/pending reconciliation rather than auto-failing.

### 12. Payment

- **Primary Responsibility:** Abstract payment authorization, capture, status lookup, and refunds behind `PaymentProviderPort`.
- **Concepts & Entities:** `PaymentTransaction`, `PaymentAttempt`, `RefundTransaction`.
- **Example Use Cases:** Authorize/capture simulated payment, query provider transaction status during reconciliation, issue simulated refund.
- **Owns:** Payment transaction state machine, provider reference IDs, sanitized masked metadata (e.g., mock last-4, failure code).
- **Must Not Own:** Raw PAN/CVV card data (strictly prohibited), order fulfillment statuses.
- **Interacts With:** Checkout, Orders, Returns, Audit.
- **Invariants:** No real money movement; zero storage of raw card numbers or CVV; every attempt linked to an idempotency reference.

### 13. Shipping

- **Primary Responsibility:** Provide shipping method definitions, address serviceability checks, and rate estimation via `ShippingProviderPort`.
- **Concepts & Entities:** `ShippingMethod`, `ShippingQuote`, `Shipment`.
- **Example Use Cases:** List available shipping methods for destination/cart weight, calculate shipping fee, record simulated shipment tracking.
- **Owns:** Shipping method catalog, simulated rate rules, shipment tracking metadata.
- **Must Not Own:** Cart line items, tax rates, payment records.
- **Interacts With:** Cart, Checkout, Orders.
- **Invariants:** Shipping provider unavailability blocks checkout submission cleanly with an explicit recoverable error rather than silently assuming free shipping.

### 14. Tax

- **Primary Responsibility:** Compute estimated line-item and shipping taxes via `TaxProviderPort`.
- **Concepts & Entities:** `TaxQuote`, `TaxLineBreakdown`, `TaxJurisdictionRule`.
- **Example Use Cases:** Calculate simulated tax breakdown for checkout destination and line items.
- **Owns:** Simulated tax rules/brackets and quote mapping.
- **Must Not Own:** Authoritative product prices, payment capture.
- **Interacts With:** Cart, Checkout, Orders.
- **Invariants:** Calculated amounts rounded deterministically in integer minor units; explicitly documented as simulated demo tax calculation (not certified tax compliance).

### 15. Orders

- **Primary Responsibility:** Persist immutable placed orders with frozen price/promotion/tax/shipping snapshots and govern order lifecycle transitions.
- **Concepts & Entities:** `Order`, `OrderLineItem`, `OrderPriceSnapshot`, `OrderStateTransition`.
- **Example Use Cases:** Create order from checkout snapshot, list customer orders, advance fulfillment status, cancel order (releasing inventory).
- **Owns:** Immutable order records, snapshots, order status state machine, order history timeline.
- **Must Not Own:** Live catalog prices (changes to price books must never retroactively mutate placed orders).
- **Interacts With:** Checkout, Inventory, Payment, Shipping, Returns, Notifications, Audit.
- **Invariants:** Valid state transitions enforced strictly; customer order queries must verify `order.customerId === authenticatedCustomerId`.

### 16. Returns

- **Primary Responsibility:** Manage return merchandise authorizations (RMA), item return eligibility, restocking decisions, and refund triggers.
- **Concepts & Entities:** `ReturnRequest`, `ReturnLineItem`, `RefundDecision`.
- **Example Use Cases:** Customer requests return on delivered order, operator approves/rejects return, trigger simulated partial/full refund and optional inventory restock.
- **Owns:** Return request records, return state machine, return reasons.
- **Must Not Own:** Original order snapshots, payment gateway credentials.
- **Interacts With:** Orders, Payment, Inventory, Notifications, Audit.
- **Invariants:** Cumulative returned/refunded quantity and monetary amount across returns for an order cannot exceed original purchased quantity/paid amount.

### 17. Content

- **Primary Responsibility:** Manage editable storefront content slots, banners, and static informational pages.
- **Concepts & Entities:** `ContentSlot`, `ContentBlock`, `PageContent`.
- **Example Use Cases:** Publish homepage banner, edit promotional landing copy, fetch active content slots.
- **Owns:** Sanitized content blocks, publication status, schedule windows.
- **Must Not Own:** Product catalog data, pricing rules.
- **Interacts With:** Audit (for admin edits).
- **Invariants:** Stored/rendered rich text sanitized against XSS; draft content never exposed to storefront APIs.

### 18. Reviews

- **Primary Responsibility:** Collect, moderate, and display customer product reviews and ratings.
- **Concepts & Entities:** `ProductReview`, `ReviewModerationStatus`.
- **Example Use Cases:** Submit review for purchased product, moderate review in Operations Console, aggregate average rating.
- **Owns:** Review text, star rating (`1..5`), moderation status (`PENDING`, `APPROVED`, `REJECTED`).
- **Must Not Own:** Product catalog master data, order records.
- **Interacts With:** Customer, Catalogue, Orders (optional verified-purchase check), Audit.
- **Invariants:** Rating bounded `1..5`; one review per customer per product (or per order line); unapproved reviews hidden from public storefront.

### 19. Notifications

- **Primary Responsibility:** Manage transactional email outbox persistence and asynchronous delivery via `EmailProviderPort`.
- **Concepts & Entities:** `EmailOutboxMessage`, `NotificationTemplate`.
- **Example Use Cases:** Enqueue order confirmation email, send password reset email, retry failed simulated email delivery.
- **Owns:** Transactional outbox table, delivery status, retry metadata.
- **Must Not Own:** Order state, customer authentication tokens in plaintext logs.
- **Interacts With:** Identity, Orders, Returns, BullMQ worker.
- **Invariants:** Outbox entries written inside the triggering business transaction where applicable; email delivery failures never roll back a completed order.

### 20. Audit and Operations

- **Primary Responsibility:** Capture immutable audit trails for security-relevant and administrative mutations, plus system operational diagnostics.
- **Concepts & Entities:** `AuditLogEntry`, `ActorContext`, `ResourceDiff`.
- **Example Use Cases:** Record price override audit event, record RBAC role change, query filtered audit log in Operations Console.
- **Owns:** Append-only `audit_logs` table.
- **Must Not Own:** Business domain state of audited entities.
- **Interacts With:** Authorization and all Operations-managed modules.
- **Invariants:** Audit entries are append-only (no update/delete endpoints); every entry records `actorId`, `actorRole`, `action`, `resourceType`, `resourceId`, `requestId`, `timestamp`, and redacted before/after metadata.

---

## 4. Order Lifecycle & State Transitions

Orders are governed by an explicit `OrderStateMachine` in `packages/domain`. Illegal transitions fail deterministically with `InvalidOrderTransitionError`, and payment timeouts transition to `PAYMENT_PENDING_RECONCILIATION` rather than auto-failing.

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: Checkout TX creates order + reserves stock
    PENDING_PAYMENT --> CONFIRMED: Payment captured
    PENDING_PAYMENT --> PAYMENT_FAILED: Payment definitively declined (release stock)
    PENDING_PAYMENT --> PAYMENT_PENDING_RECONCILIATION: Payment timeout / unknown outcome
    PAYMENT_PENDING_RECONCILIATION --> CONFIRMED: Reconciliation confirms capture
    PAYMENT_PENDING_RECONCILIATION --> PAYMENT_FAILED: Reconciliation confirms failure (release stock)
    CONFIRMED --> PROCESSING: Fulfillment started
    CONFIRMED --> CANCELLED: Operator/customer cancel before shipment (release/restock)
    PROCESSING --> SHIPPED: Shipment dispatched
    PROCESSING --> CANCELLED: Cancelled before dispatch (restock)
    SHIPPED --> DELIVERED: Delivery confirmed
    DELIVERED --> [*]: Eligible for ReturnRequest lifecycle
    PAYMENT_FAILED --> [*]
    CANCELLED --> [*]
```

---

## 5. Cross-Module Application, Ports & Security/Consistency Matrix (Modules 1–20)

Cross-module collaboration inside `apps/api` must invoke another module's **application use case or explicit port**—never query or mutate another module's internal database tables directly.

|   #    | Module                   | Application / Use-Case Ownership                                     | Infrastructure Ports / Adapters                                                   | Key Security or Consistency Concern                                               |
| :----: | :----------------------- | :------------------------------------------------------------------- | :-------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| **1**  | Identity & Auth          | Register, login, logout, session rotation, password reset            | `AuthAccountRepository`, `SessionRepository`, `PasswordHasherPort`                | Argon2id hashing, HTTP-only cookies, generic auth errors, lockout counters        |
| **2**  | Authorization            | Role assignment, endpoint permission evaluation                      | `RoleRepository`, `PermissionGuard`                                               | Default-deny RBAC; customer tokens strictly isolated from operations roles        |
| **3**  | Customer                 | Profile CRUD, address book, wishlist management                      | `CustomerRepository`, `AddressRepository`, `WishlistRepository`                   | Ownership scoping (`customerId === session.customerId`) preventing BOLA/IDOR      |
| **4**  | Catalogue                | Master/variant CRUD, SKU lifecycle (`DRAFT`/`ACTIVE`/`DISCONTINUED`) | `ProductRepository`, `SearchIndexTriggerPort`                                     | Prevent purchase/cart-add of discontinued SKUs; admin RBAC + audit                |
| **5**  | Category & Merchandising | Category tree management, product assignments                        | `CategoryRepository`                                                              | Enforce acyclic parent-child tree; invalidate cached navigation on commit         |
| **6**  | Search                   | Query execution, facet aggregation, projection indexing              | `SearchPort` (`PostgresSearchAdapter`)                                            | Exclude non-`ACTIVE` SKUs; graceful fallback without breaking checkout            |
| **7**  | Pricing                  | Price book CRUD, deterministic active price resolution               | `PriceBookRepository`, `ClockPort`                                                | Integer minor-unit `Money` math; server-authoritative resolution only             |
| **8**  | Promotions               | Coupon validation, discount evaluation, atomic redemption            | `PromotionRepository`, `CouponRepository`, `ClockPort`                            | Atomic redemption limit enforcement; non-negative totals; explainable rejection   |
| **9**  | Inventory                | Stock adjustments, `AvailableToSell`, atomic reserve/release/expiry  | `InventoryRepository`, `InventoryLedgerRepository`                                | Ordered `SELECT ... FOR UPDATE` locking; `CHECK` constraints; TTL expiry job      |
| **10** | Cart                     | Guest/customer cart CRUD, coupon apply, guest-to-customer merge      | `CartRepository`                                                                  | Durable PostgreSQL persistence; server-side revalidation on every read/write      |
| **11** | Checkout                 | Checkout validation, idempotent submission, orchestration            | `IdempotencyRepository` + orchestrates Cart/Pricing/Inventory/Tax/Ship/Pay/Orders | Mandatory `Idempotency-Key`; request-hash verification; atomic reservation        |
| **12** | Payment                  | Authorize/capture, status query, simulated refunds, webhook intake   | `PaymentProviderPort` (`MockPaymentAdapter`), `PaymentRepository`                 | Zero raw PAN/CVV storage; timeout -> `UNKNOWN`; HMAC webhook verification         |
| **13** | Shipping                 | Method quoting, serviceability, simulated shipment records           | `ShippingProviderPort` (`MockShippingAdapter`), `ShipmentRepository`              | Outage aborts checkout (`503`) before inventory reservation                       |
| **14** | Tax                      | Simulated line/shipping tax calculation                              | `TaxProviderPort` (`MockTaxAdapter`)                                              | Minor-unit deterministic rounding; explicitly demo-only (not certified tax)       |
| **15** | Orders                   | Order creation snapshot, customer order lookup, status transitions   | `OrderRepository`, `OrderStateMachine`                                            | Immutable price snapshots; strict customer ownership checks; status history       |
| **16** | Returns                  | RMA creation, operator approval, partial refund & restock trigger    | `ReturnRepository`, `ReturnStateMachine`                                          | Cumulative returned qty & refund amount capped at original order purchase         |
| **17** | Content                  | Content slot CRUD, publishing schedules                              | `ContentRepository`, `ClockPort`                                                  | HTML/XSS sanitization; hide draft blocks from storefront endpoints                |
| **18** | Reviews                  | Review submission, moderation, average rating aggregation            | `ReviewRepository`                                                                | Rating bounded `1..5`; hide unapproved reviews; one review per customer/product   |
| **19** | Notifications            | Transactional outbox persistence, async delivery & retries           | `EmailOutboxRepository`, `EmailProviderPort` (`MockEmailAdapter`)                 | Transactional outbox durability; idempotent BullMQ worker; no token leaks in logs |
| **20** | Audit & Operations       | Append-only audit recording, filtered audit/job diagnostics          | `AuditLogRepository`                                                              | Append-only storage (no updates/deletes); redact secrets/PII in diff metadata     |
