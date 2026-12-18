# ADR-002: Modular Monolith Architecture

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

CommerceX models 20 interrelated commerce domains (catalogue, pricing, promotions, inventory, cart, checkout, orders, payments, returns, RBAC, audit). The platform must run completely locally on a developer machine while demonstrating enterprise-grade domain boundaries and transactional consistency.

## Decision

Adopt a **modular monolith** architecture for the backend (`apps/api` + `packages/domain`) paired with two decoupled frontend applications (`apps/storefront` and `apps/operations`), backed by a single primary PostgreSQL database.

## Alternatives Considered

1. **Microservices from Day One:** Independent services per domain (Catalog Service, Inventory Service, Order Service). Rejected due to distributed transaction overhead (sagas/2PC), local Docker resource bloat, and premature network boundaries.
2. **Unstructured Layered Monolith:** Single flat `services/` and `models/` folder. Rejected because cross-domain coupling erodes boundaries and makes future extraction or testing difficult.

## Advantages

- Checkout spans cart, pricing, promotions, inventory reservation, and order creation inside a single ACID PostgreSQL transaction.
- Fast in-process module calls with zero network serialization overhead between internal modules.
- Simple local developer startup and deterministic end-to-end integration testing.

## Disadvantages and Trade-offs

- All backend modules share one Node.js runtime failure domain and scale together vertically/horizontally unless workers are split.
- Requires strict discipline (lint rules, package boundaries, no cross-module table joins for writes) to prevent the monolith from becoming tangled.

## Consequences

- Cross-module collaboration inside `apps/api` uses explicit application facades/ports.
- Future extraction of high-volume or async capabilities (e.g., Search or Notifications) remains straightforward via existing `SearchPort` and outbox patterns.

## Related Architecture Documents

- [System Architecture](../02-architecture/system-architecture.md)
- [Domain Architecture](../02-architecture/domain-architecture.md)
- [Package Boundaries](../02-architecture/package-boundaries.md)
