# Contributing to CommerceX

Thank you for your interest in contributing to **CommerceX**. This project follows structured engineering standards to maintain clarity, modularity, and production-grade discipline across every phase.

## Before You Start

1. Review the [Product Vision](documentation/01-product/product-vision.md) to understand project scope and boundaries.
2. Read the [Engineering Standards](documentation/04-engineering-standards/engineering-standards.md) and [Git Workflow Guide](documentation/04-engineering-standards/git-workflow.md) carefully.
3. Note our SFCC positioning rule: never represent local CommerceX code or workflows as official Salesforce B2C Commerce runtime functionality.

## Getting Started Locally (PowerShell)

1. **Clone the repository and install dependencies:**

   ```powershell
   git clone https://github.com/pratham021234/CommerceX.git
   Set-Location CommerceX
   pnpm.cmd install --frozen-lockfile
   ```

   _(On Windows systems where PowerShell blocks `.ps1` shims, invoke `pnpm.cmd` instead of `pnpm`.)_

2. **Create a feature branch from `main`:**

   ```powershell
   git checkout main
   git pull origin main
   git checkout -b feature/your-short-description
   ```

   Allowed branch prefixes:
   - `feature/<short-description>`
   - `fix/<short-description>`
   - `hotfix/<short-description>`
   - `docs/<short-description>`
   - `refactor/<short-description>`
   - `test/<short-description>`
   - `chore/<short-description>`

3. **Make focused Conventional Commits:**

   ```powershell
   git commit -m "feat(pricing): add Money minor-unit value object"
   ```

   - Keep one logical change per commit.
   - Never commit `.env`, credentials, `node_modules/`, `dist/`, or unrelated edits.

4. **Run local quality checks before opening a PR:**

   ```powershell
   pnpm.cmd run check
   git diff --check
   ```

   `pnpm.cmd run check` runs Prettier formatting (`format:check`), ESLint (`lint`), root TypeScript (`typecheck`), workspace TypeScript (`typecheck:workspaces`), and environment utility tests (`env:test`).

## Pull Request & CI Expectations

1. Push your branch (`git push -u origin <branch>`) and open a Pull Request targeting `main`.
2. Fill out the [Pull Request Template](.github/pull_request_template.md) (mark `N/A` where sections do not apply to small documentation-only PRs).
3. GitHub Actions CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) validates every PR and push to `main` across two jobs:
   - **Install & Code Quality:** `pnpm install --frozen-lockfile`, `format:check`, `lint`, `typecheck`, `typecheck:workspaces`.
   - **Environment Utility Tests:** `pnpm run env:test` (`node --test scripts/check-env.test.mjs`).
4. Both CI jobs must pass and review feedback must be resolved before merging. (Note: Branch protection rules must be configured manually in GitHub Settings; see [GitHub Repository Settings Guide](documentation/04-engineering-standards/github-repository-settings.md).)

## Reporting Issues

- Use the [Bug Report Template](.github/ISSUE_TEMPLATE/bug_report.md) for defects (redact any sensitive values).
- Use the [Feature Request Template](.github/ISSUE_TEMPLATE/feature_request.md) for new capabilities or improvements.
