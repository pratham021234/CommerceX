# CommerceX Data Architecture

This document defines the conceptual data ownership, key entities, relationships, monetary precision rules, transactional boundaries, and concurrency invariants for CommerceX's PostgreSQL persistence layer.

> **Scope Note:** No Prisma schema or SQL migration files exist yet in Step 0.2. This specification guides schema authoring in future phases.

---

## 1. Persistence Principles

1. **PostgreSQL as Single Source of Truth:** All authoritative commerce state—accounts, catalogs, price books, promotions, inventory counts/reservations, carts, checkout idempotency records, orders, payments, returns, outbox messages, and audit logs—resides durably in PostgreSQL.
2. **Explicit Versioned Migrations:** Schema evolution occurs exclusively through reviewed Prisma SQL migrations committed to version control; `db push` is prohibited for shared/CI environments.
3. **Integer Minor-Unit Monetary Storage:** Monetary amounts are stored as signed/unsigned integer minor units (`INTEGER` or `BIGINT`, e.g., `1999` for `$19.99 USD`) paired with an ISO 4217 `currency_code` (`CHAR(3)`). Authoritative financial math never uses IEEE-754 floating-point numbers.
4. **Logical Module Ownership:** Foreign keys or references across module tables preserve referential integrity where needed, while write access to a module's tables is encapsulated solely within that module's repository layer.

---

## 2. Core Entity Ownership by Module

| Module                       | Core Tables / Entities                                                            | Key Relationships & Notes                                                                                        |
| :--------------------------- | :-------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| **Identity & Auth**          | `auth_accounts`, `sessions`, `password_reset_tokens`                              | `auth_accounts` stores email, Argon2id hash, actor type (`CUSTOMER` vs `OPERATOR`), status.                      |
| **Authorization**            | `roles`, `permissions`, `role_permissions`, `operator_role_assignments`           | Linked only to `OPERATOR` accounts; audited on mutation.                                                         |
| **Customer**                 | `customers`, `customer_addresses`, `wishlist_items`                               | `customers.auth_account_id` 1:1; `wishlist_items` references `product_variants(id)`.                             |
| **Catalogue**                | `master_products`, `product_variants`, `product_attributes`, `product_media`      | `product_variants` owns unique `sku` and lifecycle status (`DRAFT`, `ACTIVE`, `DISCONTINUED`).                   |
| **Category & Merchandising** | `categories`, `category_product_assignments`                                      | Self-referencing `categories.parent_id` with acyclic validation.                                                 |
| **Search**                   | `product_search_documents`                                                        | Projection table with PostgreSQL `tsvector` index refreshed synchronously or via BullMQ job.                     |
| **Pricing**                  | `price_books`, `price_entries`                                                    | `price_entries` holds `(price_book_id, variant_id, currency_code, unit_amount_minor, valid_from, valid_to)`.     |
| **Promotions**               | `promotions`, `coupon_codes`, `coupon_redemptions`                                | Tracks priority, stackability flag, exclusion group, usage limits, and per-order redemption records.             |
| **Inventory**                | `inventory_records`, `inventory_reservations`, `inventory_ledger_entries`         | `inventory_records` keyed by `variant_id`; holds `on_hand`, `reserved`, `safety_stock`.                          |
| **Cart**                     | `carts`, `cart_line_items`, `cart_applied_coupons`                                | Supports `guest_token_hash` or `customer_id`; `status` (`ACTIVE`, `MERGED`, `CONVERTED`, `EXPIRED`).             |
| **Checkout**                 | `checkout_idempotency_keys`                                                       | Stores `(idempotency_key, actor_scope, request_hash, status, response_payload, expires_at)`.                     |
| **Orders**                   | `orders`, `order_line_items`, `order_promotion_snapshots`, `order_status_history` | Immutable snapshots of SKU title, unit price minor units, discounts, shipping, and tax at order placement.       |
| **Payment**                  | `payment_transactions`, `payment_attempts`, `refund_transactions`                 | Linked to `order_id`; stores provider reference, status, amount minor units, and sanitized status metadata only. |
| **Shipping**                 | `shipping_methods`, `shipments`                                                   | `shipments` tracks carrier simulation reference, method code, and tracking state.                                |
| **Tax**                      | `tax_calculations`                                                                | Stores simulated jurisdiction breakdown snapshot per order.                                                      |
| **Returns**                  | `return_requests`, `return_line_items`                                            | Enforces cumulative returned quantity <= original `order_line_items.quantity`.                                   |
| **Content & Reviews**        | `content_blocks`, `product_reviews`                                               | `product_reviews` enforces unique `(customer_id, variant_or_master_id)` and moderation status.                   |
| **Notifications**            | `email_outbox`                                                                    | Transactional outbox rows processed asynchronously by BullMQ workers.                                            |
| **Audit**                    | `audit_logs`                                                                      | Append-only operational audit trail with actor, action, target, correlation ID, and redacted diff.               |

