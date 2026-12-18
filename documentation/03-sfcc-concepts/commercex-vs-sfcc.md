# CommerceX vs. Salesforce B2C Commerce (SFCC) — Architectural & Learning Boundary

> **Honest Positioning Statement:** CommerceX is an independently developed commerce engineering project. It is **not** an official Salesforce product, has **not** been deployed on Salesforce B2C Commerce, and uses **zero** SFCC sandboxes, Business Manager instances, cartridges, OCAPI/SCAPI runtimes, or `dw.*` Script APIs. All local CommerceX modules, APIs, and administrative workflows are standalone TypeScript implementations inspired by enterprise commerce engineering concepts.

---

## 1. Purpose of This Boundary

CommerceX is designed to demonstrate engineering mastery relevant to Salesforce B2C Commerce (SFCC) developer roles—such as modular commerce domain modeling, price books, promotions, inventory reservation, checkout orchestration, API contracts, security, and back-office operations—while running 100% locally without proprietary Salesforce licenses.

To maintain strict technical honesty:

1. **Learning Reference Side:** Future documentation in `documentation/03-sfcc-concepts/` may describe how native SFCC works based on public architectural documentation.
2. **CommerceX Implementation Side:** Architecture and code documentation must always refer to CommerceX components by their actual TypeScript/Fastify/Next.js/PostgreSQL implementation names, never pretending they are SFCC cartridges or `dw.*` APIs.

---

## 2. SFCC-to-CommerceX Concept Mapping Table

| SFCC Concept                              | CommerceX Equivalent                                                              | Key Similarities                                                                                               | Key Architectural Differences                                                                                                                                                                  |
| :---------------------------------------- | :-------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cartridge**                             | Independent domain/application module (`packages/domain/*`, `apps/api/modules/*`) | Encapsulates a bounded commerce capability (e.g., catalog, pricing, payment integration).                      | CommerceX modules are standard TypeScript modules/packages compiled with `tsc`, **not** SFCC cartridges deployed to an SFCC code version.                                                      |
| **Cartridge Path**                        | Explicit module composition in `apps/api` composition root                        | Defines how modules and overrides are wired together for an application.                                       | SFCC resolves files/scripts dynamically by left-to-right cartridge path precedence; CommerceX uses explicit static TypeScript Dependency Injection and port bindings.                          |
| **SFRA Controller**                       | Fastify route & presentation controller (`presentation/routes`, `controllers`)    | Handles HTTP request routing, middleware guards, and calls business/service layers.                            | Fastify controllers are async Node.js/TypeScript handlers validated by Zod—**not** SFRA synchronous Rhino JS controllers using `server.get`/`next()`.                                          |
| **Model / ViewModel**                     | Zod response DTO (`packages/contracts`) & React view model                        | Separates internal domain/persistence structures from presentation-ready payloads.                             | CommerceX DTOs are typed JSON schemas consumed over REST `/api/v1` by Next.js, rather than server-rendered SFRA `ProductFactory`/`AccountModel` JS objects.                                    |
| **ISML (Internet Store Markup Language)** | React / Next.js components (`apps/storefront`, `apps/operations`)                 | Renders storefront templates, reusable UI slots, and localized/styled views.                                   | React/Next.js renders JSX/TSX components client/server-side over REST APIs—**not** proprietary SFCC `<isprint>`/`<isloop>` server templates.                                                   |
| **SFCC Hooks (`hooks.json`)**             | Local extension-point contracts (`Port` interfaces + Strategy registries)         | Decouples core checkout/cart calculation from custom or provider-specific steps.                               | CommerceX uses compile-time TypeScript interfaces (`PaymentProviderPort`, `TaxProviderPort`, `PromotionDiscountStrategy`) rather than SFCC's runtime `HookMgr.callHook()`.                     |
| **Business Manager**                      | Independent Operations Console (`apps/operations`)                                | Central internal UI for managing catalogs, price books, promotions, inventory, orders, and permissions.        | CommerceX's Operations Console is a custom Next.js web app talking to `/api/v1/operations/**`; it has **no** connection to Salesforce Business Manager, SiteGenesis, or SFCC replication jobs. |
| **Shopper APIs (SCAPI / OCAPI Shop)**     | CommerceX Storefront REST API (`/api/v1/storefront/**`)                           | Exposes customer-facing endpoints for products, search, cart, checkout, and orders.                            | CommerceX APIs are self-hosted Fastify REST endpoints using HTTP-only session cookies—**not** Salesforce Commerce API (SCAPI) or Open Commerce API (OCAPI) with SLAS OAuth tokens.             |
| **SCAPI Admin APIs / OCAPI Data**         | CommerceX Operations REST API (`/api/v1/operations/**`)                           | Enables programmatic management of catalog, pricing, inventory, and orders.                                    | Backed by PostgreSQL/Prisma and custom RBAC—**not** Salesforce's multi-tenant cloud admin APIs or Account Manager OAuth.                                                                       |
| **System Object APIs (`dw.*`)**           | Domain entities, services & repositories (`packages/domain`, `apps/api`)          | Models `Product`, `Catalog`, `PriceBook`, `Promotion`, `Basket`, `Order`, `ProductInventoryList`.              | Built as pure TypeScript OOP domain models and PostgreSQL repositories—**zero** `dw.catalog.*`, `dw.order.*`, `dw.system.*`, or Rhino JavaScript runtime objects exist.                        |
| **Custom Objects & Attributes**           | Explicit relational PostgreSQL tables / JSONB metadata columns                    | Supports extensible product attributes and CMS/configuration metadata.                                         | Enforced via Prisma schema migrations and Zod validation rather than SFCC Business Manager XML metadata imports.                                                                               |
| **SFCC Jobs**                             | BullMQ background workers (`apps/api` + Redis)                                    | Executes scheduled and asynchronous operational tasks (reservation cleanup, search reindexing, notifications). | Uses Redis-backed BullMQ queues and PostgreSQL outbox tables rather than SFCC's `steptypes.json` job scheduler.                                                                                |

