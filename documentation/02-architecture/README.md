# 02 — System Architecture

This section defines the technical architecture, module boundaries, commerce invariants, traceability, security controls, and operational blueprints for **CommerceX**.

## Architecture Documents

- [System Architecture](system-architecture.md) — Modular monolith design, three-application topology, technology stack rationale, and system/container diagrams.
- [Domain Architecture](domain-architecture.md) — All 20 bounded domain modules, internal Clean Architecture layers, design patterns, order state machine, and cross-module matrix.
- [Package Boundaries](package-boundaries.md) — Workspace responsibilities (`apps/*`, `packages/*`), import rules, and dependency matrix.
- [Data Architecture](data-architecture.md) — PostgreSQL ownership, minor-unit monetary storage, inventory locking & cart merge sequences, and transaction boundaries.
- [Commerce Invariants](commerce-invariants.md) — Non-negotiable rules across pricing, inventory, promotions, cart/checkout, payment, orders, caching, and security with required test evidence.
- [Implementation Traceability Matrix](implementation-traceability.md) — Requirement-to-module, ADR, test, and verified status mapping.
- [API Architecture](api-architecture.md) — `/api/v1` REST conventions, request lifecycle diagram, Zod validation, standard error envelope, and representative endpoint groups.
- [Integration Architecture](integration-architecture.md) — Domain provider ports, local simulators, checkout & payment reconciliation sequences, and BullMQ/outbox flow.
- [Security Architecture](security-architecture.md) — Customer/operations separation, RBAC matrix, HTTP-only cookie sessions, BOLA/IDOR defenses, and audit logging.
- [Caching and Performance](caching-and-performance.md) — Authoritative vs. cacheable data, customer isolation, invalidation, Redis outage behavior, and future targets.
- [Testing Architecture](testing-architecture.md) — Test pyramid, determinism strategy, and mandatory high-value commerce failure/concurrency scenarios.
- [Observability Architecture](observability-architecture.md) — Structured Pino logging, request/correlation IDs, health checks, and checkout tracing workflow.
- [Routing and Navigation Architecture](routing-and-navigation.md) — Storefront and Operations App Router route maps, centralized navigation configs, breadcrumbs, responsive menus, and future auth boundaries.
