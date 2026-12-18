# `@commercex/operations`

## Purpose

Independent internal Commerce Operations Console web application built with Next.js App Router, React, and TypeScript (`127.0.0.1:3001`).

> **Positioning Note:** This is an independently implemented management console inspired by enterprise commerce workflows. It is **not** Salesforce Business Manager.

## Architectural Responsibility

- Provide role-scoped operator workflows consuming `apps/api` exclusively over `/api/v1/operations/**` with server-enforced RBAC in upcoming phases.

## Allowed Dependencies

- `next`, `react`, `react-dom`
- `@commercex/ui`, `@commercex/contracts`, `@commercex/shared`, `@commercex/config`

## Must Not Contain or Depend On

- **Must not** import `@commercex/storefront`, `@commercex/api`, `@commercex/domain`, Prisma, PostgreSQL drivers, or Redis clients.
- Must never rely on client-side UI visibility as a security boundary.

## Current Implementation Status

- **Phase 1, Step 1.1:** Runnable Next.js 16 App Router application shell (`layout.tsx`, `page.tsx`, `not-found.tsx`, `error.tsx`, `loading.tsx`, `OperationsShell`, CSS Modules).
- **Phase 1, Step 1.2:** Styled with `@commercex/ui` operations theme tokens and shared accessible primitives, plus `OperationsSidebar`, `OperationsTopbar`, `OperationsPageHeader`, `OperationsToolbar`, `OperationsDataWorkspace`, and `OperationsShell` layout components.
- **Phase 1, Step 1.3:** Centralized 34-route App Router architecture across 8 expandable/collapsible navigation groups, responsive mobile sidebar drawer, active nested route highlighting, safe breadcrumb resolution, `OperationsPlaceholderPage`, and automated route/navigation tests (`pnpm.cmd run routes:test`). No management data, RBAC enforcement, or operational workflows are implemented yet.
