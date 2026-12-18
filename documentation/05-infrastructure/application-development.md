# CommerceX Application Development Guide (Phase 1, Step 1.1)

> **Scope & Positioning Notice:** CommerceX is an independently developed B2C commerce platform. In Phase 1, Step 1.1, only the **application runtime shells** (`apps/storefront`, `apps/operations`, `apps/api`) and minimal shared contract/config validation (`packages/contracts`, `packages/config`) are implemented. No commerce domain features, Prisma database connections, Redis clients, authentication, or Salesforce B2C Commerce (SFCC) integrations exist yet.

---

## 1. Application Architecture

CommerceX runs three independent applications inside a pnpm monorepo:

- **`apps/storefront` (`@commercex/storefront`):** Customer-facing Next.js App Router web application shell (`127.0.0.1:3000`).
- **`apps/operations` (`@commercex/operations`):** Internal Operations Console Next.js App Router web application shell (`127.0.0.1:3001`), completely decoupled from Storefront UI components (and not Salesforce Business Manager).
- **`apps/api` (`@commercex/api`):** Fastify backend REST API shell (`127.0.0.1:4000`) with `/health` and `/health/ready`, request/correlation IDs, structured Pino logging with redaction, standardized error handling, graceful shutdown, and `/api/v1` reserved for future commerce routes.

---

## 2. Technology Choices and Actual Installed Versions

| Workspace               | Package                        | Version Specifier                | Installed Version             | Purpose                                                  |
| :---------------------- | :----------------------------- | :------------------------------- | :---------------------------- | :------------------------------------------------------- |
| Root                    | `typescript`                   | `~6.0.3`                         | `6.0.3`                       | Strict TypeScript compiler (`tsconfig.base.json`)        |
| Root                    | `eslint` / `typescript-eslint` | `^10.17.0` / `^8.76.0`           | `10.17.0` / `8.76.0`          | Flat config type-aware linting                           |
| Root                    | `prettier`                     | `^3.10.3`                        | `3.10.3`                      | Deterministic code formatting                            |
| `@commercex/contracts`  | `zod`                          | `^4.6.7`                         | `4.6.7`                       | Shared DTO & health/error schema contracts               |
| `@commercex/config`     | `zod`                          | `^4.6.7`                         | `4.6.7`                       | Composition-boundary runtime env schema validation       |
| `@commercex/api`        | `fastify`, `zod`, `tsx`        | `^5.12.10`, `^4.6.7`, `^4.23.16` | `5.12.10`, `4.6.7`, `4.23.16` | Fastify HTTP server, validation, and TS dev watch runner |
| `@commercex/storefront` | `next`, `react`, `react-dom`   | `^16.5.3`, `^19.3.1`, `^19.3.1`  | `16.5.3`, `19.3.1`, `19.3.1`  | Next.js App Router storefront shell                      |
| `@commercex/operations` | `next`, `react`, `react-dom`   | `^16.5.3`, `^19.3.1`, `^19.3.1`  | `16.5.3`, `19.3.1`, `19.3.1`  | Next.js App Router Operations Console shell              |

---

## 3. Workspace Responsibilities

- **`apps/storefront`:** Customer UI shell only; depends on `@commercex/contracts`, `@commercex/shared`, `@commercex/config`. Never imports `@commercex/api` or `@commercex/domain`.
- **`apps/operations`:** Internal Operations Console UI shell only; depends on `@commercex/contracts`, `@commercex/shared`, `@commercex/config`. Never imports `@commercex/storefront`, `@commercex/api`, or `@commercex/domain`.
- **`apps/api`:** Backend Fastify host; depends on `@commercex/domain`, `@commercex/contracts`, `@commercex/shared`, `@commercex/config`.
- **`packages/contracts`:** Shared Zod contracts (`API_PREFIX_V1`, `ApiErrorEnvelope`, `HealthResponse`, `ReadinessResponse`) without Fastify/Next.js dependencies.
- **`packages/config`:** Zod runtime env parser (`parseApiRuntimeConfig(rawEnv)`) consumed at the `apps/api` startup boundary.
- **`packages/domain`:** Pure domain core depending solely on `@commercex/shared` (never `@commercex/config`).

---

## 4. Installing Dependencies

From the repository root (`d:/SFCC/CommerceX`) in PowerShell:

