# CommerceX Integration & Background Processing Architecture

This document defines external provider port contracts, local mock/simulator adapters, checkout orchestration, payment timeout recovery, and BullMQ background job reliability.

> **Constraint Note:** No paid third-party services (Stripe, Adyen, FedEx, Avalara, SendGrid, Algolia) are assumed or required. All integrations use local deterministic simulators implementing domain ports.

---

## 1. Integration Ports and Initial Mock Adapters

| Domain Port            | Responsibility                                                                                | Initial Implementation                                                                        | Future Swappability                         |
| :--------------------- | :-------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- | :------------------------------------------ |
| `PaymentProviderPort`  | Authorize/capture simulated payment, query status (`getPaymentStatus`), issue refund.         | `MockPaymentAdapter` (configurable success, decline, timeout, delayed webhook scenarios).     | Stripe / Adyen / Braintree adapter.         |
| `ShippingProviderPort` | Validate destination serviceability, quote shipping methods/rates, create shipment label ref. | `MockShippingAdapter` (weight/zone rate table + simulated outage mode).                       | EasyPost / Shippo / carrier APIs.           |
| `TaxProviderPort`      | Calculate simulated line-item and shipping taxes by jurisdiction.                             | `MockTaxAdapter` (configurable regional demo rates; explicitly not certified tax compliance). | Avalara / TaxJar / Vertex adapter.          |
| `EmailProviderPort`    | Deliver transactional messages (order confirmation, password reset, return updates).          | `MockEmailAdapter` (writes rendered payload to local log/dev sink or Mailpit in Docker).      | SES / Postmark / SendGrid adapter.          |
| `SearchPort`           | Index product projections and execute keyword/facet queries.                                  | `PostgresSearchAdapter` (`tsvector` + GIN indexes + SQL facets).                              | OpenSearch / Meilisearch / Algolia adapter. |

---

## 2. End-to-End Checkout Orchestration Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant API as "apps/api (CheckoutUseCase)"
    participant Pricing as "Pricing & Promotions"
    participant TaxShip as "Shipping & Tax Ports"
    participant PG as "PostgreSQL (Orders + Inventory + Outbox)"
    participant Pay as "PaymentProviderPort (Mock)"
    participant Queue as "BullMQ / Redis"

    Customer->>API: POST /api/v1/checkout/submit (Idempotency-Key)
    API->>Pricing: Recompute SKU prices & validate eligible promotions
    API->>TaxShip: Quote authoritative shipping & simulated tax
    alt Shipping or Tax provider unavailable
        API-->>Customer: 503 Service Unavailable (no inventory reserved, no order created)
    else Quotes succeeded
        API->>PG: TX: Lock cart + reserve inventory + consume coupon + create Order(PENDING_PAYMENT)
        API->>Pay: authorizeAndCapture(orderId, amountMinor, idempotencyKey)
        alt Payment SUCCEEDED
            API->>PG: TX: Order -> CONFIRMED, Payment -> CAPTURED, Cart -> CONVERTED, insert email_outbox
            API->>Queue: Enqueue outbox email job
            API-->>Customer: 201 Created (Order Confirmed)
        else Payment DECLINED (Definitive Failure)
            API->>PG: TX: Order -> PAYMENT_FAILED, Payment -> FAILED, release inventory reservation & coupon
            API-->>Customer: 402 / 422 Payment Declined
        else Payment TIMEOUT / NETWORK_ERROR (Uncertain Outcome)
            API->>PG: TX: Order -> PAYMENT_PENDING_RECONCILIATION, Payment -> UNKNOWN
            API->>Queue: Enqueue delayed payment-reconciliation job
            API-->>Customer: 202 Accepted (Order Pending Verification)
        end
    end
```

---

## 3. Payment Timeout and Reconciliation Flow

**Critical Consistency Rule:** A payment gateway timeout or transport error **must never** be automatically treated as a payment failure. The provider may have already captured funds before the network connection dropped. Releasing inventory or cancelling immediately would risk fulfilling without stock or double-charging on retry.

```mermaid
sequenceDiagram
    autonumber
    participant Worker as "BullMQ Reconciliation Worker"
    participant PG as "PostgreSQL"
    participant Pay as "PaymentProviderPort"
    participant Queue as "BullMQ Email Queue"

    Worker->>PG: Fetch Order & PaymentTransaction (status = UNKNOWN / PENDING_RECONCILIATION)
    Worker->>Pay: getPaymentStatus(paymentAttemptId)
    alt Provider reports CAPTURED / SUCCEEDED
        Worker->>PG: TX: Order -> CONFIRMED, Payment -> CAPTURED, Cart -> CONVERTED, insert email_outbox
        Worker->>Queue: Trigger email delivery job
    else Provider reports FAILED / NOT_FOUND (after safe grace window)
        Worker->>PG: TX: Order -> PAYMENT_FAILED, Payment -> FAILED, release inventory reservation & coupon
    else Provider still PENDING or unreachable
        Worker-->>Worker: Throw transient error -> BullMQ exponential backoff retry
        Note over Worker,PG: If max retries exhausted -> move to Dead-Letter / Manual Ops Review Queue + emit alert log
    end
