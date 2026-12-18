# CommerceX Security Architecture

This document defines authentication, authorization, session security, ownership enforcement (BOLA/IDOR prevention), input hygiene, and auditability across CommerceX.

---

## 1. Roles & Access Matrix

| Role                  | Context    | Scope & Permissions                                                                                                                       |
| :-------------------- | :--------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| **Guest**             | Storefront | Browse active catalog/categories/search, manage own anonymous guest cart, initiate checkout.                                              |
| **Customer**          | Storefront | All Guest capabilities + manage own profile, addresses, wishlist, submit product reviews, view own orders, request returns on own orders. |
| **Support Agent**     | Operations | Read-only customer lookup, read order/return details, assist with return status inquiries (no catalog/pricing/RBAC mutations).            |
| **Merchandiser**      | Operations | Create/update master products, variants, categories, content blocks, and moderate reviews.                                                |
| **Inventory Manager** | Operations | View inventory, perform audited stock adjustments, update safety stock, inspect reservations and ledger.                                  |
| **Promotion Manager** | Operations | Create/update price books, price entries, promotional campaigns, and coupon codes.                                                        |
| **Order Manager**     | Operations | Manage order fulfillment transitions, cancellations, return approvals, and simulated refund triggers.                                     |
| **Administrator**     | Operations | Full Operations Console permissions, including operator account lifecycle, role assignments, and audit log inspection.                    |

---

## 2. Authentication vs. Authorization & Context Separation

- **Authentication (Who are you?):** Verifies credentials (email + password) and binds an opaque, cryptographically random session identifier stored server-side (PostgreSQL `sessions` table, optionally cached in Redis with immediate revocation on logout/password change).
- **Authorization (What may you do?):** Evaluates actor context, RBAC permissions, and resource ownership rules on every protected request inside `apps/api`.
- **Strict Customer vs. Operations Separation:**
  - Storefront uses cookie `sf_sid` (and `guest_cart` for anonymous baskets).
  - Operations Console uses a distinct cookie `ops_sid` and distinct `/api/v1/operations/**` auth endpoints.
  - A Customer session can **never** authenticate against Operations endpoints, and Operations UI visibility never substitutes for API-side permission guards.

---

## 3. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    autonumber
    actor Actor as "Customer / Operator (Browser)"
    participant UI as "Storefront / Operations UI"
    participant API as "apps/api (Auth + RBAC + Ownership Guard)"
    participant PG as "PostgreSQL (sessions + roles + resources)"

    Actor->>UI: Submit Login Credentials
    UI->>API: POST /api/v1/{storefront|operations}/auth/login
    API->>PG: Verify account + Argon2id password hash + lockout status
    alt Invalid Credentials
        API->>PG: Increment failed attempt counter + emit audit/security log
        API-->>UI: 401 Unauthorized (generic message)
    else Valid Credentials
        API->>PG: Create opaque session record (with actorType & expiry)
        API-->>UI: 200 OK + Set-Cookie (HttpOnly, SameSite=Lax, Secure)
    end

    Actor->>UI: Request Protected Resource (e.g. GET /orders/:orderId)
    UI->>API: Request with HTTP-only Session Cookie
    API->>API: Verify CSRF origin/token (for state-changing methods)
    API->>PG: Resolve active session & actorType
    alt Operations Endpoint
        API->>API: Check RBAC Permission (e.g. orders:read)
    else Storefront Account/Order Endpoint
        API->>PG: Query resource scoped by WHERE id = :orderId AND customer_id = :actorId
    end
    alt Authorized & Owner Matches
        API-->>UI: 200 OK (Resource DTO)
    else Missing Permission or Ownership Mismatch
        API-->>UI: 403 Forbidden or 404 Not Found
    end
