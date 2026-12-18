# CommerceX Environment Configuration & Secrets Management

> **Scope & Positioning Notice:** CommerceX is an independently developed, locally runnable B2C commerce engineering platform. It requires **no** Salesforce B2C Commerce (SFCC) credentials, sandboxes, or Business Manager access. In Phase 0, Step 0.6, this document establishes the environment strategy, secret-handling rules, Git protections, and local infrastructure validation (`scripts/check-env.mjs`)—without introducing runtime config loaders, `dotenv`, Zod, or application database connections yet.

---

## 1. Purpose

This document defines how **CommerceX** classifies, validates, isolates, and protects environment variables and secrets across local development, automated testing, and conceptual production deployments.

---

## 2. Environment Strategy

CommerceX supports three conceptual runtime environments:

| Environment   | Purpose                                                                  | Config Source                                                                    |
| :------------ | :----------------------------------------------------------------------- | :------------------------------------------------------------------------------- |
| `development` | Local developer workstation running Docker Postgres/Redis and apps       | Local untracked `.env` copied from committed `.env.example`                      |
| `test`        | Automated Vitest/Playwright suites running deterministically offline     | Isolated test environment overrides/fixtures; never points to dev/prod DBs       |
| `production`  | Conceptual target deployment model (not deployed/provisioned in Phase 0) | Platform secret manager or deployment-injected environment variables (no `.env`) |

### Core Principles

1. **Public Configuration vs. Confidential Secrets:** Non-sensitive settings (ports, `NODE_ENV`, `LOG_LEVEL`, `NEXT_PUBLIC_*` public API URLs) are distinct from confidential secrets (`POSTGRES_PASSWORD`, `DATABASE_URL` containing credentials, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `SESSION_COOKIE_SECRET`, `REDIS_PASSWORD`).
2. **An Environment Variable Is Not Automatically Secure:** Storing a secret in an environment variable keeps it out of source code, not out of process memory, crash dumps, debug logs, or client bundles. Secrets must still be redacted in logs, excluded from error messages, and kept strictly server-side.
3. **Composition-Boundary Ownership:** Environment variables are read **only** at application composition boundaries (`apps/api`, `apps/storefront`, `apps/operations`, or infrastructure scripts). `packages/domain` must **never** read `process.env` directly; infrastructure adapters receive validated configuration via Dependency Injection.

---

## 3. Environment File Conventions

- **`.env.example` (Committed):** Canonical template containing safe local placeholders and clear classification sections. Never stores real or production credentials.
- **`.env` (Local Only — Gitignored):** Created locally by each developer for Docker Compose and local services. Never committed to Git.
- **`.env.*` (Gitignored):** Any environment-specific overrides (`.env.local`, `.env.test`, `.env.production`) are ignored by `.gitignore` while `!.env.example` remains explicitly trackable.

---

## 4. Environment Variable Classification

### Group 1 — Local Infrastructure (Currently Consumed by `compose.yaml`)

| Variable            | Purpose                                    | Environments | Secret? | Currently Consumed?  | Example / Safe Placeholder     |
| :------------------ | :----------------------------------------- | :----------- | :-----: | :------------------: | :----------------------------- |
| `POSTGRES_DB`       | PostgreSQL initial database name           | `dev`        |   No    | Yes (`compose.yaml`) | `commercex_dev`                |
| `POSTGRES_USER`     | PostgreSQL database role name              | `dev`        |   No    | Yes (`compose.yaml`) | `commercex_user`               |
| `POSTGRES_PASSWORD` | PostgreSQL local development password      | `dev`        |  Yes\*  | Yes (`compose.yaml`) | `commercex_local_dev_password` |
| `POSTGRES_PORT`     | Host loopback port mapped to Postgres 5432 | `dev`        |   No    | Yes (`compose.yaml`) | `5434`                         |
| `REDIS_PORT`        | Host loopback port mapped to Redis 6379    | `dev`        |   No    | Yes (`compose.yaml`) | `6380`                         |

