# `@commercex/contracts`

## Purpose

Defines versioned `/api/v1` API transport contracts, DTO types, and Zod validation boundaries shared between `apps/api`, `apps/storefront`, and `apps/operations`.

## Architectural Responsibility

- Provide a single source of truth for request, response, health/readiness, pagination, and standard error envelope schemas.

## Allowed Dependencies

- `zod`
- `@commercex/shared` only.

## Must Not Contain

- Fastify, Next.js, React, Prisma models/types, SQL details, or business calculation logic.

## Current Implementation Status

- **Phase 1, Step 1.1:** Implements `API_PREFIX_V1`, `apiErrorEnvelopeSchema`, `healthResponseSchema`, and `readinessResponseSchema` with Zod. Commerce domain DTOs will be added in later phases.
