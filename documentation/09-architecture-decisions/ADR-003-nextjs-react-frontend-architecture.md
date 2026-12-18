# ADR-003: Next.js and React Application Architecture

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

CommerceX requires two distinct web interfaces: a customer-facing Storefront (`apps/storefront`) needing responsive discovery/SEO-friendly product pages, and an internal Operations Console (`apps/operations`) needing dense data-management workflows. Both must communicate exclusively with `apps/api` over `/api/v1`.

## Decision

Use **Next.js (React + TypeScript)** with **CSS Modules / SCSS** for both `apps/storefront` and `apps/operations`, implementing an accessible, reusable component architecture that consumes typed DTOs from `packages/contracts`.

## Alternatives Considered

1. **Vite + React SPA:** Simpler client-only model, but lacks built-in server-side rendering (SSR) and structured routing conventions useful for storefront product discovery.
2. **Server-Rendered Templates (Handlebars / EJS):** Closer to legacy server templates, but weak interactive state management for multi-step checkout and Operations Console tables.

## Advantages

- Clean separation between browser UI and backend business/persistence layers (`apps/api`).
- SSR/server-component flexibility for storefront SEO and initial load speed, paired with rich React interactivity for cart, variant selection, and admin forms.
- Scoped CSS Modules / SCSS provide maintainable styling without runtime CSS-in-JS overhead.

## Disadvantages and Trade-offs

- Next.js server caching behavior must be carefully opted out of for personalized routes (cart, checkout, account, operations) to prevent cross-user data leaks.
- Running two Next.js apps alongside `apps/api` increases local memory usage slightly compared to a single SPA.

## Security & Operational Implications

- Frontend applications must forward HTTP-only session cookies safely to `apps/api` and never embed database connections or secret API keys in client bundles.

## Related Architecture Documents

- [System Architecture](../02-architecture/system-architecture.md)
- [Package Boundaries](../02-architecture/package-boundaries.md)
- [Security Architecture](../02-architecture/security-architecture.md)
