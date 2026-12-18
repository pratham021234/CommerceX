# ADR-012: Independent CommerceX Implementation Versus Native SFCC

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

CommerceX is built to demonstrate architecture, backend, security, testing, and operations engineering skills relevant to Salesforce B2C Commerce (SFCC) roles, under a hard constraint: the developer has no SFCC sandbox, Business Manager access, Salesforce credentials, or proprietary cartridge runtime, and will not obtain them.

## Decision

Develop CommerceX strictly as an **independent, locally runnable TypeScript commerce platform** whose architecture, Operations Console, and domain models are _inspired by_ enterprise commerce and SFCC concepts, while explicitly documenting every conceptual mapping and architectural difference in `documentation/03-sfcc-concepts/commercex-vs-sfcc.md`.

## Alternatives Considered

1. **Attempt to Mimic SFCC Proprietary Runtime (`dw.*` Shims / ISML Parser):** Consumes effort reimplementing legacy Rhino/ISML mechanics rather than demonstrating clean modern TypeScript, REST API, SQL, and React engineering.
2. **Avoid Mentioning SFCC Entirely:** Misses an opportunity to connect domain architecture (price books, master/variant catalogs, inventory lists, back-office workflows) to SFCC developer expectations.

## Advantages

- 100% honest technical positioning with zero false claims of Salesforce deployment or runtime compatibility.
- Full local runnability, testability, and portability across standard open-source tooling.
- Clear educational bridge showing deep understanding of both modern TypeScript engineering and SFCC domain architecture.

## Disadvantages and Trade-offs

- Cannot test real SFCC Business Manager XML imports, SFRA cartridge overrides, or live SCAPI SLAS OAuth flows directly.

## Consequences

- Every major architectural and product document must preserve the positioning notice that CommerceX is an independent project and not an official Salesforce product.

## Related Architecture Documents

- [CommerceX vs. SFCC Boundary](../03-sfcc-concepts/commercex-vs-sfcc.md)
- [Product Vision](../01-product/product-vision.md)
- [System Architecture](../02-architecture/system-architecture.md)
