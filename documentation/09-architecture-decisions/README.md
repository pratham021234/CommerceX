# 09 — Architecture Decision Records (ADRs)

This directory stores immutable Architecture Decision Records documenting significant technical choices, evaluated alternatives, and trade-offs across **CommerceX**.

## Status Legend

- **`Accepted`:** Settled architectural baseline verified against the current repository structure or project constraints (`ADR-001`–`005`, `ADR-007`, `ADR-008`, `ADR-012`).
- **`Proposed`:** Selected architectural direction pending implementation and integration/concurrency validation in Phase 1/2 (`ADR-006`, `ADR-009`, `ADR-010`, `ADR-011`).
- **`Deferred`:** Decision intentionally postponed with no active baseline selected yet (none currently deferred).
- **Rejected Alternatives:** Evaluated and documented inside each ADR's _Alternatives Considered_ section (e.g., microservices from day one, MongoDB, active-record routes, treating payment timeouts as immediate failures, Redis-as-authoritative-inventory).

## ADR Index

| ID          | Title                                                   |  Status  | Promotion / Evidence Criteria                                                       | File                                                                                                         |
| :---------- | :------------------------------------------------------ | :------: | :---------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| **ADR-001** | TypeScript as the primary development language          | Accepted | Verified via strict TS workspace checks (`typecheck`, `lint`)                       | [ADR-001-typescript-primary-language.md](ADR-001-typescript-primary-language.md)                             |
| **ADR-002** | Modular monolith architecture                           | Accepted | Verified via workspace DAG and module boundary specifications                       | [ADR-002-modular-monolith-architecture.md](ADR-002-modular-monolith-architecture.md)                         |
| **ADR-003** | Next.js and React application architecture              | Accepted | Settled frontend architecture (`apps/storefront`, `apps/operations`)                | [ADR-003-nextjs-react-frontend-architecture.md](ADR-003-nextjs-react-frontend-architecture.md)               |
| **ADR-004** | Fastify backend architecture                            | Accepted | Settled REST API framework (`apps/api`)                                             | [ADR-004-fastify-backend-architecture.md](ADR-004-fastify-backend-architecture.md)                           |
| **ADR-005** | PostgreSQL as the primary database                      | Accepted | Local PostgreSQL 16 service verified in Docker Compose                              | [ADR-005-postgresql-primary-database.md](ADR-005-postgresql-primary-database.md)                             |
| **ADR-006** | Prisma ORM and migration strategy                       | Proposed | Validate interactive `$transaction` + `$queryRaw` row locking in Phase 1/2          | [ADR-006-prisma-orm-migration-strategy.md](ADR-006-prisma-orm-migration-strategy.md)                         |
| **ADR-007** | Repository and clean architecture boundaries            | Accepted | Enforced by package dependency matrix and workspace manifests                       | [ADR-007-repository-clean-architecture-boundaries.md](ADR-007-repository-clean-architecture-boundaries.md)   |
| **ADR-008** | Payment adapter and simulated provider strategy         | Accepted | Settled local simulation boundary (zero real charges or raw card storage)           | [ADR-008-payment-adapter-simulated-provider.md](ADR-008-payment-adapter-simulated-provider.md)               |
| **ADR-009** | Inventory reservation and concurrency control           | Proposed | Validate `SELECT ... FOR UPDATE` & TTL expiry in concurrent `tests/integration/`    | [ADR-009-inventory-reservation-concurrency-control.md](ADR-009-inventory-reservation-concurrency-control.md) |
| **ADR-010** | Order and payment state management                      | Proposed | Validate state machines & timeout reconciliation worker in `tests/integration/`     | [ADR-010-order-payment-state-management.md](ADR-010-order-payment-state-management.md)                       |
| **ADR-011** | Redis caching and BullMQ background jobs                | Proposed | Validate cache invalidation, Redis outage fallback, and DLQ in `tests/integration/` | [ADR-011-redis-caching-bullmq-jobs.md](ADR-011-redis-caching-bullmq-jobs.md)                                 |
| **ADR-012** | Independent CommerceX implementation versus native SFCC | Accepted | Foundational project constraint documented in `commercex-vs-sfcc.md`                | [ADR-012-independent-commercex-vs-native-sfcc.md](ADR-012-independent-commercex-vs-native-sfcc.md)           |