> \* `commercex_local_dev_password` in `.env.example` is a non-secret local-only placeholder bound to `127.0.0.1`; any non-local or shared database password is strictly secret.

### Group 2 — Planned Server-Side Application Configuration (Not Yet Consumed)

| Variable                | Purpose                                            | Environments          | Secret? | Currently Consumed? | Example / Safe Placeholder                                                              |
| :---------------------- | :------------------------------------------------- | :-------------------- | :-----: | :-----------------: | :-------------------------------------------------------------------------------------- |
| `NODE_ENV`              | Node.js runtime mode                               | `dev`, `test`, `prod` |   No    |    No (Planned)     | `development`                                                                           |
| `APP_NAME`              | Service identifier for logs and diagnostics        | `dev`, `test`, `prod` |   No    |    No (Planned)     | `CommerceX`                                                                             |
| `LOG_LEVEL`             | Structured Pino log threshold                      | `dev`, `test`, `prod` |   No    |    No (Planned)     | `info`                                                                                  |
| `API_PORT`              | Local Fastify HTTP listening port                  | `dev`, `test`         |   No    |    No (Planned)     | `4000`                                                                                  |
| `STOREFRONT_PORT`       | Local Storefront Next.js listening port            | `dev`                 |   No    |    No (Planned)     | `3000`                                                                                  |
| `OPS_CONSOLE_PORT`      | Local Operations Console Next.js listening port    | `dev`                 |   No    |    No (Planned)     | `3001`                                                                                  |
| `DATABASE_HOST`         | API target PostgreSQL hostname                     | `dev`, `test`, `prod` |   No    |    No (Planned)     | `localhost`                                                                             |
| `DATABASE_PORT`         | API target PostgreSQL port                         | `dev`, `test`, `prod` |   No    |    No (Planned)     | `5434`                                                                                  |
| `DATABASE_NAME`         | API target PostgreSQL database name                | `dev`, `test`, `prod` |   No    |    No (Planned)     | `commercex_dev`                                                                         |
| `DATABASE_USER`         | API target PostgreSQL username                     | `dev`, `test`, `prod` |   No    |    No (Planned)     | `commercex_user`                                                                        |
| `DATABASE_PASSWORD`     | API target PostgreSQL password                     | `dev`, `test`, `prod` |   Yes   |    No (Planned)     | `commercex_local_dev_password`                                                          |
| `DATABASE_URL`          | Full PostgreSQL connection URI (future Prisma/API) | `dev`, `test`, `prod` |   Yes   |    No (Planned)     | `postgresql://commercex_user:commercex_local_dev_password@localhost:5434/commercex_dev` |
| `REDIS_HOST`            | API target Redis hostname                          | `dev`, `test`, `prod` |   No    |    No (Planned)     | `localhost`                                                                             |
| `REDIS_PASSWORD`        | Redis auth password (empty for local dev only)     | `dev`, `test`, `prod` |   Yes   |    No (Planned)     | _(empty locally)_                                                                       |
| `JWT_ACCESS_SECRET`     | Signing secret for short-lived access tokens       | `dev`, `test`, `prod` |   Yes   |    No (Planned)     | `replace_with_local_access_secret`                                                      |
| `JWT_REFRESH_SECRET`    | Signing secret for refresh tokens                  | `dev`, `test`, `prod` |   Yes   |    No (Planned)     | `replace_with_local_refresh_secret`                                                     |
| `JWT_ACCESS_TTL`        | Access token lifetime                              | `dev`, `test`, `prod` |   No    |    No (Planned)     | `15m`                                                                                   |
| `JWT_REFRESH_TTL`       | Refresh token lifetime                             | `dev`, `test`, `prod` |   No    |    No (Planned)     | `7d`                                                                                    |
| `SESSION_COOKIE_SECRET` | Cookie signing/HMAC secret for HTTP-only sessions  | `dev`, `test`, `prod` |   Yes   |    No (Planned)     | `replace_with_local_cookie_secret`                                                      |
| `STOREFRONT_ORIGIN`     | Allowed CORS/CSRF origin for Storefront UI         | `dev`, `test`, `prod` |   No    |    No (Planned)     | `http://localhost:3000`                                                                 |
| `OPS_CONSOLE_ORIGIN`    | Allowed CORS/CSRF origin for Operations Console    | `dev`, `test`, `prod` |   No    |    No (Planned)     | `http://localhost:3001`                                                                 |

