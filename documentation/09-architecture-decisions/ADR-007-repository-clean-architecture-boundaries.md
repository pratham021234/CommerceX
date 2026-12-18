# ADR-007: Repository and Clean Architecture Boundaries

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

Commerce business logic (pricing calculations, promotion stackability, order state transitions, inventory invariants) often rots quickly when entangled with Fastify request objects, Prisma models, or React UI state.

## Decision

Enforce Clean / Hexagonal Architecture boundaries inside domain modules (`domain/`, `application/`, `infrastructure/`, `presentation/`) and workspace packages (`packages/domain` isolated from `apps/api` infrastructure). Business logic depends exclusively on repository and provider **Port** interfaces; Prisma repositories and mock provider adapters implement those ports via Dependency Inversion.

## Alternatives Considered

1. **Active Record / Prisma-Directly-in-Routes:** Faster initial prototyping, but couples HTTP validation, SQL schemas, and business rules tightly together and forces real DB connections for unit tests.
2. **Strict Microservice-Style Event Sourcing Everywhere:** Unnecessary complexity for standard catalog, customer, and merchandising CRUD modules.

## Advantages

- Domain invariants (`Money`, `OrderStateMachine`, `PromotionEvaluator`) run in sub-millisecond unit tests with zero database or network dependencies.
- Infrastructure adapters (e.g., `PostgresSearchAdapter`, `MockPaymentAdapter`) are swappable without editing business rules.
- Simple CRUD modules can omit redundant ceremonial layers while still respecting package import boundaries.

## Disadvantages and Trade-offs

- Requires explicit mapping between Prisma persistence models and `packages/domain` entities inside infrastructure repositories.

## Consequences

- Workspace lint rules and TypeScript project references will forbid importing Prisma, Fastify, React, or Redis inside `packages/domain`.

## Related Architecture Documents

- [Domain Architecture](../02-architecture/domain-architecture.md)
- [Package Boundaries](../02-architecture/package-boundaries.md)
- [Engineering Standards](../04-engineering-standards/engineering-standards.md)
