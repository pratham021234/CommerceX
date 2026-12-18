# `@commercex/storefront`

## Purpose

Customer-facing B2C retail web application for product discovery, search, product details, wishlist, cart, customer account, checkout, and order/return tracking.

## Architectural Responsibility

- Render responsive, accessible storefront UI consuming `apps/api` exclusively over `/api/v1` REST endpoints.

## Allowed Dependencies

- `@commercex/contracts`
- `@commercex/shared`
- `@commercex/config`

## Must Not Contain or Depend On

- **Must not** import `@commercex/api`, `@commercex/domain`, Prisma, PostgreSQL drivers, or Redis clients.
- Must not compute authoritative prices, promotion discounts, or inventory reservations client-side.
- Uses React/Next.js rather than SFCC ISML templates.

## Current Implementation Status

- **Phase 0, Step 0.3:** Workspace identity, browser/TSX TypeScript configuration, and placeholder entry point established. Next.js, React, and UI components are **not** installed or implemented yet.
