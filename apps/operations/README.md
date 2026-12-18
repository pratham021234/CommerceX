# `@commercex/operations`

## Purpose

Independent internal Commerce Operations Console web application for managing catalog, categories, price books, promotions, inventory, orders, returns, customers, content, RBAC roles, and audit logs.

> **Positioning Note:** This is an independently implemented management console inspired by enterprise commerce workflows. It is **not** Salesforce Business Manager.

## Architectural Responsibility

- Provide role-scoped operator workflows consuming `apps/api` exclusively over `/api/v1/operations/**` with server-enforced RBAC.

## Allowed Dependencies

- `@commercex/contracts`
- `@commercex/shared`
- `@commercex/config`

## Must Not Contain or Depend On

- **Must not** import `@commercex/api`, `@commercex/domain`, Prisma, PostgreSQL drivers, or Redis clients.
- Must never rely on client-side UI visibility as a security boundary.

## Current Implementation Status

- **Phase 0, Step 0.3:** Workspace identity, browser/TSX TypeScript configuration, and placeholder entry point established. Next.js, React, and admin UI components are **not** installed or implemented yet.
