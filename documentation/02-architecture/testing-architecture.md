# CommerceX Testing Architecture

This document defines the multi-layered testing strategy, test ownership, determinism rules, and mandatory high-value commerce failure/concurrency scenarios for CommerceX.

> **Status Note:** In Phase 0, only `scripts/check-env.test.mjs` (`node --test`, executed via `pnpm run env:test`) is implemented for local environment validation. Vitest, `fastify.inject()`, Playwright, and k6 remain planned for Phase 1+; coverage percentages or benchmark results are omitted until real application suites run.

---

## 1. Test Pyramid & Responsibilities

| Layer                          | Location                            | Tooling                           | What It Tests                                                                                                                                 | Ownership                  |
| :----------------------------- | :---------------------------------- | :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------- |
| **Unit & Domain Tests**        | `tests/unit/`                       | Vitest                            | Value objects (`Money`, `Quantity`), promotion strategies, state machines, specification rules, pure domain invariants. Zero DB/HTTP/Redis.   | Domain module authors      |
| **Application Use-Case Tests** | `tests/unit/`                       | Vitest                            | Use cases (`CheckoutUseCase`, `CartMergeUseCase`) with deterministic in-memory repository/port fakes from `packages/test-utils`.              | Backend feature authors    |
| **API Integration Tests**      | `tests/integration/`                | Vitest + `fastify.inject()`       | HTTP routing, Zod schema validation, error envelope formatting, cookie/auth middleware, idempotency headers.                                  | API authors                |
| **Database Integration Tests** | `tests/integration/`                | Vitest + real PostgreSQL (Docker) | Prisma repositories, migrations, `SELECT ... FOR UPDATE` concurrency locking, unique constraints, outbox persistence.                         | Backend authors            |
| **Contract Tests**             | `tests/contract/`                   | Vitest                            | OpenAPI/Zod schema alignment between `packages/contracts` and API responses, plus port contract compliance tests shared across mock adapters. | API & integration authors  |
| **End-to-End (E2E) Tests**     | `tests/e2e/`                        | Playwright                        | Critical browser journeys across `apps/storefront` and `apps/operations` against running local API + Postgres + Redis.                        | Full-stack feature authors |
| **Security Tests**             | `tests/security/`                   | Vitest + `fastify.inject()`       | BOLA/IDOR cross-customer access attempts, RBAC privilege boundaries, CSRF origin checks, cookie flags, secret redaction in logs/errors.       | Security & backend authors |
| **Performance Tests**          | `tests/performance/`                | k6 (planned)                      | Concurrency stress on checkout inventory locking, search/catalog throughput, latency regression checks.                                       | DevOps / backend authors   |
| **Regression Tests**           | `tests/unit/`, `tests/integration/` | Vitest                            | Dedicated test added for every reproduced bug prior to applying the fix.                                                                      | Bug fix authors            |

---

## 2. Mandatory High-Value Commerce Test Scenarios

Every scenario below must have automated verification in the appropriate suite once implementation reaches those domains:

| #      | Scenario                                               | Target Layer                                      | Expected Deterministic Behavior                                                                                                                                                                                                                                        |
| :----- | :----------------------------------------------------- | :------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1**  | **Concurrent purchase of the final inventory unit**    | DB Integration (`Promise.all` against PostgreSQL) | Exactly one checkout succeeds and reserves the unit (`AvailableToSell = 0`); the competing checkout fails cleanly with `409 INSUFFICIENT_INVENTORY`; `reserved <= on_hand` and `on_hand >= 0` hold.                                                                    |
| **2**  | **Payment processed but response times out**           | Use-Case + Integration + Worker                   | Checkout transitions order to `PAYMENT_PENDING_RECONCILIATION` (never auto-cancels or releases stock); BullMQ reconciliation queries `PaymentProviderPort.getPaymentStatus()`, confirms payment succeeded, and finalizes order to `CONFIRMED` without double-charging. |
| **3**  | **Promotion conflict and stacking**                    | Domain Unit + API Integration                     | Non-stackable higher-priority promotion wins deterministically over lower-priority promotion; incompatible exclusion groups cannot stack; rejected coupon returns explainable rejection code/reason.                                                                   |
| **4**  | **Guest-to-customer cart merge**                       | Use-Case + DB Integration                         | Logging in with a guest cart merges valid active items into customer's existing cart, caps quantities to `AvailableToSell` / max limits with clear warning metadata, and marks guest cart `MERGED`.                                                                    |
| **5**  | **Price changes during checkout**                      | API Integration                                   | If Operations updates a SKU's price after cart add but before `checkout/submit`, server-side revalidation detects stale price expectation (or recomputes authoritative total) and prevents silent mispricing.                                                          |
| **6**  | **Shipping provider unavailable**                      | Use-Case + API Integration                        | `MockShippingAdapter` configured to throw outage error during `checkout/submit` aborts cleanly (`503`) before inventory reservation or payment execution.                                                                                                              |
| **7**  | **Customer A attempting to access Customer B's order** | Security (`tests/security/`)                      | Customer A receives `403` or `404` across `GET /orders/:id`, `POST /orders/:id/returns`, and order cancellation endpoints; zero data leakage.                                                                                                                          |
| **8**  | **Search provider degradation**                        | Integration                                       | Simulated `SearchPort` failure returns controlled fallback/degraded response on search endpoints without affecting direct PDP, Cart, or Checkout availability.                                                                                                         |
| **9**  | **Session expiry during checkout**                     | Security + E2E                                    | Expired customer session cookie rejects `checkout/submit` with `401 Unauthorized` cleanly without mutating inventory or creating an order; guest/login recovery preserves cart intent safely.                                                                          |
| **10** | **Product discontinued after being added to cart**     | Use-Case + DB Integration                         | Discontinuing a SKU via Operations invalidates checkout for that cart item (`409` / `422 PRODUCT_DISCONTINUED`) and surfaces item status in cart revalidation.                                                                                                         |

---

## 3. Determinism & Mock Strategy

- **No External Network Calls in Tests:** Automated unit, integration, contract, security, and E2E suites run 100% offline against local Docker PostgreSQL/Redis and deterministic mock adapters (`packages/test-utils`).
- **Injectable Clock (`ClockPort`):** Time-sensitive rules (promotion start/end dates, price book effective windows, inventory reservation TTLs, password reset expiry) accept an injected clock so tests never rely on brittle `setTimeout` waits.
- **Database Isolation:** Integration tests run against an isolated test database schema, truncating/resetting state or wrapping per-test isolation cleanly between test cases so parallel suites never collide.
- **Adapter Contract Parity:** `MockPaymentAdapter`, `MockShippingAdapter`, `MockTaxAdapter`, and `PostgresSearchAdapter` pass shared contract assertions verifying error mapping and output invariants.
