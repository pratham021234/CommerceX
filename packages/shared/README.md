# `@commercex/shared`

## Purpose

Provides minimal, pure, domain-agnostic and framework-agnostic TypeScript primitives shared across CommerceX workspaces.

## Architectural Responsibility

- Foundational primitive types and pure utility helpers free of runtime framework dependencies.

## Allowed Dependencies

- Independent of all other `@commercex/*` workspace packages.

## Must Not Contain

- Business domain logic (catalog, pricing, promotions, inventory, cart, checkout, orders).
- React, Next.js, Fastify, Prisma, Redis, BullMQ, or environment configuration reads.
- Dumping-ground helpers unrelated to pure shared primitives.

## Current Implementation Status

- **Phase 0, Step 0.3:** Workspace identity, strict TypeScript configuration, and placeholder entry point established. No utility implementations added yet.
