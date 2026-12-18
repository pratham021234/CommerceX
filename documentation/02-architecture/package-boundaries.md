# CommerceX Package Boundaries & Dependency Rules

This document governs workspace boundaries across `apps/` and `packages/` to prevent architectural erosion, circular dependencies, and accidental coupling between UI, backend infrastructure, and pure domain logic.

---

## 1. Workspace Responsibilities

### Applications (`apps/`)

| Workspace         | Responsibility                                                                                                                                              | Allowed Runtime Dependencies                                                                                                                 |
| :---------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/storefront` | Customer-facing Next.js/React web application (discovery, PDP, cart, checkout, customer account).                                                           | React, Next.js, browser fetch client calling `/api/v1`, `packages/ui`, `packages/contracts`, `packages/shared`, `packages/config`.           |
| `apps/operations` | Internal Operations Console Next.js/React web application (catalog, pricing, promotions, inventory, orders, RBAC, audit UI).                                | React, Next.js, browser fetch client calling `/api/v1`, `packages/ui`, `packages/contracts`, `packages/shared`, `packages/config`.           |
| `apps/api`        | Fastify REST API server, BullMQ background workers, Prisma persistence, Redis cache, and composition root wiring domain modules to infrastructure adapters. | Fastify, Prisma, PostgreSQL driver, Redis, BullMQ, Zod, Pino, `packages/domain`, `packages/contracts`, `packages/shared`, `packages/config`. |

### Shared Packages (`packages/`)

| Package               | Responsibility                                                                                                                                                            | Strictly Prohibited                                                                                                      |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------- |
| `packages/domain`     | Pure business entities, value objects (`Money`, `Quantity`, `SkuCode`), domain policies, state machines, domain errors, domain events, and port interfaces.               | `@commercex/config`, React, Next.js, Fastify, Prisma, `pg`, Redis, BullMQ, HTTP/DOM globals, environment variable reads. |
| `packages/contracts`  | Versioned `/api/v1` Zod request/response schemas, TypeScript DTO types inferred from Zod, standard error envelope types, pagination schemas.                              | Prisma models/types, database column names, SQL details, business calculation logic, React components.                   |
| `packages/shared`     | Pure, domain-agnostic, framework-agnostic primitives (e.g., `Result`/error base types, correlation ID helpers, safe string/date utilities, currency minor-unit metadata). | Becoming a dumping ground for business rules, ORM helpers, React hooks, or Fastify plugins.                              |
| `packages/config`     | Shared TypeScript base configs (`tsconfig`), ESLint presets, Prettier rules, and environment schema validation helpers.                                                   | Business logic, persistence code, UI components.                                                                         |
| `packages/ui`         | Shared presentation-only design tokens, CSS themes, and WCAG 2.2 AA React UI primitives consumed by Storefront and Operations.                                            | Domain logic, API/HTTP fetching, environment secrets, business state, or application-specific pages.                     |
| `packages/test-utils` | Deterministic test factories, fixture builders, in-memory port stubs (mock payment/shipping/tax/email/search), and test clock helpers.                                    | Production runtime inclusion in `apps/*` bundles.                                                                        |

---

## 2. Dependency Direction Diagram

```mermaid
flowchart TB
    SF["apps/storefront\n(Next.js UI)"]
    OPS["apps/operations\n(Next.js UI)"]
    API["apps/api\n(Fastify + Prisma + Redis + BullMQ)"]

    CTR["packages/contracts\n(Zod DTOs & API Schemas)"]
    UI["packages/ui\n(Design Tokens & React Primitives)"]
    DOM["packages/domain\n(Pure Entities, Rules & Ports)"]
    SHD["packages/shared\n(Minimal Pure Primitives)"]
    CFG["packages/config\n(TS / Lint / Env Config)"]
    TST["packages/test-utils\n(Test Factories & Stubs - devOnly)"]

    SF --> UI
    SF --> CTR
    SF --> SHD
    SF --> CFG

    OPS --> UI
    OPS --> CTR
    OPS --> SHD
    OPS --> CFG

    API --> DOM
    API --> CTR
    API --> SHD
    API --> CFG

    UI --> SHD
    DOM --> SHD
    CTR --> SHD

    TST -.->|"devDependencies only"| DOM
    TST -.->|"devDependencies only"| CTR
    TST -.->|"devDependencies only"| SHD

    SF -.->|"HTTP /api/v1 ONLY"| API
    OPS -.->|"HTTP /api/v1 ONLY"| API
```

---

## 3. Dependency Matrix

Legend: **Allowed** (runtime import permitted), **Dev Only** (permitted in `devDependencies` / tests only), **Forbidden** (strictly prohibited; must be blocked by TypeScript project references and ESLint boundary rules).

| Consumer \ Target         |      `apps/api`       | `apps/storefront` | `apps/operations` | `packages/ui` | `packages/domain` | `packages/contracts` | `packages/shared` | `packages/config` | `packages/test-utils` |
| :------------------------ | :-------------------: | :---------------: | :---------------: | :-----------: | :---------------: | :------------------: | :---------------: | :---------------: | :-------------------: |
| **`apps/storefront`**     | Forbidden (HTTP only) |         —         |     Forbidden     |  **Allowed**  |     Forbidden     |     **Allowed**      |    **Allowed**    |    **Allowed**    |     **Dev Only**      |
| **`apps/operations`**     | Forbidden (HTTP only) |     Forbidden     |         —         |  **Allowed**  |     Forbidden     |     **Allowed**      |    **Allowed**    |    **Allowed**    |     **Dev Only**      |
| **`apps/api`**            |           —           |     Forbidden     |     Forbidden     |   Forbidden   |    **Allowed**    |     **Allowed**      |    **Allowed**    |    **Allowed**    |     **Dev Only**      |
| **`packages/ui`**         |       Forbidden       |     Forbidden     |     Forbidden     |       —       |     Forbidden     |      Forbidden       |    **Allowed**    |     Forbidden     |       Forbidden       |
| **`packages/domain`**     |       Forbidden       |     Forbidden     |     Forbidden     |   Forbidden   |         —         |      Forbidden       |    **Allowed**    |     Forbidden     |       Forbidden       |
| **`packages/contracts`**  |       Forbidden       |     Forbidden     |     Forbidden     |   Forbidden   |     Forbidden     |          —           |    **Allowed**    |     Forbidden     |       Forbidden       |
| **`packages/shared`**     |       Forbidden       |     Forbidden     |     Forbidden     |   Forbidden   |     Forbidden     |      Forbidden       |         —         |     Forbidden     |       Forbidden       |
| **`packages/config`**     |       Forbidden       |     Forbidden     |     Forbidden     |   Forbidden   |     Forbidden     |      Forbidden       |     Forbidden     |         —         |       Forbidden       |
| **`packages/test-utils`** |       Forbidden       |     Forbidden     |     Forbidden     |   Forbidden   |   **Dev Only**    |     **Dev Only**     |   **Dev Only**    |     Forbidden     |           —           |

---

## 4. Non-Negotiable Boundary Rules

1. **API-Exclusive Database Access:** `apps/api` is the **only** workspace permitted to import PrismaClient, execute SQL queries, or connect to PostgreSQL and Redis.
2. **No Frontend Backend Coupling:** `apps/storefront` and `apps/operations` must never import from `apps/api` or `packages/domain` infrastructure. All communication crosses the `/api/v1` HTTP boundary typed via `packages/contracts`.
3. **Pure Domain Core & No `process.env` Reads:** `packages/domain` may depend **only** on `packages/shared`. It must **never** depend on `packages/config`, React, Next.js, Fastify, Prisma, Redis, or BullMQ, and must never read `process.env` directly. Environment configuration is resolved at application composition boundaries and passed into infrastructure adapters via Dependency Injection.
4. **No Circular Dependencies:** The dependency graph is a strict Directed Acyclic Graph (DAG): `apps -> {ui, domain, contracts, config} -> shared` (with `apps/api` forbidden from importing `packages/ui`, and `test-utils` dev-only on `{domain, contracts, shared}`).
5. **Anti-Dumping-Ground Rule for `packages/shared`:** Any helper involving commerce concepts (e.g., tax rounding rules, cart item limits, SKU formatting) belongs in `packages/domain`, never in `packages/shared`.
6. **Automated Enforcement:** Workspace manifests (`workspace:*`) and TypeScript `tsconfig` project references enforce the DAG today, with ESLint boundary rules planned as modules expand.