---

## 3. Explicit Non-Equivalence Declarations

To prevent any ambiguity during code reviews, technical interviews, or documentation authoring:

1. **CommerceX modules are not SFCC cartridges.** There is no `cartridge/controllers`, `cartridge/models`, `cartridge/templates`, or `package.json` `paths` cartridge resolution.
2. **Fastify controllers are not SFRA controllers.** There is no `server.append`, `server.prepend`, `module.superModule`, or `dw.web` request/response lifecycle.
3. **React is not ISML.** There are no `<isinclude>`, `<isdecorate>`, `<iscache>`, or server-evaluated SFCC page-designer template directives.
4. **CommerceX APIs are not SCAPI or OCAPI.** Endpoint shapes, error envelopes, and authentication mechanisms follow independent REST best practices rather than Salesforce SLAS/SCAPI specifications.
5. **The Operations Console is not Business Manager.** Workflows are inspired by common B2C merchandising and order-management practices, implemented independently in Next.js and Fastify.
6. **No native `dw.*` APIs are implemented.** Neither `dw.order.OrderMgr`, `dw.catalog.ProductMgr`, `dw.system.Transaction`, nor any other SFCC runtime namespace exists or is emulated as a drop-in runtime.
7. **No genuine SFCC deployment is claimed.** CommerceX runs exclusively on Node.js, PostgreSQL, and Redis via local setup or Docker Compose.

---

## 4. Guidelines for Future `documentation/03-sfcc-concepts/` Additions

When adding deep-dive notes under `documentation/03-sfcc-concepts/` (for example, studying SFRA request pipelines, SCAPI vs. OCAPI, Price Book inheritance, or SFCC Order/Basket hooks):

- Clearly separate **"Native SFCC Architecture (Reference Study)"** from **"CommerceX Independent Equivalent"** in distinct sections.
- Cite CommerceX modules by their actual paths (`packages/domain`, `apps/api`, `apps/operations`).
- Never label local code comments, schemas, or API routes as "SFCC-compatible" unless referring strictly to conceptual domain alignment.

---

## 5. Transferring CommerceX Concepts to a Native SFCC Environment

Engineers using CommerceX to prepare for Salesforce B2C Commerce (SFCC) roles can transfer core domain and architectural skills directly without confusing the two stacks:

- **Domain Modeling Transfer:** Understanding CommerceX's separation of master vs. variant SKUs, scheduled `PriceBook` resolution, `AvailableToSell` inventory accounting, promotion stackability/exclusions, and immutable order snapshots translates directly to SFCC Catalogs, Price Books, Inventory Lists, Campaigns/Promotions, and `Basket`/`Order` lifecycles.
- **Separation of Concerns Transfer:** Clean boundaries between HTTP controllers, application use cases, domain rules, and provider ports (`PaymentProviderPort`, `ShippingProviderPort`, `TaxProviderPort`) mirror how well-architected SFRA cartridges separate controllers, models/helpers, and `hooks.json` service integrations (`dw.svc.*`).
- **Operational & Security Transfer:** Designing least-privilege RBAC, audit logging, and server-authoritative pricing/checkout in `apps/operations` and `apps/api` prepares engineers to configure Business Manager permissions, protect storefront endpoints, and avoid client-trust pitfalls when working in genuine SFCC sandboxes later.
- **Key Mental Boundary to Keep Clear:** When stepping into a real SFCC codebase, expect synchronous Rhino JS execution, cartridge-path precedence, ISML templates, XML object metadata, and `dw.*` Script APIs or SLAS/SCAPI—none of which exist in CommerceX.
