# ADR-008: Payment Adapter and Simulated Provider Strategy

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

CommerceX must demonstrate realistic payment authorization, capture, status lookup, failure handling, timeout recovery, and refund workflows locally without paid merchant accounts, live financial transactions, or PCI-DSS cardholder data storage.

## Decision

Define a `PaymentProviderPort` interface in `packages/domain` / `apps/api` application layer and implement a configurable local **`MockPaymentAdapter`** capable of simulating deterministic outcomes (`SUCCEEDED`, `DECLINED`, `TIMEOUT`, delayed webhook callbacks, and `REFUNDED`), while strictly prohibiting storage of raw PAN or CVV data.

## Alternatives Considered

1. **External Sandbox (Stripe/Braintree Test Mode):** Requires external network access, developer API keys, and internet connectivity during local tests.
2. **Boolean "Always Succeed" Stub:** Fails to exercise real-world payment declines, timeouts, idempotency, and reconciliation failure modes.

## Advantages

- Zero external credentials or internet access required to run full checkout and reconciliation suites.
- Deterministic test triggers (e.g., configured test payment tokens or adapter mode) allow thorough verification of payment uncertainty and refund flows.
- Clean port interface preserves realistic integration architecture for future live provider adapters.

## Disadvantages and Trade-offs

- Does not validate vendor-specific HTTP SDK quirks or real 3DS browser redirects.

## Security & Operational Implications

- No real card charges ever occur; raw card numbers and CVVs are never accepted or persisted in PostgreSQL or logs.
- All simulated webhook callbacks still exercise HMAC-SHA256 signature verification and replay protection.

## Related Architecture Documents

- [Integration Architecture](../02-architecture/integration-architecture.md)
- [Security Architecture](../02-architecture/security-architecture.md)
- [Commerce Invariants](../02-architecture/commerce-invariants.md)
