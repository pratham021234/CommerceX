# ADR-005: PostgreSQL as the Primary Database

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

CommerceX requires strong transactional consistency for inventory reservations, coupon redemption limits, order snapshots, and audit logs, alongside flexible querying for catalogs, price books, and initial full-text search.

## Decision

Use **PostgreSQL** as the single authoritative relational database for all commerce business data, including initial full-text search via `tsvector` / GIN indexes behind a `SearchPort` abstraction.

## Alternatives Considered

1. **MongoDB (Document Store):** Flexible catalog attribute schemas, but weaker multi-collection transactional ergonomics for concurrent inventory reservation and relational ledger integrity.
2. **MySQL / MariaDB:** Capable relational engine, but lacks PostgreSQL's richer indexing (`GIN`, partial indexes), mature `JSONB`, and built-in full-text search capabilities.
3. **PostgreSQL + Dedicated Elasticsearch/OpenSearch on Day 1:** Over-provisions local Docker infrastructure before search scale justifies a separate search cluster.

## Advantages

- Full ACID transactions with row-level locking (`SELECT ... FOR UPDATE`) for oversell-safe inventory allocation.
- `CHECK` constraints (`on_hand >= 0`, `reserved >= 0`) enforce financial and stock invariants at the storage layer.
- Built-in `tsvector` full-text search avoids an extra search container initially while remaining cleanly replaceable via `SearchPort`.

## Disadvantages and Trade-offs

- Schema evolution requires disciplined migration planning.
- High-scale search analytics or typo-tolerant fuzzy matching will eventually motivate swapping `PostgresSearchAdapter` for a dedicated search engine.

## Security & Operational Implications

- Only `apps/api` connects to PostgreSQL using parameterized queries and least-privilege credentials configured via environment variables.

## Related Architecture Documents

- [Data Architecture](../02-architecture/data-architecture.md)
- [Commerce Invariants](../02-architecture/commerce-invariants.md)
- [Local Development Environment](../05-infrastructure/local-development-environment.md)
