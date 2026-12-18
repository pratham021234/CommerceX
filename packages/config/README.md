# `@commercex/config`

## Purpose

Centralizes composition-boundary runtime configuration validation schemas and shared tooling presets for CommerceX applications.

## Architectural Responsibility

- Validate runtime environment variables via Zod (`parseApiRuntimeConfig`) at application startup boundaries without printing secret values.

## Allowed Dependencies

- `zod`
- Independent of domain logic and runtime application packages.

## Must Not Contain

- Business rules, domain entities, persistence logic, or real environment secrets/credentials.
- Must **never** be imported by `@commercex/domain`.

## Current Implementation Status

- **Phase 1, Step 1.1:** Implements `parseApiRuntimeConfig(rawEnv)` for `@commercex/api` startup validation. Frontend runtime config schemas and database/Redis env validators will be added in later phases.
