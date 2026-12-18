# GitHub Repository Settings & Governance Guide

This document describes recommended GitHub repository configuration for **`pratham021234/CommerceX`**.

> **Status Clarification (Important):** Settings described below are **recommended configuration practices**, not settings verified as active on GitHub. No GitHub API calls or remote setting changes were performed during Step 0.7; these protections must be configured manually in the GitHub repository UI by the repository owner.

---

## 1. Recommended Branch Protection / Ruleset Settings for `main`

| Setting                                              | Recommended Value                                                                  | Rationale                                                                  |
| :--------------------------------------------------- | :--------------------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| **Require a pull request before merging**            | Enabled (at least 1 approving review when collaborating)                           | Prevents unreviewed direct pushes to `main`.                               |
| **Require status checks to pass before merging**     | Enabled — require CI jobs `Install & Code Quality` and `Environment Utility Tests` | Guarantees formatting, lint, TypeScript, and `env:test` pass before merge. |
| **Require branches to be up to date before merging** | Enabled                                                                            | Ensures PRs are tested against the latest `main` state.                    |
| **Require conversation resolution before merging**   | Enabled                                                                            | Prevents unresolved review feedback from being merged.                     |
| **Restrict force pushes (`Allow force pushes`)**     | Disabled (blocked)                                                                 | Protects `main` commit history from destructive rewrites.                  |
| **Restrict deletions (`Allow deletions`)**           | Disabled (blocked)                                                                 | Prevents accidental deletion of the primary integration branch.            |

---

## 2. Recommended Merge & Cleanup Strategy

- **Pull Request Merge Method:** Prefer **Squash and merge** (with Conventional Commit PR title) or **Create a merge commit** depending on whether feature branch commit history should remain granular; disable unreviewed rebase merges if contributors are unfamiliar with rebase conflict edge cases.
- **Automatically delete head branches:** Enabled — keeps remote branches tidy once PRs are merged.

---

## 3. Recommended Actions & Permission Settings

- **Workflow Permissions:** Keep **Read repository contents and packages permissions** as the repository default; individual workflows (`.github/workflows/ci.yml`) declare `permissions: contents: read` explicitly.
- **Third-Party Actions:** Prefer official/verified actions (`actions/checkout`, `actions/setup-node`, `pnpm/action-setup`) pinned to maintained major versions.
- **Secrets & Environments:** Do not store production or third-party credentials in repository secrets unless a separately designed and reviewed phase requires them.

---

## 4. How to Configure Manually in GitHub UI

1. Open `https://github.com/pratham021234/CommerceX` while signed in as the repository administrator.
2. Navigate to **Settings** → **General** → **Pull Requests**:
   - Enable **Automatically delete head branches**.
   - Select your preferred merge options (**Allow squash merging** / **Allow merge commits**).
3. Navigate to **Settings** → **Rules** → **Rulesets** (or **Settings** → **Branches** → **Add branch protection rule**):
   - Target branch: `main`.
   - Enable **Require a pull request before merging**.
   - Enable **Require status checks to pass**, then search and select:
     - `Install & Code Quality`
     - `Environment Utility Tests`
   - Enable **Require branches to be up to date before merging** (or equivalent strict status checks).
   - Enable **Require conversation resolution before merging**.
   - Ensure **Block force pushes** and **Restrict deletions** are active.
   - Save the ruleset / rule.
4. Navigate to **Settings** → **Actions** → **General** → **Workflow permissions**:
   - Select **Read repository contents and packages permissions**.
   - Save changes.
