# `@commercex/config`

## Purpose

Centralizes shared configuration presets and environment validation boundaries for CommerceX applications.

## Architectural Responsibility

- Application composition-boundary configuration contracts and shared tooling presets.

## Allowed Dependencies

- Independent of domain logic and runtime application packages.

## Must Not Contain

- Business rules, domain entities, persistence logic, or real environment secrets/credentials.
- Must **never** be imported by `@commercex/domain`.

## Current Implementation Status

- **Phase 0, Step 0.3:** Workspace identity, strict TypeScript configuration, and placeholder entry point established. No ESLint/Prettier or runtime env validators configured yet.
