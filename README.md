# CommerceX

An enterprise-grade, independently developed B2C commerce engineering platform designed to model modern digital commerce architecture and Salesforce B2C Commerce (SFCC) engineering concepts in a locally runnable TypeScript monorepo.

> **Positioning Notice:** CommerceX is an independently developed commerce engineering project. It is not an official Salesforce product and has not been deployed on Salesforce B2C Commerce. Its locally implemented commerce workflows and administrative console are independent implementations inspired by commerce engineering concepts.

---

## Business Problem and Proposed Solution

### Business Problem

Modern B2C digital commerce requires tight coordination across customer-facing storefronts, catalog and merchandising hierarchies, dynamic pricing and promotions, real-time inventory allocation, multi-step checkout orchestration, order lifecycle management, and operational back-office tooling. Engineers preparing for enterprise commerce platforms—including Salesforce B2C Commerce (SFCC)—often lack access to proprietary sandboxes, Business Manager instances, or licensed developer environments to practice and demonstrate end-to-end commerce architecture, domain modeling, security controls, and quality engineering.

### Proposed Solution

CommerceX addresses this gap by providing a self-contained, locally runnable B2C commerce platform built from first principles. It separates customer storefront interactions, operations console workflows, application services, and modular domain logic behind clean architectural boundaries, while explicitly documenting how its independent local implementations map to—and differ from—native SFCC architectural concepts.

---

## Product Vision

CommerceX aims to serve as a production-style reference implementation and engineering portfolio platform demonstrating full-lifecycle B2C commerce design:

- **Customer Storefront:** Responsive shopping experience covering discovery, product detail pages, cart management, checkout, and customer account workflows.
- **Commerce Operations Console:** An independent administrative interface inspired by Business Manager workflows for catalog, pricing, promotions, inventory, order, and audit management.
- **Modular Commerce Core:** Cleanly bounded domain services and APIs supporting extensible integrations with simulated payment, shipping, and tax providers.
- **Enterprise Engineering Discipline:** Rigorous standards across automated testing, security hardening, observability, performance benchmarking, CI/CD, and architectural decision records.

See [Product Vision](documentation/01-product/product-vision.md) for detailed personas, scope, and objectives.

---

## Planned Capabilities

1. Customer storefront
2. Commerce Operations Console inspired by Business Manager workflows
3. REST API and commerce application layer
4. Modular commerce domain
5. Catalogue and merchandising
6. Product discovery and search
7. Pricing and promotions
8. Inventory management
9. Cart and checkout
10. Payment, shipping, and tax provider simulations
11. Customer authentication and authorization
12. Order and return management
13. Security and audit systems
14. Automated testing and CI/CD
15. Performance monitoring and technical documentation

---

## Planned Architecture (High-Level)

CommerceX uses a **modular monolith** architecture structured inside a TypeScript monorepo separating three independent applications and pure shared packages:

- **Storefront (`apps/storefront`):** Customer-facing Next.js/React web application (discovery, search, PDP, wishlist, cart, checkout, customer account, orders/returns) communicating exclusively with `apps/api` over `/api/v1`.
- **Operations Console (`apps/operations`):** Independent internal Next.js/React management application inspired by enterprise commerce workflows (not Salesforce Business Manager), communicating exclusively with `apps/api` under server-enforced RBAC.
- **Commerce API & Workers (`apps/api`):** Fastify REST API host (`/api/v1`), application use cases, BullMQ background workers, Prisma/PostgreSQL persistence, Redis caching, and port adapters for simulated payment, shipping, tax, email, and search providers.
- **Shared Packages (`packages/`):** Pure domain core (`packages/domain`), Zod API contracts (`packages/contracts`), minimal shared primitives (`packages/shared`), shared tooling config (`packages/config`), and deterministic test utilities (`packages/test-utils`).

### Architecture Blueprints & ADRs

- [Architecture Documentation Index](documentation/02-architecture/README.md)
  - [System Architecture](documentation/02-architecture/system-architecture.md)
  - [Domain Architecture](documentation/02-architecture/domain-architecture.md)
  - [Package Boundaries & Dependency Matrix](documentation/02-architecture/package-boundaries.md)
  - [Data Architecture](documentation/02-architecture/data-architecture.md)
  - [Commerce Invariants](documentation/02-architecture/commerce-invariants.md)
  - [Implementation Traceability Matrix](documentation/02-architecture/implementation-traceability.md)
  - [API Architecture](documentation/02-architecture/api-architecture.md)
  - [Integration & Background Processing](documentation/02-architecture/integration-architecture.md)
  - [Security Architecture](documentation/02-architecture/security-architecture.md)
  - [Caching & Performance](documentation/02-architecture/caching-and-performance.md)
  - [Testing Architecture](documentation/02-architecture/testing-architecture.md)
  - [Observability & Debugging](documentation/02-architecture/observability-architecture.md)
