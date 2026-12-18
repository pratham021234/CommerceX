# `@commercex/contracts`

## Purpose

Defines versioned `/api/v1` API transport contracts, DTO types, and validation boundaries shared between `apps/api`, `apps/storefront`, and `apps/operations`.

## Architectural Responsibility

- Provide a single source of truth for request, response, pagination, and standard error envelope shapes.

## Allowed Dependencies

- `@commercex/shared` only (plus runtime schema validation library such as Zod when added in later phases).

## Must Not Contain

- Database models, Prisma types, SQL details, business calculation logic, or React UI components.

## Current Implementation Status

- **Phase 0, Step 0.3:** Workspace identity, strict TypeScript configuration, and placeholder entry point established. No Zod schemas or API DTOs defined yet.