```powershell
pnpm.cmd install --frozen-lockfile
```

_(Use `pnpm.cmd` on Windows when PowerShell script execution policy blocks `.ps1` wrappers.)_

---

## 5. Running the Storefront (`127.0.0.1:3000`)

```powershell
pnpm.cmd run dev:storefront
```

Production start after building:

```powershell
pnpm.cmd run build:storefront
pnpm.cmd --filter @commercex/storefront start
```

Open `http://127.0.0.1:3000` in your browser.

---

## 6. Running the Operations Console (`127.0.0.1:3001`)

```powershell
pnpm.cmd run dev:operations
```

Production start after building:

```powershell
pnpm.cmd run build:operations
pnpm.cmd --filter @commercex/operations start
```

Open `http://127.0.0.1:3001` in your browser.

---

## 7. Running the Backend API (`127.0.0.1:4000`)

```powershell
pnpm.cmd run dev:api
```

Production start after building:

```powershell
pnpm.cmd run build:api
pnpm.cmd --filter @commercex/api start
```

Verify endpoints in another PowerShell window:

```powershell
Invoke-RestMethod http://127.0.0.1:4000/health
Invoke-RestMethod http://127.0.0.1:4000/health/ready
```

---

## 8. Building Each Application

Run each application's production build independently:

```powershell
pnpm.cmd run build:api
pnpm.cmd run build:storefront
pnpm.cmd run build:operations
```

Each build compiles required shared workspace packages (`@commercex/contracts`, `@commercex/shared`, `@commercex/config`, and `@commercex/domain` for API) before building the application bundle.

---

## 9. Environment Configuration

- `apps/api` validates `NODE_ENV`, `LOG_LEVEL`, `API_HOST`, `API_PORT`, `STOREFRONT_ORIGIN`, and `OPS_CONSOLE_ORIGIN` at startup via `parseApiRuntimeConfig(process.env)` from `@commercex/config`.
- Invalid environment values (e.g., `API_PORT=invalid`) fail fast with exit code `1`, identifying only the invalid variable name without printing secrets.
- `apps/storefront` and `apps/operations` default to `127.0.0.1:3000` and `127.0.0.1:3001` respectively.
- See [Environment & Secrets Management](environment-and-secrets-management.md) for `.env` rules and `pnpm.cmd run env:check`.

---

## 10. Intentionally Unimplemented Features (Step 1.1)

Not yet implemented in Step 1.1:

- Prisma ORM, database schemas, migrations, or PostgreSQL/Redis client connections (`GET /health/ready` honestly reports `database: 'not_configured'` and `redis: 'not_configured'`).
- Customer or Operations authentication, RBAC, and audit logging.
- Catalogue, search, pricing, promotions, inventory, cart, checkout, payment/shipping/tax simulators, orders, returns, reviews, and CMS.
- UI design system libraries, icon libraries, and commerce pages.

---

## 11. Future Application Communication

In later phases, `apps/storefront` and `apps/operations` will communicate exclusively with `apps/api` over `/api/v1` REST endpoints using HTTP-only session cookies (`sf_sid` and `ops_sid`) and shared Zod DTOs from `@commercex/contracts`. Neither frontend application will ever access PostgreSQL or Redis directly.

---

## 12. Local Development Troubleshooting

| Symptom                                                                            | Likely Cause                                                            | Resolution                                                               |
| :--------------------------------------------------------------------------------- | :---------------------------------------------------------------------- | :----------------------------------------------------------------------- |
| `Invalid API runtime environment configuration (API_PORT: ...)`                    | `API_PORT` in your shell or `.env` is non-numeric or outside `1..65535` | Set `API_PORT=4000` (valid integer port) and retry                       |
| `Cannot find module '@commercex/contracts/dist/index.js'` on `node dist/server.js` | Shared packages were not built before running compiled API JS           | Run `pnpm.cmd run build:api` (which runs `tsc -b` across packages first) |
| `EADDRINUSE` on `3000`, `3001`, or `4000`                                          | Another process is already listening on that port                       | Stop the conflicting process or change `API_PORT` / `-p` port            |
| `pnpm` fails in PowerShell due to `.ps1` execution policy                          | Windows execution policy restricts unsigned `.ps1` wrappers             | Use `pnpm.cmd` instead of `pnpm`                                         |