- [SFCC vs. CommerceX Boundary](documentation/03-sfcc-concepts/commercex-vs-sfcc.md)
- [Engineering Standards](documentation/04-engineering-standards/README.md) ([Git Workflow](documentation/04-engineering-standards/git-workflow.md), [GitHub Settings Guide](documentation/04-engineering-standards/github-repository-settings.md))
- [Local Infrastructure & Phase 0 Completion](documentation/05-infrastructure/README.md) ([Phase 0 Summary](documentation/05-infrastructure/phase-0-foundation-completion.md))
- [Architecture Decision Records (ADRs 001–012)](documentation/09-architecture-decisions/README.md)

---

## Proposed Technology Stack (Not Yet Implemented)

> **Status Note:** In Phase 1, Step 1.1, the three runnable application shells (`apps/storefront` on Next.js 16, `apps/operations` on Next.js 16, and `apps/api` on Fastify 5) plus shared Zod contracts/config validation (`packages/contracts`, `packages/config`) have been initialized. Database persistence (Prisma), Redis/BullMQ clients, authentication, and commerce features are **not** installed or implemented yet. The stack below reflects the architectural target documented in [ADRs 001–012](documentation/09-architecture-decisions/README.md).

| Layer                               | Proposed Technology                                                                                                                 |
| :---------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| Language                            | TypeScript (strict mode, `6.0.3` for typed lint compatibility) on Node.js 24 LTS (`tsconfig.base.json` initialized)                 |
| Monorepo & Tooling                  | **pnpm workspaces** (`pnpm-workspace.yaml`), **ESLint** (`eslint.config.js`), and **Prettier** (`.prettierrc.json`) initialized     |
| Frontend (Storefront & Ops Console) | **Next.js 16.5.3**, **React 19.3.1**, TypeScript, CSS Modules (shell only in Step 1.1)                                              |
| Backend API & Validation            | **Fastify 5.12.10**, **Zod 4.6.7** runtime schemas, Pino structured logging (health shell in Step 1.1; OpenAPI & `/api/v1` planned) |
| Persistence                         | PostgreSQL (authoritative store + initial full-text search behind `SearchPort`), Prisma ORM, integer minor-unit money               |
| Caching & Background Jobs           | Redis (non-authoritative cache & rate limiting) + BullMQ (outbox, reconciliation, reservation expiry)                               |
| Testing                             | Vitest + `fastify.inject()` (unit, integration, contract, security), Playwright (E2E), k6 (performance)                             |
| Containerization & CI/CD            | Docker, Docker Compose, GitHub Actions                                                                                              |
| API Testing & Docs                  | OpenAPI, Postman collections                                                                                                        |

---

## Engineering Objectives

- Enforce strict separation of concerns between presentation, application orchestration, domain rules, and infrastructure adapters.
- Apply SOLID principles, explicit error hierarchies, structured logging, and schema-based input validation across all boundaries.
- Maintain comprehensive engineering standards documented in [Engineering Standards](documentation/04-engineering-standards/engineering-standards.md).
- Record major architectural trade-offs in Architecture Decision Records (ADRs).

### Quality Verification Commands

```text
pnpm run check                  # Run format:check, lint, typecheck, typecheck:workspaces, env:test, ui:test, routes:test, homepage:test, catalogue:test, wishlist:test, and cart:test
pnpm run lint                   # Run type-aware ESLint checks across the repository
pnpm run lint:fix               # Auto-fix safe ESLint issues
pnpm run format                 # Format files with Prettier
pnpm run format:check           # Verify deterministic Prettier formatting
pnpm run typecheck              # Run root TypeScript project reference build check
pnpm run typecheck:workspaces   # Run tsc --noEmit across all 8 workspaces
pnpm run env:test               # Run automated unit tests for scripts/check-env.mjs
pnpm run ui:test                # Run @commercex/ui component and accessibility tests
pnpm run routes:test            # Run Storefront and Operations route & navigation tests
pnpm run homepage:test          # Run Storefront homepage component & content tests
pnpm run catalogue:test         # Run Storefront catalogue, search, filter, and PDP tests
pnpm run wishlist:test          # Run Storefront wishlist state, storage, and UI tests
pnpm run cart:test              # Run Storefront cart domain, minor-unit pricing, and UI tests
```

### Application Run & Build Commands

```text
pnpm run dev:storefront         # Start Storefront Next.js shell on http://127.0.0.1:3000
pnpm run dev:operations         # Start Operations Console Next.js shell on http://127.0.0.1:3001
pnpm run dev:api                # Start Fastify API shell with tsx watch on http://127.0.0.1:4000
pnpm run build:storefront       # Build Storefront production bundle
pnpm run build:operations       # Build Operations Console production bundle
pnpm run build:api              # Compile shared packages & API dist/server.js
```

