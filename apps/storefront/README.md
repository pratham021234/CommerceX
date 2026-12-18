# `@commercex/storefront`

## Purpose

Customer-facing B2C retail web application built with Next.js App Router, React, and TypeScript (`127.0.0.1:3000`).

## Architectural Responsibility

- Render responsive, accessible storefront UI consuming `apps/api` exclusively over `/api/v1` REST endpoints in upcoming phases.

## Allowed Dependencies

- `next`, `react`, `react-dom`
- `@commercex/contracts`, `@commercex/shared`, `@commercex/config`

## Must Not Contain or Depend On

- **Must not** import `@commercex/api`, `@commercex/operations`, `@commercex/domain`, Prisma, PostgreSQL drivers, or Redis clients.
- Must not compute authoritative prices, promotion discounts, or inventory reservations client-side.
- Uses React/Next.js rather than SFCC ISML templates.

## Current Implementation Status

- **Phase 1, Step 1.1:** Runnable Next.js 16 App Router application shell (`layout.tsx`, `page.tsx`, `not-found.tsx`, `error.tsx`, `loading.tsx`, `StorefrontShell`, CSS Modules). No commerce features (catalogue, search, cart, auth, checkout) are implemented yet.
