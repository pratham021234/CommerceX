# ADR-010: Order and Payment State Management

- **Status:** Proposed
- **Date:** 2026-12-18

## Context

B2C checkouts fail in subtle ways when payment gateways time out, webhooks arrive out of order, or operators cancel orders mid-fulfillment. Ad-hoc status string updates risk illegal transitions (e.g., refunding an unpaid order or cancelling a delivered shipment without a return).

## Decision

Enforce explicit **State Machines** (`OrderStateMachine`, `PaymentStateMachine`, `ReturnStateMachine`) in `packages/domain`, paired with mandatory `Idempotency-Key` enforcement on checkout submission and an explicit **`PAYMENT_PENDING_RECONCILIATION`** / **`UNKNOWN`** state for payment timeouts that is resolved asynchronously via `PaymentProviderPort.getPaymentStatus()` rather than auto-failing.

## Alternatives Considered

1. **Treat Payment Timeout as Immediate Failure:** Simpler UX, but dangerous—if the provider actually captured funds before timing out, releasing inventory and marking failed creates unfulfilled paid orders or double charges on retry.
2. **Single Combined Order+Payment Status Enum:** Blurs fulfillment state with payment capture/refund states and complicates partial refunds or split states.

## Advantages

- Prevents illegal state transitions deterministically in domain unit tests.
- Protects inventory and customer trust during uncertain payment outcomes.
- Separates order fulfillment lifecycle (`CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`) from payment lifecycle (`PENDING`, `UNKNOWN`, `CAPTURED`, `FAILED`, `PARTIALLY_REFUNDED`, `REFUNDED`).

## Disadvantages and Trade-offs

- Requires a BullMQ payment reconciliation worker and clear UI messaging (`202 Accepted — Verifying Payment`) when timeouts occur.

## Consequences

- Status remains **Proposed** until checkout, timeout simulation, and reconciliation worker integration tests are implemented and verified.

## Related Architecture Documents

- [Domain Architecture](../02-architecture/domain-architecture.md)
- [Integration Architecture](../02-architecture/integration-architecture.md)
- [Commerce Invariants](../02-architecture/commerce-invariants.md)
