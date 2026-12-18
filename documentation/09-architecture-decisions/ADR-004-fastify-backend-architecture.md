# ADR-004: Fastify Backend Architecture

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

`apps/api` must expose a versioned `/api/v1` REST API serving both Storefront and Operations Console clients, with strong TypeScript support, schema-driven validation, OpenAPI documentation, structured logging, and fast integration testing.

## Decision

Use **Fastify** on Node.js LTS as the HTTP framework for `apps/api`, paired with **Zod** for schema validation and OpenAPI generation, and Fastify's plugin encapsulation for modular route registration.

## Alternatives Considered

1. **Express:** Ubiquitous ecosystem, but lacks built-in schema validation, native Pino structured logging, plugin encapsulation, and in-process `inject()` testing without extra wrappers.
2. **NestJS:** Strong modular structure, but introduces heavy decorator/reflect-metadata boilerplate and framework coupling that can obscure explicit Clean Architecture dependency wiring.

## Advantages

- Built-in plugin encapsulation aligns naturally with modular monolith route grouping (`/api/v1/storefront`, `/api/v1/operations`).
- `fastify.inject()` enables fast, deterministic API integration tests without binding network ports.
- Native Pino logger integration and Zod type-provider support streamline observability and OpenAPI spec generation.

## Disadvantages and Trade-offs

- Explicit dependency injection wiring in the composition root must be designed cleanly by the team rather than relying on an opinionated DI container like NestJS.

## Security & Operational Implications

- Centralized Fastify `onRequest` / `preHandler` hooks enforce request IDs, CORS, rate limiting, cookie authentication, RBAC guards, and redacted error serialization uniformly.

## Related Architecture Documents

- [System Architecture](../02-architecture/system-architecture.md)
- [API Architecture](../02-architecture/api-architecture.md)
- [Observability Architecture](../02-architecture/observability-architecture.md)
