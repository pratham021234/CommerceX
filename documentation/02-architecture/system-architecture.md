# CommerceX System Architecture

> **Positioning Notice:** CommerceX is an independently developed B2C commerce engineering platform. It is not an official Salesforce product, has not been deployed on Salesforce B2C Commerce, and uses no SFCC runtime or credentials.

---

## 1. Architectural Style: Modular Monolith

CommerceX adopts a **modular monolith** architecture hosted inside a single TypeScript monorepo (`apps/` and `packages/`).

### What a Modular Monolith Means in CommerceX

- **Single Backend Runtime (`apps/api`):** All 20 commerce domain capabilities execute inside one cohesive Fastify application process (paired with BullMQ background worker execution), backed by a primary PostgreSQL database and Redis for transient infrastructure state.
- **Strict Logical Boundaries:** Inside the monolith, business domains (Catalogue, Pricing, Promotions, Inventory, Cart, Checkout, Orders, Payment, etc.) are isolated into well-defined internal modules and shared domain packages with explicit public application/port boundaries.
- **Logical Data Ownership:** Although deployed on a single PostgreSQL instance, each module owns its tables and invariants. Cross-module operations never reach directly into another module's persistence tables; they invoke explicit application use cases or domain ports.

### Why Modular Monolith Over Microservices at This Stage

1. **Transactional Integrity Across Commerce Flows:** Checkout requires atomic coordination across cart validation, pricing recalculation, promotion usage limits, inventory reservation, and order creation. A single ACID PostgreSQL transaction avoids premature distributed sagas and two-phase commit complexity.
2. **Local Portability & Zero Ops Tax:** The project must run reliably on a single developer workstation via Docker Compose without Kubernetes, service meshes, distributed tracing collectors, or multi-repo CI orchestration.
3. **Refactoring Velocity:** Module boundaries can be refined quickly using TypeScript compiler checks and workspace lint boundaries before any physical network splits harden early assumptions.
4. **Future Service Extraction Path:** Because modules communicate through application interfaces, domain events, and ports rather than shared mutable state or cross-domain SQL joins, high-throughput capabilities (e.g., Search, Notifications, or Catalog Indexing) can be extracted into standalone workers or services later without rewriting domain logic.

---

## 2. System Context Diagram

```mermaid
flowchart LR
    Shopper["Customer (Browser)"]
    Operator["Operations Staff (Browser)"]

    subgraph CommerceX["CommerceX Platform (Local / Docker Compose)"]
        Storefront["Storefront App (apps/storefront)"]
        OpsConsole["Operations Console (apps/operations)"]
        API["Commerce API & Workers (apps/api)"]
        PG[("PostgreSQL (Source of Truth)")]
        Redis[("Redis (Cache & BullMQ Queues)")]
    end

    subgraph Simulators["Local Simulated External Providers (Port Adapters)"]
        PaySim["Simulated Payment Gateway"]
        ShipSim["Simulated Shipping Provider"]
        TaxSim["Simulated Tax Provider"]
        MailSim["Simulated Email / Outbox Sink"]
    end

    Shopper -->|"HTTPS / Browser UI"| Storefront
    Operator -->|"HTTPS / Browser UI"| OpsConsole
    Storefront -->|"REST /api/v1 (HTTP-only Cookie)"| API
    OpsConsole -->|"REST /api/v1 (HTTP-only Cookie + RBAC)"| API
    API -->|"ACID SQL / Prisma"| PG
    API -->|"Cache & Job Queues"| Redis
    API -->|"PaymentProviderPort"| PaySim
    API -->|"ShippingProviderPort"| ShipSim
    API -->|"TaxProviderPort"| TaxSim
    API -->|"EmailProviderPort"| MailSim
```

---

## 3. Application and Container Architecture

