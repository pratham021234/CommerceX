# ADR-006: Prisma ORM and Migration Strategy

- **Status:** Proposed
- **Date:** 2026-12-18

## Context

`apps/api` needs a TypeScript-friendly persistence layer that manages explicit SQL migrations, type-safe CRUD queries, and atomic transactions while keeping `packages/domain` free of database coupling.

## Decision

Adopt **Prisma ORM** inside `apps/api` infrastructure repositories, using explicit version-controlled Prisma SQL migrations (`prisma migrate`) and parameterized `$queryRaw` selectively where row-level locking (`SELECT ... FOR UPDATE`) or PostgreSQL full-text search (`tsvector`) is required.

## Alternatives Considered

1. **Drizzle ORM:** Lightweight SQL-like query builder with strong TypeScript support; remains a viable alternative if raw SQL lock control becomes cumbersome in Prisma.
2. **TypeORM:** Decorator-heavy Active Record/Data Mapper patterns that tend to leak persistence annotations into domain entities.
3. **Raw `pg` SQL without ORM:** Maximum SQL control, but higher manual boilerplate for standard CRUD and migration tooling.

## Advantages

- Declarative schema acts as a clear, reviewable data model catalog.
- Generated client eliminates column-name typos and aligns cleanly with repository mappers translating Prisma rows into `packages/domain` entities.
- Supports interactive `$transaction` blocks for multi-step checkout persistence.

## Disadvantages and Trade-offs

- Prisma's high-level query API does not natively expose `SELECT ... FOR UPDATE` on all operations, requiring targeted parameterized `$queryRaw` inside inventory and coupon repositories.
- Prisma types must stay strictly inside `apps/api` infrastructure and never leak into `packages/domain` or `packages/contracts`.

## Consequences

- Status remains **Proposed** until Phase 1/2 validates Prisma interactive transactions and locking behavior under concurrent integration tests in `tests/integration/`.

## Related Architecture Documents

- [Data Architecture](../02-architecture/data-architecture.md)
- [Package Boundaries](../02-architecture/package-boundaries.md)
- [Implementation Traceability](../02-architecture/implementation-traceability.md)
