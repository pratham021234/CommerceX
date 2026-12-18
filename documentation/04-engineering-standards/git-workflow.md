# CommerceX Git Workflow & Commit Standards

This guide defines the branching strategy, Conventional Commit rules, pull request lifecycle, and PowerShell-compatible Git commands for **CommerceX**.

---

## 1. Branch Strategy

`main` is the single protected-style integration branch representing clean, reviewed, CI-passing work. Never commit directly to `main` during normal feature development, and never rewrite or rename `main`.

| Branch Pattern                 | When to Use                                          | Example                               |
| :----------------------------- | :--------------------------------------------------- | :------------------------------------ |
| `main`                         | Stable, reviewed integration branch                  | `main`                                |
| `feature/<short-description>`  | New functional capabilities or domain modules        | `feature/catalog-sku-entities`        |
| `fix/<short-description>`      | Non-urgent bug fixes                                 | `fix/cart-quantity-rounding`          |
| `hotfix/<short-description>`   | Urgent fixes required immediately on `main`          | `hotfix/checkout-idempotency-lock`    |
| `docs/<short-description>`     | Documentation and ADR updates                        | `docs/sfcc-pricebook-mapping`         |
| `refactor/<short-description>` | Structural code improvements without behavior change | `refactor/extract-money-value-object` |
| `test/<short-description>`     | Adding or strengthening automated test suites        | `test/inventory-concurrency-specs`    |
| `chore/<short-description>`    | Tooling, dependency updates, CI, and maintenance     | `chore/ci-node-24-setup`              |

### Naming Rules

- Use lowercase `kebab-case` after the prefix.
- Keep descriptions concise (2–5 words) and descriptive.

---

## 2. Step-by-Step Developer Workflow (PowerShell)

### A. Create a Branch from `main`

```powershell
git checkout main
git pull origin main
git checkout -b feature/your-short-description
```

### B. Make Focused Commits (Conventional Commits)

Stage only files related to your logical change and verify `git status` and `git diff` before committing:

```powershell
git status
git diff
git add <specific-files>
git commit -m "feat(catalog): add master product entity invariants"
```

### C. Keep Your Branch Synchronized with `main`

Before opening or merging a pull request, pull the latest `main` and integrate it cleanly into your feature branch:

```powershell
git fetch origin
git rebase origin/main
# Or, if you prefer avoiding history rewrite on shared feature branches:
# git merge origin/main
```

### D. Resolving Merge Conflicts

1. When `git rebase origin/main` or `git merge origin/main` pauses on conflicts, inspect affected files via `git status`.
2. Open each conflicted file, resolve `<<<<<<<`, `=======`, `>>>>>>>` markers carefully, and verify logic rather than blindly accepting one side.
3. Run local quality checks (`pnpm.cmd run check`), then finish:

```powershell
git add <resolved-files>
git rebase --continue   # or `git commit` if merging
```

If a rebase goes wrong before pushing, abort safely with `git rebase --abort`.

### E. Run Local Checks & Open a Pull Request

Run all repository quality gates before pushing:

```powershell
pnpm.cmd run check
git diff --check
git push -u origin feature/your-short-description
```

Open a Pull Request targeting `main` on GitHub (`pratham021234/CommerceX`) and complete `.github/pull_request_template.md`.

### F. Completing Review, Merging & Cleaning Up

1. Address review feedback with clean follow-up commits and resolve all review conversations.
2. Ensure all GitHub Actions CI checks pass cleanly.
3. Merge via GitHub Pull Request (squash or merge commit per repository settings).
4. Delete the completed remote branch (via GitHub UI) and clean up locally:

```powershell
git checkout main
git pull origin main
git branch -d feature/your-short-description
git fetch --prune
```

---

## 3. Conventional Commit Conventions

All commits must follow:

```text
<type>(<optional-scope>): <imperative-description>

[optional body explaining why]

[optional footer(s)]
```

### Allowed Commit Types

| Type       | Purpose                                        |
| :--------- | :--------------------------------------------- |
| `feat`     | New user-facing or domain feature              |
| `fix`      | Bug fix                                        |
| `docs`     | Documentation or ADR changes only              |
| `refactor` | Code restructuring without behavior change     |
| `test`     | Adding or updating automated tests             |
| `chore`    | Maintenance, tooling, or configuration updates |
| `build`    | Build system or workspace dependency changes   |
| `ci`       | GitHub Actions workflow or CI script updates   |
| `perf`     | Performance optimization                       |
| `revert`   | Reverting a previous commit                    |

### Good vs. Bad Commit Examples

- **Good:**
  - `feat(pricing): add currency-safe Money value object`
  - `fix(checkout): prevent negative inventory on concurrent reserve`
  - `docs(infra): document local Docker Postgres and Redis setup`
  - `ci(workflows): add frozen-lockfile quality and env:test jobs`
- **Bad:**
  - `update` (too vague)
  - `changes` (no type, scope, or meaning)
  - `final` / `wip` / `fix stuff` (uninformative)
  - `feat: added everything and fixed login and updated readme` (multiple unrelated changes in one commit)

### Commit Hygiene Rules

- **One logical change per commit:** Keep commits focused and reviewable.
- **Imperative lowercase summary:** Write `"add ..."`, `"fix ..."`, `"document ..."` under 72 characters without a trailing period.
- **Zero Forbidden Artifacts:** Never commit `.env`, credentials, API keys, `node_modules/`, `dist/`, `.next/`, or unrelated files.
