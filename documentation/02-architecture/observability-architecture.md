# CommerceX Observability and Debugging Architecture

This document defines structured logging, correlation/request ID propagation, error classification, health checks, job diagnostics, and practical end-to-end debugging workflows for CommerceX.

---

## 1. Structured Logging Standards

- **Logger:** Pino emitting single-line JSON logs in `apps/api` (pretty-printed locally only via developer pipe when desired).
- **Mandatory Log Fields:**
  - `timestamp` (ISO-8601 UTC)
  - `level` (`fatal`, `error`, `warn`, `info`, `debug`)
  - `service` (`commercex-api`, `commercex-worker`)
  - `requestId` (per HTTP request)
  - `correlationId` (propagated across HTTP -> DB outbox -> BullMQ worker -> provider adapter)
  - `event` (stable dot/snake identifier, e.g., `checkout.payment.timeout`, `inventory.reservation.expired`)
  - Safe context IDs (`orderId`, `cartId`, `actorId`, `actorType`, `jobId`, `durationMs`).
- **Strict Redaction Policy:**
  - Configure Pino `redact` paths to strip `password`, `passwordHash`, `cookie`, `authorization`, `set-cookie`, `token`, `resetToken`, `secret`, and raw payment headers.
  - Never log full email bodies containing password reset links or unnecessary customer PII (street address, phone).

---

## 2. Error Classification & Diagnostic Context

| Category                        | Base Class                     |  Typical HTTP Status  |   Logged Level   | Examples                                                                                 |
| :------------------------------ | :----------------------------- | :-------------------: | :--------------: | :--------------------------------------------------------------------------------------- |
| **Domain Error**                | `DomainError`                  |     `409` / `422`     | `info` / `warn`  | `InsufficientInventoryError`, `PromotionNotEligibleError`, `InvalidOrderTransitionError` |
| **Validation / Client Error**   | `ValidationError`              |     `400` / `422`     |      `info`      | Zod schema failure, malformed UUID                                                       |
| **Auth / Ownership Error**      | `AuthError` / `ForbiddenError` | `401` / `403` / `404` |      `warn`      | Invalid session, RBAC denial, BOLA/IDOR attempt                                          |
| **Provider / Dependency Error** | `InfrastructureError`          |     `502` / `503`     | `error` / `warn` | Payment timeout, shipping simulator outage, Redis timeout                                |
| **Unhandled / Invariant Bug**   | `Error` (unexpected)           |         `500`         |     `error`      | Unexpected null state, DB connection drop                                                |

---

## 3. Tracing a Customer Checkout End-to-End

When investigating a reported checkout issue, a developer traces a single `correlationId` (and `requestId` / `orderId`) across every tier:

1. **HTTP Ingress (`apps/api`):** Fastify hook attaches `requestId` (`X-Request-Id`) and `correlationId`, logging `http.request.completed` with route, status, and `durationMs`.
2. **Domain & Use-Case Execution:** `CheckoutUseCase` logs structured domain milestones (`checkout.started`, `checkout.pricing.revalidated`, `checkout.inventory.reserved`, `checkout.payment.attempted`) tagged with `cartId`, `orderId`, and `correlationId`.
3. **Database Query Diagnostics:**
   - Slow-query threshold logging in development/staging (e.g., queries exceeding 100ms logged at `warn` with sanitized SQL operation name and duration, never parameter secrets).
   - Lock contention or serialization errors log target entity type and retry count.
4. **Provider Adapters:** `MockPaymentAdapter`, `MockShippingAdapter`, and `MockTaxAdapter` log outbound call start, latency, provider reference ID, and outcome classification (`SUCCEEDED`, `DECLINED`, `TIMEOUT`) without secret headers.
5. **Background Jobs (BullMQ):** When enqueuing `payment-reconciliation` or `email-outbox`, the `correlationId` and `orderId` are stored in the job payload so worker logs link directly back to the originating HTTP checkout request.
6. **Payment Reconciliation Diagnostics:** Operations diagnostics surface orders stuck in `PAYMENT_PENDING_RECONCILIATION`, showing attempt count, last provider status check timestamp, and error classification.

---

## 4. Health Checks

- **`GET /api/v1/health/live` (Liveness):** Verifies the Node.js/Fastify event loop is responsive (`200 OK`). Performs no external I/O.
- **`GET /api/v1/health/ready` (Readiness):** Executes lightweight dependency probes (`SELECT 1` on PostgreSQL, `PING` on Redis with tight timeout) and reports component status cleanly (`200 OK` if PostgreSQL is healthy; `503 Service Unavailable` if PostgreSQL is unreachable; degraded indicator if Redis is down).

---

## 5. Incident Investigation & Debugging Playbook (Planned)

- **Step 1:** Obtain `X-Request-Id` from client error response or `orderId` from Operations Console.
- **Step 2:** Filter `apps/api` and worker JSON logs by `requestId` / `correlationId` / `orderId`.
- **Step 3:** Inspect `orders`, `order_status_history`, `payment_attempts`, `inventory_ledger_entries`, `email_outbox`, and `audit_logs` rows for the `orderId`.
- **Step 4:** If a BullMQ job failed permanently, inspect job payload + error stack in Operations/BullMQ diagnostics and replay only after verifying idempotency preconditions.