---

## 3. Critical Business Consistency & Transaction Boundaries

### A. Inventory Consistency & Concurrency Protection

- **Formula:**
  $$\text{AvailableToSell} = \text{OnHand} - \text{Reserved} - \text{SafetyStock}$$
- **Database Invariants (`CHECK` Constraints):**
  - `on_hand >= 0`
  - `reserved >= 0`
  - `safety_stock >= 0`
  - `reserved <= on_hand` (enforced via transactional row locking and check constraints where appropriate; `safety_stock` acts as a buffer restricting `AvailableToSell` for new reservations).
- **Atomic Reservation Sequence:** During checkout, `apps/api` opens a PostgreSQL transaction, locks target `inventory_records` rows in deterministic `variant_id` ascending order (`SELECT ... FOR UPDATE`) to prevent deadlocks, verifies `AvailableToSell >= requestedQty`, increments `reserved`, inserts `inventory_reservations` with `expires_at`, and appends an `inventory_ledger_entries` record.

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant API as "apps/api (CheckoutUseCase)"
    participant PG as "PostgreSQL (Inventory + Cart)"

    Customer->>API: POST /api/v1/checkout (Idempotency-Key)
    API->>PG: BEGIN TRANSACTION
    API->>PG: Lock & validate cart + idempotency key
    API->>PG: SELECT inventory_records WHERE variant_id IN (...) ORDER BY variant_id FOR UPDATE
    alt AvailableToSell >= requestedQty for all items
        API->>PG: UPDATE inventory_records SET reserved = reserved + qty
        API->>PG: INSERT inventory_reservations (status=ACTIVE, expires_at)
        API->>PG: INSERT inventory_ledger_entries (type=RESERVE)
        API->>PG: INSERT orders (status=PENDING_PAYMENT) + snapshot lines
        API->>PG: COMMIT
        API-->>API: Proceed to PaymentProviderPort
    else Insufficient AvailableToSell
        API->>PG: ROLLBACK
        API-->>Customer: 409 Conflict (INSUFFICIENT_INVENTORY + item details)
    end
```

### B. Pricing & Order Snapshot Immutability

- Cart views dynamically compute live prices from `price_books` and `promotions`.
- At checkout submission, prices, discounts, shipping, and tax are recomputed server-side inside the checkout flow and frozen into `order_line_items` and `orders`.
- Later edits to a `PriceBook` or `Promotion` in the Operations Console **never** alter historical `orders`.

### C. Promotion Redemption Concurrency

- Promotion global usage limits (`max_total_uses`) and per-customer limits (`max_uses_per_customer`) are enforced inside the checkout transaction by locking the `promotion` / `coupon_code` row or using conditional atomic increments (`UPDATE coupon_codes SET redeemed_count = redeemed_count + 1 WHERE id = $1 AND redeemed_count < max_uses`) before creating `coupon_redemptions`.

### D. Guest-to-Customer Cart Merge

- On customer login with an active guest cart cookie:
  1. Open a transaction locking both the guest cart and the customer's active cart (if any).
  2. For each line item in the guest cart: validate SKU is `ACTIVE`, merge quantities into the customer cart capped by max line-item quantity and current `AvailableToSell`, and surface adjustment warnings if capped.
  3. Mark the guest cart status as `MERGED` and clear/rotate the guest cart cookie.

```mermaid
sequenceDiagram
    autonumber
    actor Shopper
    participant API as "apps/api (Auth + CartMergeUseCase)"
    participant PG as "PostgreSQL (Carts + Catalogue + Inventory)"

    Shopper->>API: POST /api/v1/storefront/auth/login (with guest_cart cookie)
    API->>PG: Verify credentials & create sf_sid session
    API->>PG: BEGIN TRANSACTION
    API->>PG: Lock guest cart + active customer cart (FOR UPDATE)
    loop For each guest cart line item
        API->>PG: Check SKU status (ACTIVE) & AvailableToSell
        alt SKU DISCONTINUED or out of stock
            API-->>API: Skip/adjust item & record merge warning
        else SKU ACTIVE
            API->>PG: Upsert into customer cart (capped by maxQty & AvailableToSell)
        end
    end
    API->>PG: UPDATE guest cart SET status = 'MERGED'
    API->>PG: COMMIT
    API-->>Shopper: 200 OK + Set-Cookie (sf_sid, cleared guest_cart) + merge warnings
```

### E. Transactional Outbox for Side Effects

- Order confirmation emails and search-index update triggers are written to `email_outbox` (or outbox tables) within the **same PostgreSQL transaction** as the order creation or catalog mutation, guaranteeing that committed database state is never lost if Redis/BullMQ is momentarily unavailable.
