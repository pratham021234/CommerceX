# CommerceX API Architecture

This document defines the REST API design, versioning strategy, validation boundaries, error contracts, security controls, and representative endpoint groups exposed by `apps/api`.

> **Scope Note:** No Fastify routes or OpenAPI runtime generators are implemented yet in Phase 0.

---

## 1. REST Conventions & Versioning

- **Base Path & Versioning:** All endpoints live under `/api/v1` (e.g., `/api/v1/storefront/...` and `/api/v1/operations/...`).
- **Breaking vs. Non-Breaking Changes:**
  - _Non-breaking_ (additive optional response fields, new endpoints, optional query filters) may ship within `/api/v1`.
  - _Breaking_ (removing/renaming fields, changing semantics or error codes) requires a new major path prefix (`/api/v2`) with documented deprecation headers (`Deprecation`, `Sunset`) on `/api/v1`.
- **Resource Naming:** Plural `kebab-case` nouns (`/products`, `/price-books`, `/return-requests`). Sub-resources express ownership (`/orders/{orderId}/returns`). Action sub-endpoints are used sparingly for explicit state transitions (`/orders/{orderId}/cancel`, `/checkout/submit`).
- **HTTP Semantics:**
  - `GET`: Safe, idempotent reads (`200 OK`).
  - `POST`: Resource creation or state-transition commands (`201 Created` or `200 OK`).
  - `PATCH`: Partial updates (`200 OK`).
  - `DELETE`: Removal (`204 No Content` or `200 OK`).

---

## 2. Validation, Serialization & OpenAPI

- **Zod Trust Boundaries:** Every route defines explicit Zod schemas in `packages/contracts` for `params`, `querystring`, `headers` (e.g., `Idempotency-Key`), and `body`, plus response DTO schemas.
- **Strict Parsing:** Unknown fields in request bodies are rejected or stripped consistently by Fastify's Zod type provider; invalid types return `400 Bad Request` or `422 Unprocessable Entity` before application use cases execute.
- **OpenAPI Generation:** Fastify generates an OpenAPI 3.1 specification directly from registered route schemas and publishes interactive API docs in non-production/local developer environments, kept synchronized with Postman collections (`postman/`).

---

## 3. Standard Error Response Envelope

All `4xx` and `5xx` responses conform to one deterministic JSON envelope:

```json
{
  "error": {
    "code": "INSUFFICIENT_INVENTORY",
    "message": "Requested quantity exceeds available stock for one or more items.",
    "requestId": "req_01J9X7K2M8N4P6Q8R0S2T4V6W8",
    "details": [
      {
        "field": "items[0].quantity",
        "issue": "AvailableToSell is 1, requested 3",
        "sku": "TSHIRT-BLK-M"
      }
    ]
  }
}
```

### Error Rules

- `error.code`: Stable machine-readable uppercase snake-case identifier.
- `error.message`: Safe, human-readable summary.
- `error.requestId`: Matches the `X-Request-Id` response header and Pino structured log entry.
- `error.details`: Optional structured array of field/item diagnostics (omitted or empty when not applicable).
- **Redaction Guarantee:** Never expose stack traces, SQL queries, Prisma internals, environment variables, or simulated provider secrets in client-facing error payloads.

---

## 4. Pagination, Filtering & Sorting

- **List Endpoints:** Support cursor-based pagination for high-churn feeds (audit logs, orders) and bounded offset pagination (`page`, `pageSize` with hard cap e.g. `max 100`) for catalog/admin tables.
- **Standard Paginated Envelope:**
  ```json
  {
    "data": [],
    "meta": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 142,
      "totalPages": 8
    }
  }
  ```
- **Filtering & Sorting:** Explicit allowlisted query parameters (`category`, `minPrice`, `maxPrice`, `inStock`, `sort=price_asc|price_desc|relevance`) validated via Zod enums to prevent arbitrary column injection.

---

## 5. Cross-Cutting API Controls