```

---

## 4. Session, Password & Cookie Security

- **Password Hashing:** Argon2id with per-user cryptographic salt and tuned memory/iteration cost parameters.
- **No Long-Lived Tokens in `localStorage`:** Browser sessions **never** store JWTs or refresh tokens in `localStorage` or `sessionStorage` (eliminates trivial token exfiltration via XSS).
- **Cookie Security Attributes:**
  - `HttpOnly: true` (inaccessible to client JavaScript)
  - `SameSite: Lax` (or `Strict` for sensitive operations flows where cross-site navigation is unnecessary)
  - `Secure: true` (enforced over HTTPS; local HTTP development explicitly gated behind `NODE_ENV=development` checks)
  - `Path: /api/v1` (scoped cleanly)
- **Session Lifecycle:** Sliding/bounded idle timeout + absolute max lifetime; session ID rotated on login and privilege escalation; all active sessions revoked on password change/reset.
- **Password Reset Lifecycle:** Generates a high-entropy random token (`crypto.randomBytes(32)`), stores only its SHA-256 hash in `password_reset_tokens` with short TTL (e.g., 15–30 minutes) and single-use invalidation, and returns identical `200`/`202` responses regardless of whether the email exists to prevent account enumeration.

---

## 5. IDOR / BOLA Prevention & Testing Strategy

Broken Object Level Authorization (BOLA / IDOR) is prevented by design:

1. **Repository-Level Tenant/Owner Scoping:** Storefront customer queries require `customerId` as a mandatory parameter (`findByIdForCustomer(orderId, customerId)`), executing `WHERE id = $1 AND customer_id = $2`. Unscoped `findById(orderId)` methods are prohibited for storefront customer handlers.
2. **Opaque Non-Sequential IDs:** Use UUIDv4/UUIDv7 or ULID identifiers rather than guessable auto-incrementing integers (`1001`, `1002`) for external resource IDs.
3. **Dedicated Security Tests (`tests/security/`):** Mandatory negative tests verify that Customer A receives `403`/`404` when attempting to read, modify, cancel, or request returns for Customer B's orders, carts, addresses, or profile, and that unprivileged Operations roles (e.g., `Support Agent`) receive `403` on catalog/price/RBAC mutation endpoints.

---

## 6. CSRF, XSS, Validation, Rate Limiting, Secrets & Audit

- **CSRF Protection:** State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) verify `Origin`/`Referer` headers against strict allowlisted frontend origins (`STOREFRONT_ORIGIN`, `OPS_CONSOLE_ORIGIN`) alongside `SameSite` cookie attributes and double-submit or custom CSRF header protection where required.
- **XSS Protection:** React automatic output escaping, zero unsafe `dangerouslySetInnerHTML` without strict HTML sanitization on CMS content blocks, and restrictive `Content-Security-Policy` (CSP), `X-Content-Type-Options: nosniff`, and `X-Frame-Options: DENY` headers.
- **Input Validation:** Strict Zod schema validation on all inputs; Prisma parameterized queries exclusively (zero string-concatenated SQL).
- **Rate Limiting:** Redis-backed sliding-window limits per IP and account identifier on authentication, password reset, coupon redemption, and checkout submission.
- **Secret & Configuration Management:** Zero secrets in Git; `.env.example` holds placeholders only; `.gitignore` blocks `.env`, `.env.*`, and private key/certificate files. Environment variables are read strictly at application composition boundaries (`apps/api`, `apps/storefront`, `apps/operations`), never inside `packages/domain`. Frontend bundles may expose only non-secret `NEXT_PUBLIC_*` values. Configuration errors and structured logs must identify failing variable names without ever printing secret values or connection strings. See [Environment & Secrets Management](../05-infrastructure/environment-and-secrets-management.md).
- **Webhook Verification:** Constant-time HMAC-SHA256 signature verification (`crypto.timingSafeEqual`) over raw request body bytes + replay timestamp check + persisted event ID deduplication.
- **Immutable Audit Logging:** Every administrative mutation, role change, inventory adjustment, price override, refund, and authentication anomaly writes an append-only row to `audit_logs` with `actorId`, `actorRole`, `action`, `resourceType`, `resourceId`, `requestId`, `ipAddress` (or masked IP), and redacted metadata.
