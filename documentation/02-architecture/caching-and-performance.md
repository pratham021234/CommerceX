# CommerceX Caching and Performance Architecture

This document defines what may and may not be cached in Redis, cache isolation and invalidation policies, Redis outage degradation, and measurable performance objectives for future phases.

---

## 1. Authoritative Truth vs. Cacheable Data

### Strictly Non-Authoritative (Never Trusted From Cache for Decisions)

- **Inventory Quantities for Checkout:** Never authorize inventory reservations from cached `AvailableToSell`. Final stock validation and reservation always run transactionally in PostgreSQL (`SELECT ... FOR UPDATE`).
- **Pricing & Promotions for Order Totals:** Never compute final checkout line prices, discounts, or order totals from cached catalog/price snapshots. Checkout always resolves authoritative prices and promotions from PostgreSQL.
- **Payment & Order State:** Never use Redis as the primary store for payment attempts, checkout idempotency truth, or order status.

### Safe Candidates for Selective Redis Caching

1. **Public Category Tree & Navigation Menus:** Read-heavy, low-churn storefront navigation (`ttl: 5–15 min`, invalidated on category mutation).
2. **Public Product Detail & Listing Read Projections:** Active SKU details and non-personalized display prices (`ttl: 1–5 min`, invalidated on product/price mutation). Note: availability badges in PDP/PLP may be briefly cached or queried fresh, while cart/checkout always verifies PostgreSQL.
3. **Published Content Blocks:** Homepage banners and static CMS slots (`ttl: 5–15 min`, invalidated on publish).
4. **Rate-Limit Counters & Short-Lived Session Lookup Acceleration:** Expiring infrastructure state where PostgreSQL remains the durable session fallback if needed.

> **Principle:** Introduce caching only after identifying a measurable read bottleneck or hot path—never cache speculatively across every query.

---

## 2. Cache Keys, Tenant/Customer Isolation & Stale-Data Controls

- **Key Namespace Convention:**
  `cx:v1:<domain>:<scope>:<identifier>:<variantHash>`
  - Example public catalog key: `cx:v1:catalog:product:slug:running-shoe-pro`
  - Example currency-scoped price key: `cx:v1:pricing:public:USD:variant:<uuid>`
- **Customer Isolation Rule:** Personalized responses (authenticated pricing segments, carts, wishlists, account profiles, orders) must **never** be stored under shared/public cache keys or Next.js shared full-route caches. If any customer-scoped data is ever cached, the cache key must include `customerId` (or `segmentId`) and remain completely segregated from anonymous/other customer requests.
- **Cache-Aside + Explicit Invalidation:**
  - Operations Console mutations (updating a product, category, price entry, or content block) trigger targeted key/prefix invalidation after the PostgreSQL transaction commits.
  - Short TTLs act as a safety net against missed invalidations.
- **Cache Stampede Protection:**
  - Use single-flight in-process coalescing (or short Redis lock + stale-while-revalidate fallback) on hot public keys (e.g., homepage categories or top search pages) so cache expiration does not trigger a thundering herd against PostgreSQL.
- **Stale-Data Risk Mitigation:**
  - If a customer views a slightly stale cached PDP price or "In Stock" badge and adds to cart or checks out, server-side cart/checkout revalidation reads PostgreSQL and returns a clear, transparent price-change or out-of-stock notice before charging.

---

## 3. Redis Outage & Graceful Degradation Behavior

- **Catalog & Content Reads:** Redis client failures or timeouts are caught, logged as `warn` with `correlationId`, and transparently fall back to direct PostgreSQL queries (`cache-aside` fail-open for reads).
- **Rate Limiting:** Configurable fail-open with in-memory fallback limiter per API instance so temporary Redis blips do not take down the entire storefront while still capping single-instance bursts.
- **Background Jobs (BullMQ):** Business mutations write outbox records (`email_outbox`) inside PostgreSQL transactions first, so committed orders are never lost if Redis restarts; queued jobs resume once Redis recovers.

---

## 4. Performance Measurement Objectives (Future Targets)

> **Status Note:** The metrics below are architectural planning targets to be verified once `tests/performance/` (k6) and observability are implemented in later phases. No benchmarks have been run yet.

- **Objectives to Benchmark Locally:**
  - Catalog browse & PDP read endpoints (`p95` latency budget under local baseline concurrency).
  - PostgreSQL full-text search queries with faceted filters (`EXPLAIN ANALYZE` verified index usage; zero sequential scans on large catalog tables).
  - Checkout submission latency and lock contention under simulated concurrent purchases of the same SKU.
  - N+1 query elimination across Prisma repository calls (verified via query logging in integration tests).
