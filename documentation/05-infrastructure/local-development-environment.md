# CommerceX Local Development Environment (Docker, PostgreSQL & Redis)

> **Scope & Positioning Notice:** CommerceX is an independently developed, locally runnable B2C commerce engineering platform. It requires **zero** Salesforce B2C Commerce (SFCC) access, sandboxes, Business Manager instances, or Salesforce credentials. In Phase 0, Step 0.5, local infrastructure provides **PostgreSQL** and **Redis** only—no application framework (Fastify, Prisma, Next.js, BullMQ) is connected yet.

---

## 1. Purpose and Scope

This guide documents how to start, verify, inspect, stop, and reset the reproducible local infrastructure stack for **CommerceX** using Docker Compose (`compose.yaml`).

Included in Step 0.5:

- Local **PostgreSQL 16** (`postgres:16-alpine`) container for future authoritative relational persistence.
- Local **Redis 7** (`redis:7-alpine`) container for future non-authoritative caching, rate limiting, and BullMQ job queues.
- Named persistent Docker volumes and loopback-bound (`127.0.0.1`) ports.

Not yet included in Step 0.5:

- Application database connections, Prisma schema or migrations, BullMQ workers, or Redis caching code.

---

## 2. Architecture Overview

CommerceX separates authoritative persistence from transient infrastructure state:

- **PostgreSQL (`postgres` service):** Authoritative relational source of truth for future business entities, ACID transactions, row-level locking, and migrations.
- **Redis (`redis` service):** Non-authoritative infrastructure store for future caching, rate limiting, and BullMQ queues. Redis must **never** become the authoritative store for inventory, orders, payment records, or final checkout totals.
- **Network Isolation:** Both services run on a Compose-managed bridge network and publish ports exclusively on `127.0.0.1` so they are never exposed to external network interfaces (`0.0.0.0`).

---

## 3. Prerequisites

- **Windows 10/11** with PowerShell
- **Docker Desktop for Windows** with Docker Engine and Docker Compose v2+ (`docker compose`)
- **Node.js 24.x** and **pnpm 11.x** (invoked as `pnpm.cmd` in PowerShell when `.ps1` script execution is restricted)

---

## 4. Docker Desktop Requirements for Windows

1. Ensure **Docker Desktop** is installed and running (status indicator shows **Engine running** using the Linux containers WSL 2 backend).
2. Confirm Docker CLI and daemon availability from PowerShell:

```powershell
docker --version
docker compose version
docker info --format '{{.ServerVersion}}'
```

If `docker info` fails with a named-pipe error (`//./pipe/dockerDesktopLinuxEngine`), launch Docker Desktop and wait for the engine to finish initializing before running Compose commands.

---

## 5. Repository Environment Setup

1. Copy `.env.example` to `.env` in the repository root (`d:/SFCC/CommerceX`):

```powershell
Copy-Item .env.example .env
```

2. Review `.env` and adjust values if needed for your workstation.
3. **Never commit `.env`**. Verify `.gitignore` ignores `.env` while tracking `.env.example`.

---

## 6. Environment Variable Reference

| Variable            | Purpose                                    | Default Example in `.env.example` |
| :------------------ | :----------------------------------------- | :-------------------------------- |
| `POSTGRES_DB`       | Initial PostgreSQL database name           | `commercex_dev`                   |
| `POSTGRES_USER`     | PostgreSQL superuser/owner role for local  | `commercex_user`                  |
| `POSTGRES_PASSWORD` | Local development database password        | `commercex_local_dev_password`    |
| `POSTGRES_PORT`     | Host loopback port mapped to Postgres 5432 | `5434`                            |
| `REDIS_PORT`        | Host loopback port mapped to Redis 6379    | `6380`                            |

> **Port Choice Note:** Default host ports `5434` (PostgreSQL) and `6380` (Redis) avoid collisions with standard `5432` or `6379` services that may already be running on a developer workstation. Inside the Compose network, services still listen on their native container ports (`5432` and `6379`).
>
> **Note on `DATABASE_URL`:** `DATABASE_URL` (along with `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USER`, `DATABASE_PASSWORD`, `REDIS_HOST`, and `REDIS_PASSWORD`) in `.env.example` is a planned future application configuration placeholder and is **not** consumed by the current `compose.yaml` services.

---

## 7. Starting PostgreSQL and Redis

Validate the rendered Compose configuration first (optional but recommended):

```powershell
pnpm.cmd run infra:config
# Equivalent direct command:
docker compose config
```

Start both services in detached mode:

```powershell
pnpm.cmd run infra:up
# Equivalent direct command:
docker compose up -d
```

---

## 8. Verifying Service Health

Check container states and health checks:

```powershell
pnpm.cmd run infra:ps
# Equivalent direct command:
docker compose ps
```

Both `commercex-postgres` and `commercex-redis` should report status `Up ... (healthy)`.

Direct service readiness probes inside the containers:

```powershell
# PostgreSQL readiness (uses container environment variables)
docker compose exec postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

# PostgreSQL read-only query
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT 1;"'

# Redis liveness ping
docker compose exec redis redis-cli ping
```

Expected results:

- `pg_isready` exits `0` (`accepting connections`).
- `SELECT 1;` returns `1`.
- `redis-cli ping` returns `PONG`.