| Control                       | Implementation Design                                                                                                                                                                                                                          |
| :---------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Authentication**            | Secure HTTP-only session cookies (`sf_sid` for storefront customers, `ops_sid` for operations staff, plus `guest_cart` token cookie for anonymous carts).                                                                                      |
| **Authorization & Ownership** | Route-level RBAC guards for `/api/v1/operations/**`; customer ownership enforcement (`resource.customerId === session.customerId`) on all `/api/v1/storefront/account/**` and `/orders/**` endpoints.                                          |
| **Idempotency**               | Mandatory `Idempotency-Key` header (UUID v4) on `POST /api/v1/storefront/checkout/submit` and refund/capture commands. Stored in `checkout_idempotency_keys` with request-hash verification (`409` if same key reused with different payload). |
| **Request & Correlation IDs** | Accept validated `X-Request-Id` / `X-Correlation-Id` or generate UUIDv7/ULID per request; echo `X-Request-Id` on every response.                                                                                                               |
| **Rate Limiting**             | Redis-backed Fastify rate limiter with stricter buckets on `/auth/login`, `/auth/password-reset`, `/checkout/submit`, and coupon validation endpoints.                                                                                         |
| **Webhook Verification**      | Simulated external webhook endpoints (`/api/v1/webhooks/payments`) verify HMAC-SHA256 signatures (`X-Webhook-Signature`), timestamp tolerance windows, and event ID deduplication before processing.                                           |

---

## 6. Representative Endpoint Groups (Design Reference Only)

### Storefront API (`/api/v1/storefront`)

- **Auth & Customer:** `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/password-reset/request`, `POST /auth/password-reset/confirm`, `GET /account/profile`, `PATCH /account/profile`, `GET/POST/DELETE /account/addresses`, `GET/POST/DELETE /account/wishlist`
- **Catalog & Search:** `GET /categories`, `GET /products`, `GET /products/:slug`, `GET /search`, `GET /products/:id/reviews`, `POST /products/:id/reviews`
- **Cart:** `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:lineItemId`, `DELETE /cart/items/:lineItemId`, `POST /cart/coupons`, `DELETE /cart/coupons/:code`
- **Checkout & Orders:** `GET /checkout/shipping-methods`, `POST /checkout/validate`, `POST /checkout/submit`, `GET /orders`, `GET /orders/:orderId`, `POST /orders/:orderId/returns`

### Operations API (`/api/v1/operations`)

- **Auth & RBAC:** `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET/POST/PATCH /users`, `GET/POST/PATCH /roles`
- **Catalog & Merchandising:** `GET/POST/PATCH /products`, `POST /products/:id/variants`, `GET/POST/PATCH /categories`
- **Pricing & Promotions:** `GET/POST/PATCH /price-books`, `PUT /price-books/:id/entries`, `GET/POST/PATCH /promotions`, `GET/POST /coupons`
- **Inventory:** `GET /inventory`, `POST /inventory/:variantId/adjustments`, `GET /inventory/:variantId/ledger`
- **Orders, Returns & Customers:** `GET /orders`, `GET /orders/:orderId`, `POST /orders/:orderId/status`, `GET /returns`, `POST /returns/:returnId/approve`, `POST /returns/:returnId/refund`, `GET /customers`
- **Content, Reviews & Audit:** `GET/POST/PATCH /content-blocks`, `GET/POST /reviews/:id/moderate`, `GET /audit-logs`

### System & Webhooks (`/api/v1`)

- `GET /health/live`, `GET /health/ready`
- `POST /webhooks/payments` (HMAC-verified simulated provider callback)

---

## 7. Request Lifecycle Through the API

Every HTTP request entering `apps/api` follows a deterministic Fastify pipeline before reaching domain logic:

```mermaid
flowchart LR
    Req["Incoming HTTP Request"] --> ReqId["1. Attach X-Request-Id & correlationId"]
    ReqId --> Rate["2. Redis Rate Limiter"]
    Rate --> Cors["3. CORS / CSRF Origin Check"]
    Cors --> Auth["4. HTTP-Only Cookie Session Auth"]
    Auth --> Authz["5. RBAC Guard (Ops) or Ownership Scope (Storefront)"]
    Authz --> Zod["6. Zod Params/Query/Body Validation"]
    Zod --> UseCase["7. Application Use Case & Domain Logic"]
    UseCase --> Repo["8. PostgreSQL / Port Adapter"]
    Repo --> Resp["9. Typed DTO Response or Standard Error Envelope + Pino Log"]
```