### Group 3 — Planned Public Frontend Configuration (Not Yet Consumed)

| Variable                   | Purpose                                    | Environments          | Secret? | Currently Consumed? | Example / Safe Placeholder     |
| :------------------------- | :----------------------------------------- | :-------------------- | :-----: | :-----------------: | :----------------------------- |
| `NEXT_PUBLIC_APP_NAME`     | Public display name in frontend UI         | `dev`, `test`, `prod` |   No    |    No (Planned)     | `CommerceX`                    |
| `NEXT_PUBLIC_API_BASE_URL` | Public browser base URL for REST `/api/v1` | `dev`, `test`, `prod` |   No    |    No (Planned)     | `http://localhost:4000/api/v1` |

### Group 4 — Planned Future Integrations (Not Yet Consumed)

| Variable                 | Purpose                                  | Environments          | Secret? | Currently Consumed? | Example / Safe Placeholder |
| :----------------------- | :--------------------------------------- | :-------------------- | :-----: | :-----------------: | :------------------------- |
| `PAYMENT_PROVIDER_MODE`  | Selects local simulated payment adapter  | `dev`, `test`, `prod` |   No    |    No (Planned)     | `simulated`                |
| `SHIPPING_PROVIDER_MODE` | Selects local simulated shipping adapter | `dev`, `test`, `prod` |   No    |    No (Planned)     | `simulated`                |
| `TAX_PROVIDER_MODE`      | Selects local simulated tax adapter      | `dev`, `test`, `prod` |   No    |    No (Planned)     | `simulated`                |

---

## 5. Local Development Setup

On a fresh clone where `.env` does not exist yet:

```powershell
Copy-Item .env.example .env
pnpm.cmd run env:check
pnpm.cmd run infra:config
```

See [Local Development Environment](local-development-environment.md) for starting Docker PostgreSQL and Redis after validating `.env`.

---

## 6. Safe `.env` Creation and Update Procedure

> **WARNING — DO NOT BLINDLY OVERWRITE `.env`:** If you already have a `.env` file, **do not** rerun `Copy-Item .env.example .env` without backing up or checking differences, as that overwrites your local customizations.

Safe update workflow when `.env.example` gains new variables:

1. Check if `.env` already exists: `Test-Path .env`.
2. Compare `.env.example` against your existing `.env` manually and copy only newly added keys.
3. Re-run `pnpm.cmd run env:check` and `pnpm.cmd run infra:config`.

---

## 7. Environment Validation Utility (`scripts/check-env.mjs`)

Run via:

```powershell
pnpm.cmd run env:check
```

### What It Validates

- Confirms `.env` exists (or the path passed via `--file <path>` for isolated test fixtures).
- Checks for syntax errors (`KEY=VALUE` lines) and duplicate variable declarations.
- Verifies all five Compose-required variables (`POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT`, `REDIS_PORT`) are present and non-empty.
- Rejects whitespace or unresolved placeholders (`CHANGE_ME`, `REPLACE_ME`, `REPLACE_WITH_*`, `YOUR_*`, `TODO`, `<...>`, `${...}`) and weak generic passwords (`password`, `postgres`, `secret`, `admin`, `root`, `123456`).
- Verifies `POSTGRES_PORT` and `REDIS_PORT` are valid integers in `1..65535` and do not collide.
- Never prints variable values, passwords, or connection strings; exits `0` on success and `1` on failure.

### Supported `.env` Syntax

