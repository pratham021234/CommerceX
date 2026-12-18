# CommerceX Package Boundaries & Dependency Rules

This document governs workspace boundaries across `apps/` and `packages/` to prevent architectural erosion, circular dependencies, and accidental coupling between UI, backend infrastructure, and pure domain logic.

---

## 1. Workspace Responsibilities

### Applications (`apps/`)

| Workspace | Responsibility | Allowed Runtime Dependencies |
| :--- | :--- | :--- |
| `apps/storefront` | Customer-facing Next.js/React web application (discovery, PDP, cart, checkout, customer account). | React, Next.js, browser fetch client calling `/api/v1`, `packages/contracts`, `packages/shared`, `packages/config`. |
| `apps/operations` | Internal Operations Console Next.js/React web application (catalog, pricing, promotions, inventory, orders, RBAC, audit UI). | React, Next.js, browser fetch client calling `/api/v1`, `packages/contracts`, `packages/shared`, `packages/config`. |
| `apps/api` | Fastify REST API server, BullMQ background workers, Prisma persistence, Redis cache, and composition root wiring domain modules to infrastructure adapters. | Fastify, Prisma, PostgreSQL driver, Redis, BullMQ, Zod, Pino, `packages/domain`, `packages/contracts`, `packages/shared`, `packages/config`. |

### Shared Packages (`packages/`)

| Package | Responsibility | Strictly Prohibited |
| :--- | :--- | :--- |
| `packages/domain` | Pure business entities, value objects (`Money`, `Quantity`, `SkuCode`), domain policies, state machines, domain errors, domain events, and port interfaces. | React, Next.js, Fastify, Prisma, `pg`, Redis, BullMQ, HTTP/DOM globals, environment variable reads. |
| `packages/contracts` | Versioned `/api/v1` Zod request/response schemas, TypeScript DTO types inferred from Zod, standard error envelope types, pagination schemas. | Prisma models/types, database column names, SQL details, business calculation logic, React components. |
| `packages/shared` | Pure, domain-agnostic, framework-agnostic primitives (e.g., `Result`/error base types, correlation ID helpers, safe string/date utilities, currency minor-unit metadata). | Becoming a dumping ground for business rules, ORM helpers, React hooks, or Fastify plugins. |
| `packages/config` | Shared TypeScript base configs (`tsconfig`), ESLint presets, Prettier rules, and environment schema validation helpers. | Business logic, persistence code, UI components. |
| `packages/test-utils` | Deterministic test factories, fixture builders, in-memory port stubs (mock payment/shipping/tax/email/search), and test clock helpers. | Production runtime inclusion in `apps/*` bundles. |

---

## 2. Dependency Direction Diagram

```mermaid
flowchart TB
    SF["apps/storefront\n(Next.js UI)"]
    OPS["apps/operations\n(Next.js UI)"]
    API["apps/api\n(Fastify + Prisma + Redis + BullMQ)"]

    CTR["packages/contracts\n(Zod DTOs & API Schemas)"]
    DOM["packages/domain\n(Pure Entities, Rules & Ports)"]
    SHD["packages/shared\n(Minimal Pure Primitives)"]
    CFG["packages/config\n(TS / Lint / Env Config)"]
    TST["packages/test-utils\n(Test Factories & Stubs - devOnly)"]

    SF --> CTR
    SF --> SHD
    SF --> CFG

    OPS --> CTR
    OPS --> SHD
    OPS --> CFG

    API --> DOM
    API --> CTR
    API --> SHD
    API --> CFG

    DOM --> SHD
    DOM --> CFG
    CTR --> SHD
    CTR --> CFG
    SHD --> CFG

    TST -.->|"devDependencies only"| DOM
    TST -.->|"devDependencies only"| CTR
    TST -.->|"devDependencies only"| SHD

    SF -.->|"HTTP /api/v1 ONLY"| API
    OPS -.->|"HTTP /api/v1 ONLY"| API
```

---

## 3. Dependency Matrix

Legend: **Allowed** (runtime import permitted), **Dev Only** (permitted in `devDependencies` / tests only), **Forbidden** (strictly prohibited; must be blocked by TypeScript project references and ESLint boundary rules).

| Consumer \ Target | `apps/api` | `apps/storefront` | `apps/operations` | `packages/domain` | `packages/contracts` | `packages/shared` | `packages/config` | `packages/test-utils` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`apps/storefront`** | Forbidden (HTTP only) | — | Forbidden | Forbidden | **Allowed** | **Allowed** | **Allowed** | **Dev Only** |
| **`apps/operations`** | Forbidden (HTTP only) | Forbidden | — | Forbidden | **Allowed** | **Allowed** | **Allowed** | **Dev Only** |
| **`apps/api`** | — | Forbidden | Forbidden | **Allowed** | **Allowed** | **Allowed** | **Allowed** | **Dev Only** |
| **`packages/domain`** | Forbidden | Forbidden | Forbidden | — | Forbidden | **Allowed** | **Allowed** | Forbidden |
| **`packages/contracts`** | Forbidden | Forbidden | Forbidden | Forbidden | — | **Allowed** | **Allowed** | Forbidden |
| **`packages/shared`** | Forbidden | Forbidden | Forbidden | Forbidden | Forbidden | — | **Allowed** | Forbidden |
| **`packages/config`** | Forbidden | Forbidden | Forbidden | Forbidden | Forbidden | Forbidden | — | Forbidden |
| **`packages/test-utils`** | Forbidden | Forbidden | Forbidden | **Dev Only** | **Dev Only** | **Dev Only** | **Dev Only** | — |

---

## 4. Non-Negotiable Boundary Rules

1. **API-Exclusive Database Access:** `apps/api` is the **only** workspace permitted to import PrismaClient, execute SQL queries, or connect to PostgreSQL and Redis.
2. **No Frontend Backend Coupling:** `apps/storefront` and `apps/operations` must never import from `apps/api` or `packages/domain` infrastructure. All communication crosses the `/api/v1` HTTP boundary typed via `packages/contracts`.
3. **Pure Domain Core:** `packages/domain` must remain 100% free of React, Next.js, Fastify, Prisma, Redis, and BullMQ imports so domain invariants can be executed in sub-millisecond Vitest unit tests with zero I/O.
4. **No Circular Dependencies:** The dependency graph is a strict Directed Acyclic Graph (DAG): `apps -> packages/{domain,contracts} -> packages/shared -> packages/config`.
5. **Anti-Dumping-Ground Rule for `packages/shared`:** Any helper involving commerce concepts (e.g., tax rounding rules, cart item limits, SKU formatting) belongs in `packages/domain`, never in `packages/shared`.
6. **Automated Enforcement (Planned in Phase 1):** Enforce these boundaries via TypeScript `tsconfig` project references (`composite: true`) and ESLint import restriction rules (`no-restricted-imports` / boundary plugin) in CI.
