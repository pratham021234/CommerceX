# ADR-001: TypeScript as the Primary Development Language

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

CommerceX spans two frontend web applications (`apps/storefront`, `apps/operations`), a REST API and background worker runtime (`apps/api`), and shared domain/contract packages (`packages/domain`, `packages/contracts`). Maintaining consistent data shapes, exact monetary types, and strict module boundaries across all layers is essential.

## Decision

Adopt **TypeScript (strict mode)** on Node.js LTS as the primary language across all applications, shared packages, and automated test suites. JavaScript is restricted to root configuration files where tooling explicitly requires `.js`/`.mjs`/`.cjs`.

## Alternatives Considered

1. **Plain JavaScript (ESNext) + JSDoc:** Lower initial setup friction, but weak compile-time boundary enforcement and higher risk of runtime contract drift between API and frontends.
2. **Polyglot Backend (Go / Java / C#) + TypeScript Frontend:** Strong backend typing, but duplicates DTO/validation definitions across languages and increases local developer setup complexity.

## Advantages

- End-to-end compile-time type safety across domain entities, Zod-inferred API contracts, and React UIs.
- TypeScript project references and strict compiler flags (`strict`, `noUncheckedIndexedAccess`) catch nullability and boundary violations early.
- Single-language toolchain simplifies onboarding, code review, and monorepo CI checks.

## Disadvantages and Trade-offs

- Requires a build/transpilation step (`tsc` / bundler) and disciplined type hygiene.
- Type safety exists only at compile time; runtime validation (Zod) is still mandatory at external trust boundaries.

## Consequences

- `packages/config` will define shared strict `tsconfig` presets.
- All runtime boundary inputs must pair TypeScript types with Zod schemas in `packages/contracts`.