- UTF-8 line-delimited `KEY=VALUE` (LF or CRLF).
- Blank lines and full-line `#` comments ignored.
- Keys must match `^[A-Z][A-Z0-9_]*$` (no `export ` prefix).
- Matching surrounding `'...'` or `"..."` quotes on values are unwrapped.
- Multiline values, unquoted inline `#` comments, and shell variable/command expansions are intentionally unsupported.

---

## 8. Secret Handling Rules

- Never log passwords, connection strings with credentials, session cookies, JWT secrets, or webhook signing keys.
- Startup and validation errors must identify **only the failing variable name** (e.g., `Missing required variable: POSTGRES_PASSWORD`), never its value.
- Never store real credentials in `README.md`, ADRs, Postman collections, or test fixtures.

---

## 9. Frontend Public/Private Configuration Rules

- In future Next.js applications (`apps/storefront`, `apps/operations`), **only** explicitly public, non-secret values may carry the `NEXT_PUBLIC_` prefix (e.g., `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_APP_NAME`).
- Database URLs, passwords, API secrets, JWT/cookie secrets, and provider keys must **never** use `NEXT_PUBLIC_` or be imported into client components.
- Hiding or omitting a variable name in client code does **not** make a bundled value secret—anything compiled into browser JS is public.

---

## 10. Test Environment Isolation

- Future automated integration/E2E suites must target dedicated isolated test databases/schemas (or ephemeral test containers) rather than shared development or production data.
- Test configuration must reject production environment settings (`NODE_ENV=production` safeguards) before running destructive test resets.
- Integration tests remain offline and deterministic using local mock provider adapters.

---

## 11. Production Secrets Management Principles

- Production deployments must inject secrets at runtime via a managed secrets vault or platform environment injection—never via committed `.env` files.
- Rotate credentials immediately if accidental exposure occurs.
- Apply least-privilege database roles and separate secrets per environment.

---

## 12. Git Protection and Accidental Secret Exposure

- `.gitignore` excludes `.env`, `.env.*` (with `!.env.example` explicitly allowed), private keys/certificates (`*.pem`, `*.key`, `*.crt`, `*.p8`, `*.p12`, `*.pfx`, `*.jks`, `*.keystore`), and local secret files (`*.secret`, `*.secrets`).
- **Important Limitation:** `.gitignore` only prevents untracked files from being staged; it **does not** protect secrets that were already committed to Git history. Any committed secret requires immediate revocation/rotation and history remediation.

---

## 13. Troubleshooting

| Symptom                                                       | Cause                                               | Fix                                                               |
| :------------------------------------------------------------ | :-------------------------------------------------- | :---------------------------------------------------------------- |
| `[FAIL] Environment file ".env" was not found`                | `.env` has not been created locally yet             | Run `Copy-Item .env.example .env` (only if `.env` does not exist) |
| `[FAIL] Duplicate declaration for <KEY>`                      | The same variable appears twice in `.env`           | Remove the duplicate line and re-run `pnpm.cmd run env:check`     |
| `[FAIL] POSTGRES_PORT must be an integer between 1 and 65535` | Non-numeric or out-of-range port                    | Set a valid TCP port (e.g., `5434`)                               |
| `[FAIL] POSTGRES_PASSWORD contains an unresolved placeholder` | Password left as `CHANGE_ME`, `YOUR_PASSWORD`, etc. | Set a valid local password in `.env`                              |

---

## 14. Current Limitations and Future Implementation Scope

- `scripts/check-env.mjs` validates **local infrastructure variables only** (`POSTGRES_*`, `REDIS_PORT`).
- Runtime application configuration validation (e.g., Zod schemas in `packages/config` for `apps/api`) and `dotenv`/Next.js integration belong to later phases once applications are wired.
- See [Security Architecture](../02-architecture/security-architecture.md) and [Package Boundaries](../02-architecture/package-boundaries.md) for cross-cutting security and dependency rules.
