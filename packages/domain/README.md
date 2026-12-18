# `@commercex/domain`

## Purpose

Houses CommerceX's pure, framework-agnostic commerce domain core (entities, value objects, policies, state machines, domain errors, and port interfaces).

## Architectural Responsibility

- Enforce business invariants across the 20 bounded commerce domain modules independently of transport, UI, or persistence frameworks.

## Allowed Dependencies

- `@commercex/shared` only.

## Must Not Contain or Depend On

- **Must not import `@commercex/config`** (runtime configuration belongs at the application composition boundary).
- Must not depend on React, Next.js, Fastify, Prisma, PostgreSQL drivers, Redis, or BullMQ.
- Must not contain HTTP routes, SQL queries, or UI components.

## Current Implementation Status

- **Phase 0, Step 0.3:** Workspace identity, strict TypeScript configuration, and placeholder entry point established. No domain entities or business logic implemented yet.