```mermaid
flowchart TB
    subgraph ClientTier["Client & BFF Tier"]
        SF["apps/storefront\n(Next.js + React + TypeScript)"]
        OPS["apps/operations\n(Next.js + React + TypeScript)"]
    end

    subgraph ApiTier["Backend Runtime Tier (apps/api)"]
        Fastify["Fastify HTTP Server\n(/api/v1, Zod Validation, Auth/RBAC, OpenAPI)"]
        AppLayer["Application Layer\n(Use Cases, Orchestration, Ports)"]
        DomainLayer["Domain Layer (packages/domain)\n(Entities, Value Objects, Policies, State Machines)"]
        InfraLayer["Infrastructure Adapters\n(Prisma Repositories, Redis Cache, Provider Simulators)"]
        Worker["BullMQ Worker Process\n(Outbox Email, Reservation Expiry, Payment Reconciliation)"]
    end

    subgraph DataTier["Persistence & Messaging Tier"]
        PG[("PostgreSQL\nPrimary Transactional Store & Full-Text Search")]
        Redis[("Redis\nEphemeral Cache, Rate Limits & BullMQ")]
    end

    SF -->|"REST /api/v1"| Fastify
    OPS -->|"REST /api/v1"| Fastify
    Fastify --> AppLayer
    AppLayer --> DomainLayer
    AppLayer --> InfraLayer
    Worker --> AppLayer
    InfraLayer --> PG
    InfraLayer --> Redis
```

---

## 4. Independent Applications

### A. Storefront — `apps/storefront`

- **Technology:** Next.js (App Router), React, TypeScript, CSS Modules / SCSS, accessible component primitives.
- **Responsibilities:**
  - Customer-facing retail shopping experience.
  - Product discovery, category navigation, and keyword/faceted search.
  - Product detail pages (PDP) with master/variant selection and availability display.
  - Wishlist, persistent cart, and multi-step checkout UI.
  - Customer registration, authentication, profile, order history, and return requests.
  - Responsive, keyboard-navigable, WCAG-conscious UI.
- **Strict Constraints:** Consumes only `apps/api` over `/api/v1`. Never accesses PostgreSQL, Redis, or `packages/domain` internal infrastructure directly.

### B. Operations Console — `apps/operations`

- **Technology:** Next.js, React, TypeScript, CSS Modules / SCSS.
- **Responsibilities:**
  - Internal commerce management workflows inspired by enterprise administration consoles (**not** Salesforce Business Manager).
  - Product, variant, and category/merchandising management.
  - Price book and promotional campaign/coupon management.
  - Inventory adjustments, safety stock, and reservation visibility.
  - Order lifecycle management, return approvals, and simulated refund triggers.
  - Customer support lookup, CMS content blocks, operator user/role management, and audit log inspection.
- **Strict Constraints:** Consumes only `apps/api` over `/api/v1` with operator-scoped HTTP-only session cookies and server-enforced RBAC. UI role checks are purely cosmetic; authorization is enforced strictly by `apps/api`.

### C. API & Background Workers — `apps/api`

- **Technology:** Node.js LTS, TypeScript, Fastify, Zod, Prisma ORM, BullMQ, Pino structured logging.
- **Responsibilities:**
  - Expose versioned REST endpoints under `/api/v1` for both Storefront and Operations Console.
  - Enforce authentication, RBAC, resource ownership (BOLA/IDOR defense), rate limiting, and Zod schema validation.
  - Execute application use cases, pricing/promotion evaluation, atomic inventory reservation, and checkout orchestration.
  - Own PostgreSQL persistence, migrations, and Redis/BullMQ caching and background jobs.
  - Isolate simulated payment, shipping, tax, email, and search providers behind domain ports.
  - Emit structured logs with correlation/request IDs and maintain immutable audit records.

---

## 5. Proposed Technology Stack and Rationale

