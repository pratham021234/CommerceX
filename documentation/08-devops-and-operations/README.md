# 08 — DevOps & Operations

This section will document local development environments, CI/CD pipelines, observability, and operational runbooks for **CommerceX**.

## Current & Intended Contents

- [Local Development Environment (Docker, PostgreSQL & Redis)](../05-infrastructure/local-development-environment.md) — Local container setup, environment variables, health checks, and volume lifecycle.
- [Environment Configuration & Secrets Management](../05-infrastructure/environment-and-secrets-management.md) — Environment strategy, variable classification, `.env` validation (`scripts/check-env.mjs`), and secret-handling rules.
- [Application Development Guide](../05-infrastructure/application-development.md) — Installing dependencies, running Storefront/Operations/API shells, and production builds.
- [Phase 0 Foundation Completion Summary](../05-infrastructure/phase-0-foundation-completion.md) — Verified summary of Phase 0 infrastructure, quality, CI, and documentation deliverables.
- _(Planned)_ CI/CD pipeline architecture (`.github/workflows/`)
- _(Planned)_ Structured logging, health checks, and metrics collection standards
- _(Planned)_ Database migration, seeding, and troubleshooting runbooks
