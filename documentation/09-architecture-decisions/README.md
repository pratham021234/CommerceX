# 09 — Architecture Decision Records (ADRs)

This directory stores immutable Architecture Decision Records documenting significant technical choices, evaluated alternatives, and trade-offs across **CommerceX**.

- **`Accepted`:** Settled architectural baseline for the project.
- **`Proposed`:** Architectural design selected as baseline, pending implementation and integration/performance validation in subsequent phases.

## ADR Index

| ID          | Title                                                   |  Status  | File                                                                                                         |
| :---------- | :------------------------------------------------------ | :------: | :----------------------------------------------------------------------------------------------------------- |
| **ADR-001** | TypeScript as the primary development language          | Accepted | [ADR-001-typescript-primary-language.md](ADR-001-typescript-primary-language.md)                             |
| **ADR-002** | Modular monolith architecture                           | Accepted | [ADR-002-modular-monolith-architecture.md](ADR-002-modular-monolith-architecture.md)                         |
| **ADR-003** | Next.js and React application architecture              | Accepted | [ADR-003-nextjs-react-frontend-architecture.md](ADR-003-nextjs-react-frontend-architecture.md)               |
| **ADR-004** | Fastify backend architecture                            | Accepted | [ADR-004-fastify-backend-architecture.md](ADR-004-fastify-backend-architecture.md)                           |
| **ADR-005** | PostgreSQL as the primary database                      | Accepted | [ADR-005-postgresql-primary-database.md](ADR-005-postgresql-primary-database.md)                             |
| **ADR-006** | Prisma ORM and migration strategy                       | Proposed | [ADR-006-prisma-orm-migration-strategy.md](ADR-006-prisma-orm-migration-strategy.md)                         |
| **ADR-007** | Repository and clean architecture boundaries            | Accepted | [ADR-007-repository-clean-architecture-boundaries.md](ADR-007-repository-clean-architecture-boundaries.md)   |
| **ADR-008** | Payment adapter and simulated provider strategy         | Accepted | [ADR-008-payment-adapter-simulated-provider.md](ADR-008-payment-adapter-simulated-provider.md)               |
| **ADR-009** | Inventory reservation and concurrency control           | Proposed | [ADR-009-inventory-reservation-concurrency-control.md](ADR-009-inventory-reservation-concurrency-control.md) |
| **ADR-010** | Order and payment state management                      | Proposed | [ADR-010-order-payment-state-management.md](ADR-010-order-payment-state-management.md)                       |
| **ADR-011** | Redis caching and BullMQ background jobs                | Proposed | [ADR-011-redis-caching-bullmq-jobs.md](ADR-011-redis-caching-bullmq-jobs.md)                                 |
| **ADR-012** | Independent CommerceX implementation versus native SFCC | Accepted | [ADR-012-independent-commercex-vs-native-sfcc.md](ADR-012-independent-commercex-vs-native-sfcc.md)           |