---

## 9. Connecting from the Host Machine

Tools or future applications running directly on Windows (`apps/api` in local dev) connect through the loopback interface `127.0.0.1` / `localhost` and the configured **host ports**:

- **PostgreSQL Host Address:** `localhost` (or `127.0.0.1`) on port `${POSTGRES_PORT}` (default `5434`)
- **Redis Host Address:** `localhost` (or `127.0.0.1`) on port `${REDIS_PORT}` (default `6380`)

Example PostgreSQL URI from the host (matching `.env.example` defaults):

```text
postgresql://commercex_user:<POSTGRES_PASSWORD>@localhost:5434/commercex_dev
```

---

## 10. Connecting from Another Compose Container

Any future service running **inside** the same Docker Compose network must use the **Compose service names** and **container-internal ports**, never `localhost` or host-mapped ports:

- **PostgreSQL Container Address:** `postgres:5432`
- **Redis Container Address:** `redis:6379`

Example PostgreSQL URI from another Compose container:

```text
postgresql://commercex_user:<POSTGRES_PASSWORD>@postgres:5432/commercex_dev
```

---

## 11. Viewing Service Logs

```powershell
# Combined logs (last 100 lines)
pnpm.cmd run infra:logs
# Equivalent: docker compose logs --tail=100

# PostgreSQL logs only
pnpm.cmd run infra:logs:postgres
# Equivalent: docker compose logs --tail=100 postgres

# Redis logs only
pnpm.cmd run infra:logs:redis
# Equivalent: docker compose logs --tail=100 redis
```

---

## 12. Stopping Services

Stop and remove containers while **preserving** persistent named volumes:

```powershell
pnpm.cmd run infra:down
# Equivalent direct command:
docker compose down
```

Restart running containers without removing them:

```powershell
pnpm.cmd run infra:restart
# Equivalent direct command:
docker compose restart
```

---

## 13. Persistent Volume Behavior

`compose.yaml` defines two named Docker volumes:

- `commercex_postgres_data` → mounted at `/var/lib/postgresql/data`
- `commercex_redis_data` → mounted at `/data` (Redis runs with `--appendonly yes --appendfsync everysec`)

Normal `docker compose stop`, `docker compose restart`, and `docker compose down` commands **preserve** both named volumes so local database schemas, seed data, and Redis state survive container restarts.

Inspect CommerceX volumes:

```powershell
docker volume ls --filter name=commercex_
```

---

## 14. Resetting Local Database and Redis Data

> **WARNING — DESTRUCTIVE ACTION:** Running `docker compose down -v` **permanently deletes** `commercex_postgres_data` and `commercex_redis_data`, wiping all local PostgreSQL databases, tables, and Redis data. Only run this when you intentionally want a clean slate.

```powershell
docker compose down -v
```

After resetting volumes, bring up fresh empty services with:

```powershell
pnpm.cmd run infra:up
```

---

## 15. Troubleshooting Common Issues

| Symptom                                                                             | Likely Cause                                                                          | Resolution                                                                                            |
| :---------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------- |
| `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified` | Docker Desktop is stopped or still starting.                                          | Start Docker Desktop and wait for **Engine running**.                                                 |
| `error: POSTGRES_PASSWORD: Set POSTGRES_PASSWORD in .env`                           | Missing `.env` file in repo root.                                                     | Run `Copy-Item .env.example .env` and retry.                                                          |
| `Bind for 127.0.0.1:5434 failed: port is already allocated`                         | Another local service uses port `5434` (or `6380`).                                   | Change `POSTGRES_PORT` or `REDIS_PORT` in `.env` to a free port.                                      |
| `pnpm` fails with `.ps1 cannot be loaded` in PowerShell                             | Windows script execution policy blocks `.ps1` shims.                                  | Invoke `pnpm.cmd run <script>` instead of `pnpm`.                                                     |
| Postgres container stays `unhealthy`                                                | Corrupted volume or mismatched password after changing `POSTGRES_PASSWORD` in `.env`. | Inspect `pnpm.cmd run infra:logs:postgres`; for fresh local data, reset via `docker compose down -v`. |

---

## 16. Security Limitations of Local Development Configuration

- **Local Development Only:** Credentials in `.env.example` are non-secret placeholders intended solely for isolated local developer machines.
- **No Redis Authentication:** Redis runs without `requirepass` / ACLs for local developer ergonomics. This is acceptable **only** because `compose.yaml` binds the port strictly to `127.0.0.1` on a trusted local workstation. Never expose this configuration to `0.0.0.0`, shared networks, or production environments.
- **No TLS Termination:** Local container traffic runs unencrypted over loopback/bridge networking; production deployments would require TLS, strong secret management, and network policies.

---

## 17. Explicitly Out-of-Scope Future Integrations

The following are intentionally excluded from Step 0.5 and belong to later phases:

- Prisma ORM setup, schema authoring, and database migrations
- Fastify, Next.js, or React database/Redis client connections
- BullMQ worker processes and Redis caching implementations
- Monitoring stacks (Prometheus, Grafana), reverse proxies, Kubernetes, Terraform, or cloud deployments
- Any Salesforce B2C Commerce (SFCC) sandbox or Business Manager integration
