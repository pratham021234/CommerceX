# ADR-009: Inventory Reservation and Concurrency Control

- **Status:** Proposed
- **Date:** 2026-12-18

## Context

When multiple customers concurrently purchase the final available unit of a SKU, naive read-then-write stock checks cause overselling and negative inventory. Furthermore, abandoned checkouts or pending payment reconciliations must not permanently lock stock.

## Decision

Model stock explicitly using `OnHand`, `Reserved`, and `SafetyStock` (`AvailableToSell = OnHand - Reserved - SafetyStock`), backed by:

1. Deterministic row-level locking (`SELECT ... FOR UPDATE` ordered by `variant_id` ascending) inside a PostgreSQL transaction during checkout.
2. Time-bounded `inventory_reservations` records (`expires_at`) released automatically by a BullMQ expiry job if checkout does not confirm.
3. An append-only `inventory_ledger_entries` audit trail and database `CHECK` constraints preventing negative stock.

## Alternatives Considered

1. **Optimistic Concurrency Control (Version Column Retries):** Lower lock contention on high-volume SKUs, but pushes retry orchestration onto checkout callers under burst contention on single hot SKUs.
2. **Redis Atomic Decrements (`DECRBY`):** Fast in-memory counters, but risks divergence between Redis and PostgreSQL during crashes or partial rollbacks—violating the rule that PostgreSQL is the sole inventory truth.

## Advantages

- Guarantees zero overselling under concurrent checkout requests.
- Ordering locked `variant_id` rows consistently prevents PostgreSQL deadlocks across multi-item baskets.
- Explicit reservation TTLs recover abandoned stock automatically.

## Disadvantages and Trade-offs

- Row-level pessimistic locking serializes concurrent checkouts targeting the exact same SKU, trading peak per-SKU lock throughput for strict consistency.

## Consequences

- Status remains **Proposed** until Phase 2 validates lock behavior, deadlock avoidance, and reservation expiry under concurrent `tests/integration/` and `tests/performance/` tests.

## Related Architecture Documents

- [Data Architecture](../02-architecture/data-architecture.md)
- [Commerce Invariants](../02-architecture/commerce-invariants.md)
- [Testing Architecture](../02-architecture/testing-architecture.md)