See [Application Development Guide](documentation/05-infrastructure/application-development.md) for full startup, build, and troubleshooting instructions.

### Local Infrastructure Commands

```text
Copy-Item .env.example .env      # Create local non-committed environment config (if absent)
pnpm run env:check               # Validate local infrastructure variables in .env safely
pnpm run infra:config            # Validate and render resolved Docker Compose config
pnpm run infra:up                # Start local PostgreSQL & Redis containers
pnpm run infra:ps                # Inspect container status and health checks
pnpm run infra:logs              # View combined container logs
pnpm run infra:logs:postgres     # View PostgreSQL logs
pnpm run infra:logs:redis        # View Redis logs
pnpm run infra:down              # Stop containers while preserving named volumes
```

See [Local Development Environment](documentation/05-infrastructure/local-development-environment.md) and [Environment & Secrets Management](documentation/05-infrastructure/environment-and-secrets-management.md) for host vs. container ports, environment classification, secret rules, health probes, and destructive volume reset warnings (`docker compose down -v`).

> On Windows systems where PowerShell blocks `.ps1` shims, invoke `pnpm.cmd run <script>`.

---

## Testing Strategy

CommerceX plans a multi-layered testing pyramid organized under `tests/`:

- **Unit Tests (`tests/unit/`):** Isolated verification of domain entities, pricing/promotion calculators, state machines, and validation rules.
- **Integration Tests (`tests/integration/`):** Database persistence, repository queries, transactional checkout flows, and cache behavior.
- **Contract Tests (`tests/contract/`):** API request/response schemas and simulated external provider contracts.
- **End-to-End Tests (`tests/e2e/`):** Critical customer storefront and Operations Console user journeys.
- **Security Tests (`tests/security/`):** Authentication, RBAC/authorization boundaries, input sanitization, and OWASP regression checks.
- **Performance Tests (`tests/performance/`):** Baseline latency and throughput checks for catalog, search, and checkout endpoints.

---

## Security Approach

- Treat security as a first-class architectural concern rather than an afterthought.
- Enforce zero hardcoded secrets, environment-based configuration, strict input validation, parameterized persistence queries, and least-privilege RBAC for the Operations Console.
- Maintain audit trails for sensitive administrative mutations and authentication events.
- Document security controls, threat models, and vulnerability disclosure processes in [SECURITY.md](SECURITY.md) and [documentation/06-security/](documentation/06-security/README.md).

---

## Development Roadmap

| Phase                                        | Focus                                                                                                                                                                         | Status                              |
| :------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------- |
| **Phase 0 — Foundation, Architecture & CI**  | Repository structure, governance, standards, architecture, ADRs, pnpm, TS, ESLint, Prettier, Docker, env/secrets, CI, audit                                                   | **Complete (Step 0.8 Audited)**     |
| **Phase 1 — App Shells, Config & DB Schema** | App runtime shells (`storefront`, `operations`, `api`), design system (`@commercex/ui`), routing, homepage, catalogue & PDP, local wishlist & cart, Prisma schema & seed data | **In Progress (Step 1.8 Complete)** |
| **Phase 2 — Core Domain & API**              | Catalog, pricing, promotions, inventory, cart, checkout, and REST API foundation                                                                                              | Planned                             |
| **Phase 3 — Storefront & Ops Console**       | Customer storefront and Business Manager-inspired Operations Console                                                                                                          | Planned                             |
| **Phase 4 — Providers, Orders & Security**   | Simulated payment/shipping/tax providers, order/return lifecycle, RBAC, and audit logging                                                                                     | Planned                             |
| **Phase 5 — Quality, Performance & CI/CD**   | Full test suites, security verification, performance benchmarks, and automated pipelines                                                                                      | Planned                             |

---

## Repository Structure