```

---

## 4. Shipping & Tax Provider Behavior and Limitations

- **Serviceability & Rate Calculation:** Cart/checkout requests pass shipping destination and cart weight/line summaries to `ShippingProviderPort` and `TaxProviderPort`.
- **Failure Handling:**
  - During cart browsing, shipping/tax unavailability degrades gracefully (shows "estimated at checkout" notice).
  - During final `checkout/submit`, shipping/tax provider failures abort before inventory reservation and return a deterministic `503` error so customers are never billed incorrect totals.
- **Explicit Demo Limitations:**
  - `MockTaxAdapter` uses static illustrative regional rules. **It must never be represented as certified sales tax, VAT, or GST compliance.**
  - `MockShippingAdapter` uses deterministic test rate tiers and simulated tracking IDs—no live carrier labels are purchased.

---

## 5. BullMQ Background Processing Architecture

### Queues & Responsibilities

1. **`email-outbox`:** Polls/processes `email_outbox` rows via `EmailProviderPort`, marking rows `SENT` with provider message ID or recording failure metadata.
2. **`inventory-reservation-expiry`:** Scheduled repeatable job + delayed per-reservation jobs that release `ACTIVE` reservations past `expires_at` if checkout was abandoned or never reconciled.
3. **`payment-reconciliation`:** Reconciles `UNKNOWN` payment attempts after timeout, also triggered as fallback if webhook arrives late or is missed.
4. **`webhook-processing`:** Processes verified incoming payment/shipping webhook events asynchronously after fast `202 Accepted` signature validation and deduplication insert.
5. **`search-reindex`:** Incrementally updates `product_search_documents` when catalog, merchandising, price, or stock availability changes.

### Reliability Guarantees

- **Retry Strategy & Exponential Backoff:** Transient job failures retry with exponential backoff + jitter (e.g., 5s, 25s, 125s, up to configurable `attempts`). Permanent validation errors do not retry endlessly.
- **Idempotent Job Handlers:** Every BullMQ job checks database state before mutating (e.g., "is `email_outbox` row still `PENDING`?", "is `order.status` still `PAYMENT_PENDING_RECONCILIATION`?", "was `webhook_event_id` already processed?"). Retried or duplicated jobs produce zero duplicate business actions.
- **Dead-Letter / Failed Job Recovery:** Jobs exhausting max attempts transition to a persisted failed state (`dead_letter` / `FAILED_PERMANENTLY`), surface in Operations diagnostics and structured `error` logs, and support safe manual replay after root-cause remediation.
- **Job Monitoring:** Expose queue depth, active/delayed/failed counts, and worker heartbeat status via internal Operations diagnostics and readiness checks.

### Background Job & Transactional Outbox Flow

```mermaid
flowchart LR
    UseCase["Application Use Case\n(Checkout / Catalog / Webhook)"] -->|"Single ACID TX"| PG[("PostgreSQL\nBusiness Tables + email_outbox")]
    PG -->|"Post-Commit Dispatch"| Queue["BullMQ Queues (Redis)\n(email-outbox / reconciliation / expiry / search-reindex)"]
    Queue -->|"Idempotent Worker"| Check{"Already Processed\nin PostgreSQL?"}
    Check -->|"Yes"| Skip["No-Op Ack (Zero Duplicate Action)"]
    Check -->|"No"| Adapter["Execute Port Adapter\n(MockEmail / MockPayment / SearchPort)"]
    Adapter -->|"Success"| MarkDone["Update Outbox / State in PostgreSQL"]
    Adapter -->|"Transient Error"| Retry["Exponential Backoff Retry"]
    Retry -->|"Max Attempts Exhausted"| DLQ["Dead-Letter / Failed State + Alert Log"]
```