| Layer                       | Choice                                                                       | Rationale                                                                                                                                               | Key Trade-off                                                                                                         |
| :-------------------------- | :--------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------- |
| **Language**                | TypeScript (strict)                                                          | End-to-end type safety across domain, API contracts, and React UIs; catches invariant mismatches at compile time.                                       | Compilation step and strict typing discipline required.                                                               |
| **Frontend**                | Next.js + React + CSS Modules / SCSS                                         | Industry-standard React SSR/CSR hybrid with strong routing, SEO-friendly storefront rendering, and scoped styling without runtime CSS overhead.         | Next.js App Router caching requires care so personalized cart/auth pages are never statically cached.                 |
| **Backend**                 | Fastify (Node.js)                                                            | Low overhead, first-class TypeScript support, encapsulation via plugins, schema-friendly validation, built-in `fastify.inject()` testing, Pino logging. | Smaller ecosystem than Express, though Fastify's plugin architecture fits modular monoliths better.                   |
| **Validation**              | Zod                                                                          | Runtime schema parsing at HTTP, env, and webhook boundaries with automatic TypeScript inference and OpenAPI schema generation support.                  | Slight runtime parsing cost at edges (negligible vs DB I/O).                                                          |
| **Primary DB**              | PostgreSQL                                                                   | ACID transactions, row-level locking (`SELECT ... FOR UPDATE`), constraints, JSONB support, and built-in full-text search.                              | Requires careful migration and indexing discipline.                                                                   |
| **ORM**                     | Prisma                                                                       | Type-safe schema-driven queries, explicit versioned SQL migrations, clean transaction API (`$transaction`).                                             | Complex locking/FTS queries may use parameterized `$queryRaw` inside repository implementations.                      |
| **Monetary Representation** | Integer minor units (`bigint` / `int` cents) + explicit `Money` value object | Eliminates IEEE-754 floating-point rounding errors (e.g., `0.1 + 0.2 !== 0.3`).                                                                         | Requires explicit currency minor-unit scaling metadata (`USD: 2`, `JPY: 0`).                                          |
| **Cache & Queues**          | Redis + BullMQ                                                               | Fast ephemeral caching, distributed rate limiting, and reliable background job retries/backoff without adding RabbitMQ/Kafka.                           | Redis is non-authoritative; Postgres remains source of truth.                                                         |
| **Search (Initial)**        | PostgreSQL Full-Text Search behind `SearchPort`                              | Zero extra container footprint initially while keeping domain decoupled for future OpenSearch/Algolia/Meilisearch swap.                                 | Less advanced typo tolerance and faceting than dedicated search engines.                                              |
| **Testing**                 | Vitest + `fastify.inject()` + Playwright                                     | Fast native ESM/TS test runner, fast in-process HTTP integration tests, and real-browser E2E coverage.                                                  | Requires discipline to maintain test data isolation across suites.                                                    |
| **Quality & Ops**           | ESLint, Prettier, Docker Compose, GitHub Actions, OpenAPI                    | Reproducible local stack, automated quality gates, and machine-readable API contracts.                                                                  | ESLint, Prettier, Docker Compose, and CI workflow setup completed in Phase 0; OpenAPI runtime generation in Phase 1+. |

---

## 6. Module Communication & Dependency Direction

1. **Synchronous In-Process Calls:** `apps/api` presentation controllers call application use cases (`execute(...)`). Cross-module coordination inside `apps/api` (e.g., Checkout calling Inventory reservation and Pricing calculation) goes through defined module application facades or ports, never direct table queries across module boundaries.
2. **Domain Events (In-Process + Transactional Outbox):** State changes (e.g., `OrderPlaced`, `OrderCancelled`, `InventoryAdjusted`) publish domain events. Side effects like sending confirmation emails or updating search projections enqueue BullMQ jobs via a transactional outbox pattern so database state and side effects stay consistent.
3. **Dependency Direction:** `Presentation -> Application -> Domain <- Infrastructure`. Infrastructure implements interfaces (`Ports`) defined by the Application/Domain layers.

---

## 7. Future Extraction Path

While CommerceX intentionally avoids microservices now, its boundaries preserve clean extraction seams if scale ever warranted it:

- **Search:** Already isolated behind `SearchPort`; indexing can move to an async BullMQ consumer feeding a dedicated search cluster.
- **Notifications:** Already decoupled via an email outbox table and BullMQ worker.
- **Catalog / Read Scaling:** Read models can be cached or replicated independently because write models own canonical mutations.

---

## 8. Related Documentation

- [Domain Architecture](domain-architecture.md)
- [Package Boundaries](package-boundaries.md)
- [Data Architecture](data-architecture.md)
- [API Architecture](api-architecture.md)
- [Integration Architecture](integration-architecture.md)
- [Security Architecture](security-architecture.md)
- [Caching and Performance](caching-and-performance.md)
- [Testing Architecture](testing-architecture.md)
- [Observability Architecture](observability-architecture.md)
- [Architecture Decision Records](../09-architecture-decisions/README.md)
