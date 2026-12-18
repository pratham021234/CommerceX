# 02 — System Architecture

This section defines the technical architecture, module boundaries, consistency guarantees, security controls, and operational blueprints for **CommerceX**.

## Architecture Documents

- [System Architecture](system-architecture.md) — Modular monolith design, three-application topology, technology stack rationale, and system/container diagrams.
- [Domain Architecture](domain-architecture.md) — All 20 bounded domain modules, internal Clean Architecture layers, design patterns, invariants, and interactions.
- [Package Boundaries](package-boundaries.md) — Workspace responsibilities (`apps/*`, `packages/*`), import rules, and dependency matrix.
- [Data Architecture](data-architecture.md) — PostgreSQL ownership, minor-unit monetary storage, inventory locking sequence, and transaction boundaries.
- [API Architecture](api-architecture.md) — `/api/v1` REST conventions, Zod validation, standard error envelope, idempotency, and representative endpoint groups.
- [Integration Architecture](integration-architecture.md) — Domain provider ports, local simulators, checkout & payment timeout reconciliation sequences, and BullMQ queues.
- [Security Architecture](security-architecture.md) — Customer/operations separation, RBAC matrix, HTTP-only cookie sessions, BOLA/IDOR defenses, and audit logging.
- [Caching and Performance](caching-and-performance.md) — Authoritative vs. cacheable data, customer isolation, invalidation, Redis outage behavior, and future targets.
- [Testing Architecture](testing-architecture.md) — Test pyramid, determinism strategy, and mandatory high-value commerce failure/concurrency scenarios.
- [Observability Architecture](observability-architecture.md) — Structured Pino logging, request/correlation IDs, health checks, and checkout tracing workflow.
