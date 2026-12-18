# `@commercex/api`

## Purpose

Backend modular monolith application hosting the `/api/v1` REST API, application use cases, persistence adapters, simulated provider gateways, and background job workers.

## Architectural Responsibility

- Own all direct connections to PostgreSQL (via Prisma) and Redis / BullMQ.
- Enforce authentication, RBAC, resource ownership (BOLA/IDOR protection), input validation, structured logging, and audit trails.
- Compose `@commercex/domain` modules with infrastructure adapters.

## Allowed Dependencies

- `@commercex/domain`
- `@commercex/contracts`
- `@commercex/shared`
- `@commercex/config`

## Must Not Contain

- React or Next.js frontend UI code.
- Claims of native SFCC runtime execution (`dw.*` APIs, SFRA cartridges, or SCAPI/OCAPI servers).

## Current Implementation Status

- **Phase 0, Step 0.3:** Workspace identity, server TypeScript configuration, and placeholder entry point established. Fastify, Prisma, PostgreSQL, Redis, and API routes are **not** implemented yet.
