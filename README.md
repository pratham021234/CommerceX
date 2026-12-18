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

CommerceX is structured as a modular monorepo separating deployable applications, shared domain/infrastructure packages, and operational tooling:

- **Presentation Layer (`apps/`):** Storefront web application and Commerce Operations Console.
- **Application & API Layer (`apps/`, `packages/`):** REST API endpoints, request validation, authentication/authorization guards, rate limiting, and orchestration use cases.
- **Domain Layer (`packages/`):** Framework-agnostic commerce domain modules (catalog, pricing, promotions, inventory, basket/cart, checkout, orders, customers) following SOLID and object-oriented domain design principles.
- **Integration & Adapter Layer (`packages/`):** Port/adapter abstractions for persistence, caching, search indexing, and simulated payment, shipping, and tax providers.
- **Infrastructure & Operations (`infrastructure/`, `scripts/`):** Local containerization, database migrations/seeding, observability setup, and CI/CD automation.

> Architectural blueprints and Architecture Decision Records (ADRs) will live in [documentation/02-architecture/](documentation/02-architecture/README.md) and [documentation/09-architecture-decisions/](documentation/09-architecture-decisions/README.md).

---

## Proposed Technology Stack (Not Yet Implemented)

> **Status Note:** No application dependencies, frameworks, or runtime services have been installed or configured in Phase 0, Step 0.1. The stack below represents the proposed target architecture for upcoming phases.

| Layer | Proposed Technology |
| :--- | :--- |
| Language | TypeScript (strict mode) on Node.js LTS |
| Monorepo & Tooling | Workspace package manager + task runner, ESLint, Prettier |
| Frontend (Storefront & Ops Console) | React / Next.js (TypeScript) |
| Backend API | Node.js REST API framework (Express / Fastify / NestJS — to be finalized via ADR) |
| Persistence | PostgreSQL (relational transactional data) + Redis (sessions, caching, rate limiting) |
| Testing | Vitest / Jest (unit, integration, contract), Playwright (E2E), k6 (performance) |
| Containerization & CI/CD | Docker, Docker Compose, GitHub Actions |
| API Testing & Docs | OpenAPI / Swagger, Postman collections |

---

## Engineering Objectives

- Enforce strict separation of concerns between presentation, application orchestration, domain rules, and infrastructure adapters.
- Apply SOLID principles, explicit error hierarchies, structured logging, and schema-based input validation across all boundaries.
- Maintain comprehensive engineering standards documented in [Engineering Standards](documentation/04-engineering-standards/engineering-standards.md).
- Record major architectural trade-offs in Architecture Decision Records (ADRs).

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

| Phase | Focus | Status |
| :--- | :--- | :--- |
| **Phase 0 — Foundation** | Repository structure, governance files, engineering standards, product vision, and documentation scaffolding | **In Progress (Step 0.1)** |
| **Phase 1 — Architecture & Tooling** | Monorepo tooling, TypeScript configuration, ADRs, SFCC concept mapping, local infra setup | Planned |
| **Phase 2 — Core Domain & API** | Catalog, pricing, promotions, inventory, cart, checkout, and REST API foundation | Planned |
| **Phase 3 — Storefront & Ops Console** | Customer storefront and Business Manager-inspired Operations Console | Planned |
| **Phase 4 — Providers, Orders & Security** | Simulated payment/shipping/tax providers, order/return lifecycle, RBAC, and audit logging | Planned |
| **Phase 5 — Quality, Performance & CI/CD** | Full test suites, security verification, performance benchmarks, and automated pipelines | Planned |

---

## Repository Structure

```text
CommerceX/
├── apps/                                # Future deployable applications (storefront, ops console, API)
├── packages/                            # Future shared domain, application, and infrastructure packages
├── infrastructure/                      # Future Docker, database, and local environment configurations
├── documentation/
│   ├── 01-product/                      # Product vision, personas, and functional scope
│   ├── 02-architecture/                 # System architecture, C4 diagrams, and data models
│   ├── 03-sfcc-concepts/                # Accurate SFCC concept notes and local architectural mappings
│   ├── 04-engineering-standards/        # Coding conventions, SOLID/OOP rules, Git & PR standards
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
├── scripts/                             # Repository automation and developer utility scripts
├── postman/                             # API collections and environment templates
└── .github/
    ├── workflows/                       # CI/CD pipeline definitions
    ├── ISSUE_TEMPLATE/                  # Bug report and feature request templates
    └── pull_request_template.md         # Pull request checklist and template
```

---

## Current Project Status

- **Phase:** Phase 0, Step 0.1 — Repository Foundation Established.
- **Implemented:** Directory layout, governance files, root documentation, product vision, engineering standards, and Git initialization.
- **Not Yet Implemented:** Application framework setup, package installation, backend API, database schema, storefront UI, Operations Console, and automated CI workflows.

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
