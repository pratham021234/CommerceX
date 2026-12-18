# `@commercex/test-utils`

## Purpose

Provides deterministic test factories, fixtures, clock helpers, and in-memory port stubs for CommerceX automated test suites.

## Architectural Responsibility

- Support unit, integration, contract, and security tests without external network dependencies.

## Allowed Dependencies

- Development/test-only dependencies on `@commercex/domain`, `@commercex/contracts`, and `@commercex/shared`.

## Must Not Contain or Be Used For

- **Must never be included as a production runtime dependency** in `apps/*` or production packages.
- Must not contain real credentials or connect to external production services.

## Current Implementation Status

- **Phase 0, Step 0.3:** Workspace identity, strict TypeScript configuration, and placeholder entry point established. No test runners or fixtures implemented yet.
