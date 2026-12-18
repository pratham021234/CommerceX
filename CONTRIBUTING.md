# Contributing to CommerceX

Thank you for your interest in contributing to **CommerceX**. This project follows structured engineering standards to maintain clarity, modularity, and production-grade discipline across every phase.

## Before You Start

1. Review the [Product Vision](documentation/01-product/product-vision.md) to understand project scope and boundaries.
2. Read the [Engineering Standards](documentation/04-engineering-standards/engineering-standards.md) carefully.
3. Note our SFCC positioning rule: never represent local CommerceX code or workflows as official Salesforce B2C Commerce runtime functionality.

## Development Workflow

1. **Branch from `main`** using a descriptive branch prefix:
   - `feat/<short-description>`
   - `fix/<short-description>`
   - `docs/<short-description>`
   - `chore/<short-description>`
   - `refactor/<short-description>`
   - `test/<short-description>`
2. **Keep changes focused** and aligned with the active phase/step.
3. **Write Conventional Commits**, for example:
   - `docs(product): add initial product vision document`
   - `feat(pricing): implement tiered promotion rule evaluator`
4. **Never commit secrets, credentials, or `.env` files.** Only placeholder templates belong in `.env.example`.

## Pull Request Expectations

- Fill out the [Pull Request Template](.github/pull_request_template.md) completely.
- Ensure documentation is updated alongside behavioral or architectural changes.
- Verify all relevant linters, type checks, and test suites pass (once implemented in subsequent phases).

## Reporting Issues

- Use the [Bug Report Template](.github/ISSUE_TEMPLATE/bug_report.md) for defects.
- Use the [Feature Request Template](.github/ISSUE_TEMPLATE/feature_request.md) for new capabilities or improvements.