```text
CommerceX/
├── apps/
│   ├── storefront/                      # @commercex/storefront — Next.js 16 Storefront shell (:3000)
│   ├── operations/                      # @commercex/operations — Next.js 16 Operations Console shell (:3001)
│   └── api/                             # @commercex/api — Fastify 5 API shell (:4000, /health & /health/ready)
├── packages/
│   ├── domain/                          # @commercex/domain — Pure domain models & ports (scaffold only)
│   ├── contracts/                       # @commercex/contracts — Shared Zod schemas & /api/v1 prefix constants
│   ├── shared/                          # @commercex/shared — Minimal pure primitives (scaffold only)
│   ├── config/                          # @commercex/config — Zod runtime config parser (parseApiRuntimeConfig)
│   ├── ui/                              # @commercex/ui — Shared design tokens, themes & WCAG 2.2 AA React primitives
│   └── test-utils/                      # @commercex/test-utils — Dev/test fixtures & stubs (scaffold only)
├── infrastructure/                      # Future Docker, database, and local environment configurations
├── documentation/
│   ├── 01-product/                      # Product vision, personas, and functional scope
│   ├── 02-architecture/                 # System architecture, C4 diagrams, and data models
│   ├── 03-sfcc-concepts/                # Accurate SFCC concept notes and local architectural mappings
│   ├── 04-engineering-standards/        # Coding conventions, SOLID/OOP rules, Git & PR standards
│   ├── 05-infrastructure/               # Local Docker, env/secrets guides, and Phase 0 completion summary
│   ├── 05-quality-and-testing/          # Test strategy, coverage standards, and QA plans
│   ├── 06-security/                     # Threat models, auth/RBAC design, and audit requirements
│   ├── 07-performance/                  # Performance budgets, caching strategy, and load test plans
│   ├── 08-devops-and-operations/        # CI/CD workflows, runbooks, and local setup guides
│   └── 09-architecture-decisions/       # Architecture Decision Records (ADRs)
├── tests/
│   ├── unit/                            # Unit test suites
│   ├── integration/                     # Integration test suites
│   ├── contract/                        # API and provider contract tests
│   ├── e2e/                             # End-to-end browser and workflow tests
│   ├── security/                        # Security and authorization test suites
│   └── performance/                     # Load and performance test scripts
├── scripts/                             # Repository utility scripts (check-env.mjs & check-env.test.mjs)
├── postman/                             # API collections and environment templates
├── .github/
│   ├── workflows/                       # GitHub Actions CI pipeline (ci.yml)
│   ├── ISSUE_TEMPLATE/                  # Bug report and feature request templates
│   └── pull_request_template.md         # Pull request checklist and template
├── compose.yaml                         # Local Docker Compose stack (PostgreSQL 16 + Redis 7)
├── eslint.config.js                     # ESLint flat config with type-aware TypeScript rules
├── .prettierrc.json                     # Deterministic Prettier formatting rules
├── .prettierignore                      # Prettier exclusion patterns
├── package.json                         # Root private monorepo manifest & quality scripts
├── pnpm-workspace.yaml                  # Workspace discovery (apps/* and packages/*)
├── pnpm-lock.yaml                       # Deterministic workspace lockfile
├── tsconfig.base.json                   # Strict shared TypeScript compiler baseline
└── tsconfig.json                        # Root TypeScript project references
```

---

## Current Project Status

- **Phase:** Phase 1, Step 1.8 — Shopping Cart Experience & Cart Management Complete.
- **Implemented:** Phase 0 foundations (Steps 0.1–0.8), Step 1.1 runnable shells (`storefront`, `operations`, `api`), Step 1.2 `@commercex/ui` design system, Step 1.3 routing/navigation (`routes:test`), Step 1.4 retail Storefront homepage (`homepage:test`), Step 1.5 illustrative Storefront catalogue (`catalogue:test`, SSG categories & products with genuine 404s), Step 1.6 upgraded PDP ([storefront-product-detail.md](documentation/04-engineering-standards/storefront-product-detail.md)), Step 1.7 client-side Wishlist (`wishlist:test`, [storefront-wishlist.md](documentation/04-engineering-standards/storefront-wishlist.md)), plus Step 1.8 local Shopping Cart (`CartProvider`, `commercex:cart:v1` storage with catalogue price reconciliation, variant-aware PDP `Add to Cart`, integer minor-unit calculations, `/cart` management UI, header quantity badge, `cart:test`, and [storefront-cart.md](documentation/04-engineering-standards/storefront-cart.md)).
- **Not Yet Implemented:** Prisma ORM & database migrations, PostgreSQL/Redis application clients, BullMQ workers, authentication/RBAC, `/api/v1` commerce routes, and live checkout/payment workflows.

---

## Limitations and Honest SFCC Positioning

CommerceX is an independently developed commerce engineering project. It is not an official Salesforce product and has not been deployed on Salesforce B2C Commerce. Its locally implemented commerce workflows and administrative console are independent implementations inspired by commerce engineering concepts.

Specifically:

- There is **no** connection to a Salesforce B2C Commerce sandbox, Business Manager instance, OCAPI/SCAPI runtime, SFRA cartridge pipeline, or Salesforce credentials.
- No code in this repository runs inside the SFCC Rhino/Server-Side JavaScript runtime or ISML template engine.
- Whenever SFCC terminology or patterns are referenced (in [documentation/03-sfcc-concepts/](documentation/03-sfcc-concepts/README.md) and elsewhere), CommerceX will clearly distinguish between official SFCC platform behavior and CommerceX's independent local architectural equivalents.

---

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
