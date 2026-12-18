# CommerceX Engineering Standards

This document defines the technical, architectural, quality, and collaboration standards for **CommerceX**. Every module, service, application, test suite, and documentation artifact introduced in subsequent phases must conform to these rules.

---

## 1. TypeScript and JavaScript Coding Conventions

- **TypeScript First:** All application, domain, API, and test code must be written in strict TypeScript (`strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `noFallthroughCasesInSwitch: true`). JavaScript (`.js`/`.mjs`/`.cjs`) is permitted only for root tool configuration files that require it (for example, `eslint.config.js`).
- **Compiler & Linter Compatibility:** Pin `typescript` within the version range supported by `typescript-eslint` (`~6.0.3` for typed linting compatibility) so static type checking and ESLint type-aware analysis stay aligned.
- **Explicit Contracts:** Public functions, methods, service interfaces, and DTOs must declare explicit parameter and return types. Avoid `any`; use `unknown` with runtime type narrowing or schema validation when handling untrusted input.
- **Immutability by Default:** Prefer `const`, `readonly` properties, and pure transformations where practical. State transitions on domain entities must happen through explicit domain methods rather than ad-hoc property mutation.
- **Async Discipline:** Use `async`/`await` consistently. Never leave floating promises unhandled; wrap external I/O and transactional operations with deterministic error handling and timeouts.
- **Formatting & Linting:** Enforce deterministic formatting via Prettier (`.prettierrc.json`) and zero lint errors via ESLint (`eslint.config.js`).

### ESLint, Prettier & Quality Verification Rules

- **ESLint Flat Config (`eslint.config.js`):**
  - Uses `@eslint/js` recommended rules for JS config files and `typescript-eslint` `recommendedTypeChecked` (`projectService: true`) for `.ts`/`.tsx` files.
  - Disallows explicit `any` (`@typescript-eslint/no-explicit-any: error`), unsafe assignments/calls/member access, floating/misused promises, unnecessary type assertions, duplicate imports, empty blocks/catch handlers (`no-empty`), and `console.*` calls (`no-console: error`; runtime services must use structured logging).
  - Enforces type-only imports (`@typescript-eslint/consistent-type-imports`) and flags unused variables/parameters unless intentionally prefixed with `_` (`argsIgnorePattern: '^_'`, `varsIgnorePattern: '^_'`, `caughtErrorsIgnorePattern: '^_'`).
  - Integrates `eslint-config-prettier` last to disable formatting rules that conflict with Prettier.
- **Prettier (`.prettierrc.json` & `.prettierignore`):**
  - Enforces 2-space indentation, single quotes, semicolons, trailing commas (`all`), LF line endings, and 100-character print width aligned with `.editorconfig`.
  - Excludes `node_modules/`, `dist/`, `build/`, `.next/`, `coverage/`, `*.d.ts`, `*.tsbuildinfo`, and `pnpm-lock.yaml`.
- **Justified Lint Exceptions:**
  - Broad file-level disables (`/* eslint-disable ... */`) and silencing rules across a workspace are prohibited.
  - Any rare, unavoidable exception must use a line-scoped `// eslint-disable-next-line <rule> -- <clear technical reason>` comment and be reviewed in the pull request.
- **Required Quality Commands (run before opening a PR):**
  - Root lint: `pnpm run lint` (or `pnpm.cmd run lint` on Windows PowerShell when `.ps1` execution is restricted)
  - Workspace lint: `pnpm -r --workspace-concurrency=1 lint`
  - Formatting check: `pnpm run format:check` (fix with `pnpm run format`)
  - TypeScript checks: `pnpm run typecheck` and `pnpm run typecheck:workspaces`

---

## 2. Naming Conventions

| Artifact                          | Convention                    | Example                                                               |
| :-------------------------------- | :---------------------------- | :-------------------------------------------------------------------- |
| Directories & package folders     | `kebab-case`                  | `pricing-engine/`, `order-management/`                                |
| Source & test files               | `kebab-case` with role suffix | `cart.service.ts`, `promotion-rule.entity.ts`, `cart.service.spec.ts` |
| Classes, Interfaces, Types, Enums | `PascalCase`                  | `OrderPlacementService`, `PaymentGatewayPort`, `OrderStatus`          |
| Variables, functions, methods     | `camelCase`                   | `calculateLineItemDiscount`, `reserveInventory`                       |
| True module-level constants       | `UPPER_SNAKE_CASE`            | `MAX_CART_LINE_ITEMS`, `DEFAULT_CURRENCY_CODE`                        |
| Database tables & columns         | `snake_case`                  | `order_items`, `created_at`                                           |
| REST API paths                    | `kebab-case` plural nouns     | `/api/v1/cart-items`, `/api/v1/price-books`                           |
| Environment variables             | `UPPER_SNAKE_CASE`            | `DATABASE_URL`, `JWT_ACCESS_SECRET`                                   |

- **Avoid vague names:** Never name files or symbols `utils.ts`, `helpers.ts`, `data.ts`, or `manager.ts` without a specific domain qualifier (e.g., `currency-rounding.ts`, `basket-validation.ts`).
- **Interface naming:** Do not prefix interfaces with `I` (use `InventoryRepository`, not `IInventoryRepository`). Use explicit role suffixes (`Port`, `Repository`, `Gateway`, `Handler`, `Policy`) where helpful.

---

## 3. Folder Organization

CommerceX follows a modular monorepo structure separating deployable applications from reusable domain and infrastructure packages:

- `apps/`: Deployable runtime applications (e.g., storefront UI, Operations Console UI, REST API host). Apps compose packages and handle transport/UI concerns—they must not contain core business rules.
- `packages/`: Shared, bounded modules (e.g., `domain-catalog`, `domain-pricing`, `domain-checkout`, `shared-kernel`, `observability`).
- Within each domain/application module, organize by architectural layer or cohesive feature slice:
  - `domain/`: Entities, value objects, domain services, domain events, repository/gateway ports.
  - `application/`: Use-case orchestrators, command/query handlers, input/output DTOs, application policies.
  - `infrastructure/`: Database repositories, cache adapters, simulated external provider adapters.
  - `presentation/` (or `http/`): Controllers/routes, request/response mappers, middleware, UI components.

---

## 4. Separation of Concerns

- **Transport Independence:** HTTP controllers, CLI scripts, and UI components must delegate business workflows to application use cases; they must never embed SQL queries, pricing math, or inventory state transitions.
- **Framework Independence in Domain:** Core domain packages must have zero runtime dependencies on HTTP frameworks (Express/Fastify), UI libraries (React/Next.js), or database ORMs.
- **No Cross-Domain Table Coupling:** One commerce domain (e.g., `checkout`) must interact with another (e.g., `inventory` or `pricing`) through explicit application interfaces or domain ports, never by querying another module's internal tables directly.

---

## 5. SOLID Principles

- **Single Responsibility (SRP):** Each class, module, or use case owns one cohesive responsibility and one reason to change (e.g., separate `PromotionEvaluator` from `CartPersistenceRepository`).
- **Open/Closed (OCP):** Extend commerce rules—such as promotion types, tax calculators, shipping methods, and payment providers—by adding new strategy/adapter implementations rather than editing monolithic `switch` statements.
- **Liskov Substitution (LSP):** All implementations of a port (e.g., `PaymentProviderPort`, `TaxProviderPort`) must honor identical preconditions, postconditions, and domain error contracts.
- **Interface Segregation (ISP):** Keep port interfaces focused and minimal (e.g., separate `CatalogReadPort` from `CatalogWritePort`) so storefront consumers do not depend on administrative mutation contracts.
- **Dependency Inversion (DIP):** High-level application and domain modules depend on abstractions (`Port` interfaces); infrastructure adapters implement those abstractions and are wired at the composition root.

---

## 6. Object-Oriented Programming (OOP) Expectations

- **Rich Domain Models over Anemic Bags of Data:** Model core commerce concepts (`Basket`, `LineItem`, `Money`, `Sku`, `PriceBook`, `Order`, `ReturnRequest`) as encapsulated classes or structured domain objects that enforce their own invariants (e.g., non-negative quantities, matching currencies, valid order state transitions).
- **Value Objects:** Represent primitives with domain rules—such as `Money`, `CurrencyCode`, `EmailAddress`, `Quantity`, and `SkuCode`—as immutable value objects with equality and validation built into construction.
- **Encapsulation:** Expose behavioral methods (`order.markAuthorized()`, `basket.applyCoupon(code)`) instead of public setters that bypass business rules.
- **Composition over Inheritance:** Prefer composing policies, strategies, and evaluators rather than deep class inheritance hierarchies.

---

## 7. Design Pattern Usage

Apply design patterns deliberately to solve concrete commerce complexity—never for over-engineering:

- **Repository Pattern:** Abstract persistence mechanics behind domain-oriented repository interfaces.
- **Port & Adapter (Hexagonal) Pattern:** Isolate simulated payment, shipping, and tax providers behind swappable gateway interfaces.
- **Strategy Pattern:** Encapsulate variable business rules (promotion discount rules, shipping rate calculations, tax calculation modes).
- **Factory / Builder Pattern:** Construct complex valid domain aggregates (e.g., `Order` creation from a validated `Basket` snapshot) cleanly.
- **State Machine / Explicit Transition Map:** Govern lifecycle transitions for `Order`, `PaymentTransaction`, `Shipment`, and `ReturnRequest` so invalid transitions fail deterministically.
- **Unit of Work / Transaction Boundary:** Ensure multi-entity mutations (such as inventory reservation + order creation) commit or roll back atomically.

---

## 8. Error Handling

- **Typed Error Hierarchy:** Define explicit base error classes separated into:
  - `DomainError` (business invariant violations, e.g., `InsufficientInventoryError`, `InvalidOrderTransitionError`)
  - `ApplicationError` (authorization failures, not-found resources, validation errors)
  - `InfrastructureError` (database connectivity, external/simulated provider timeouts)
- **No Silent Swallowing:** Never catch an error only to ignore it or return `null` silently. Either handle recovery explicitly, enrich with domain context and rethrow, or translate cleanly at the API boundary.
- **Safe API Error Responses:** Map internal errors to consistent, structured HTTP error payloads (e.g., RFC 7807 Problem Details or an equivalent standardized envelope) containing an error code, user-safe message, and correlation ID. Never leak stack traces, SQL errors, or internal secrets to clients.

---

## 9. Structured Logging

- **JSON Structured Logs:** Emit machine-parseable JSON logs in runtime services rather than unstructured `console.log` statements.
- **Required Context Fields:** Every log entry should include `timestamp`, `level`, `service`, `event`, and `correlationId` (or `requestId`), plus relevant entity identifiers (e.g., `orderId`, `actorId`) where applicable.
- **Log Levels:**
  - `error`: Unexpected failures, unhandled exceptions, failed transactional boundaries.
  - `warn`: Recoverable anomalies, validation spikes, rate-limit triggers, simulated provider retries.
  - `info`: Key business/lifecycle milestones (server startup, order placed, RBAC audit events).
  - `debug`: Detailed diagnostic state (disabled in production-like configurations).
- **PII & Secret Redaction:** Never log passwords, session tokens, JWTs, API keys, full payment payloads, or unmasked sensitive customer attributes.

---

## 10. Input Validation

- **Validate at Every Trust Boundary:** Validate HTTP request bodies, path/query parameters, headers, environment variables, and administrative inputs using explicit schemas (e.g., Zod or equivalent schema validator) before they reach application handlers.
- **Fail Fast:** Reject malformed payloads immediately with `400 Bad Request` / `422 Unprocessable Entity` and structured field-level diagnostics.
- **Server-Side Authority:** Never trust client-supplied prices, discounts, tax amounts, shipping fees, user roles, or order totals. Always recompute authoritative values server-side.

---

## 11. Security Requirements

- **Zero Secrets in Git:** Credentials, private keys, and tokens must never be committed. Use `.env.example` solely for documented placeholders; see [Environment & Secrets Management](../05-infrastructure/environment-and-secrets-management.md).
- **Configuration Ownership Boundary:** Read environment variables only at application composition boundaries (`apps/*`), inject validated configuration into infrastructure adapters, never read `process.env` inside `packages/domain`, keep frontend variables strictly public (`NEXT_PUBLIC_*` non-secrets only), isolate test configuration from dev/prod data, and report configuration errors by variable name without printing secret values.
- **Authentication & Authorization:**
  - Storefront customer authentication and Operations Console operator authentication must maintain clear role and session boundaries.
  - Enforce Role-Based Access Control (RBAC) server-side on every Operations Console endpoint—UI hiding is never a security control.
- **Data Protection:** Hash passwords with strong adaptive algorithms (e.g., Argon2id or bcrypt), use parameterized queries exclusively to prevent SQL injection, and enforce strict CORS, security headers, and rate limiting.
- **Auditability:** Record immutable audit log entries for security-sensitive actions (login attempts, role changes, catalog/price/promotion overrides, order status changes, refunds).

---

## 12. Test Expectations

- **Tests Accompany Code:** Every new domain rule, API endpoint, or bug fix must include corresponding automated tests in the appropriate `tests/` category (`unit`, `integration`, `contract`, `e2e`, `security`, `performance`).
- **Deterministic & Isolated:** Tests must not depend on external internet access, shared mutable global state, wall-clock flakiness, or non-deterministic ordering.
- **Clear Structure:** Follow Arrange-Act-Assert (AAA) and test observable behavior and edge cases (boundary quantities, rounding, expired promotions, concurrency/idempotency, unauthorized access) rather than private implementation details.
- **No Skipped Assertions:** Never relax assertions or commit `.skip` tests to make CI appear green.

---

## 13. Documentation Expectations

- **Living Documentation:** Architectural changes require corresponding updates to `documentation/02-architecture/`, `documentation/03-sfcc-concepts/` (when relevant), and `README.md`.
- **Architecture Decision Records (ADRs):** Any decision introducing a major dependency, framework, database schema pattern, or cross-cutting mechanism must be recorded in `documentation/09-architecture-decisions/`.
- **Accurate SFCC Positioning:** Always state clearly when a concept describes official Salesforce B2C Commerce behavior versus CommerceX's independent local implementation. Never imply native SFCC runtime integration or sandbox access.
- **Code Comments:** Document _why_ non-obvious invariants, workarounds, or trade-offs exist; write clear names and cohesive functions instead of commenting _what_ obvious lines do.

---

## 14. Git Conventions

See [Git Workflow Guide](git-workflow.md) and [GitHub Repository Settings Guide](github-repository-settings.md) for detailed commands and governance.

- **Default Branch:** `main` is the primary integration branch and must always remain clean and buildable.
- **Branch Naming:** Create short-lived branches from `main`:
  - `feature/<short-description>`
  - `fix/<short-description>`
  - `hotfix/<short-description>`
  - `docs/<short-description>`
  - `refactor/<short-description>`
  - `test/<short-description>`
  - `chore/<short-description>`
- **Clean History:** Keep commits atomic and scoped to a single logical change. Never commit generated build artifacts, `node_modules/`, local `.env` files, or IDE junk. Never rewrite shared `main` history or rename `main`.

---

## 15. Commit Message Conventions

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```text
<type>(<optional-scope>): <imperative-summary>

[optional body explaining why]

[optional footer(s)]
```

- **Allowed types:** `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`, `perf`, `revert`.
- **Rules:**
  - Use imperative, lowercase summary lines under 72 characters without a trailing period (e.g., `feat(catalog): add master and variant product entities`).
  - Scope should match the module or documentation area (e.g., `product`, `pricing`, `checkout`, `ops-console`, `ci`, `security`).

---

## 16. Pull Request Expectations

Before opening or merging a pull request:

1. Complete all sections of `.github/pull_request_template.md`.
2. Keep PRs focused and reviewable; split large cross-cutting efforts into logical incremental PRs.
3. Ensure `pnpm run check` (`format:check`, `lint`, `typecheck`, `typecheck:workspaces`, `env:test`), all automated test suites (once configured), and CI jobs pass cleanly with zero unapproved exceptions.
4. Confirm documentation, `.env.example` (if new config keys were added), and `CHANGELOG.md` are updated where appropriate.
5. Verify no secrets, credentials, or unintended files appear in the diff.
