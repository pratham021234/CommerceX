# `@commercex/api`

## Purpose

Backend modular monolith application hosting the Fastify REST API (`127.0.0.1:4000`), application use cases, persistence adapters, simulated provider gateways, and background job workers.

## Architectural Responsibility

- Own all direct connections to PostgreSQL (via Prisma) and Redis / BullMQ in upcoming phases.
- Enforce authentication, RBAC, resource ownership (BOLA/IDOR protection), Zod validation, structured Pino logging, and audit trails.
- Compose `@commercex/domain` modules with infrastructure adapters.

## Allowed Dependencies

- `fastify`, `zod`
- `@commercex/domain`, `@commercex/contracts`, `@commercex/shared`, `@commercex/config`

## Must Not Contain

- React or Next.js frontend UI code.
- Claims of native SFCC runtime execution (`dw.*` APIs, SFRA cartridges, or SCAPI/OCAPI servers).

## Current Implementation Status

- **Phase 1, Step 1.1:** Runnable Fastify 5 application shell separating `buildApiApp()` (`src/app.ts`) from `server.ts` startup, providing `GET /health`, `GET /health/ready` (explicitly reporting PostgreSQL and Redis as `not_configured`), request/correlation ID propagation, standardized error envelopes, and graceful shutdown. No Prisma, Redis clients, or `/api/v1` commerce routes are implemented yet.
