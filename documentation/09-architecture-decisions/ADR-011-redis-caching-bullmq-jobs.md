# ADR-011: Redis Caching and BullMQ Background Jobs

- **Status:** Proposed
- **Date:** 2026-12-18

## Context

CommerceX requires rate limiting, selective read caching for public catalog/content endpoints, and reliable asynchronous processing (email outbox delivery, inventory reservation expiry, payment timeout reconciliation, webhook processing, and search reindexing) without introducing heavy message brokers like Kafka or RabbitMQ.

## Decision

Adopt **Redis** for non-authoritative caching and rate limiting, paired with **BullMQ** (backed by Redis) for asynchronous background jobs, while preserving PostgreSQL as the sole durable source of truth via transactional outbox records and idempotent job handlers.

## Alternatives Considered

1. **PostgreSQL-Only Polling (`SKIP LOCKED`) Without Redis:** Minimizes moving parts, but lacks fast rate-limiting counters, selective catalog caching, and mature delayed/backoff job scheduling out of the box.
2. **RabbitMQ / Apache Kafka:** Enterprise messaging capabilities, but disproportionate operational and local Docker complexity for a modular monolith.

## Advantages

- Single lightweight infrastructure service (Redis) powers caching, Fastify rate limiting, and BullMQ retry/backoff queues.
- Outbox pattern + idempotent job handlers protect against duplicate side effects on BullMQ retries and recover cleanly from Redis restarts.

## Disadvantages and Trade-offs

- Redis outages degrade caching and pause queue dispatch until Redis recovers (mitigated by PostgreSQL fallbacks and persisted outbox rows).
- Strict discipline is needed so engineers never store authoritative inventory or pricing truth solely in Redis.

## Consequences

- Status remains **Proposed** until Redis outage fallback, cache invalidation, and BullMQ dead-letter recovery are verified in integration tests.

## Related Architecture Documents

- [Integration Architecture](../02-architecture/integration-architecture.md)
- [Caching and Performance](../02-architecture/caching-and-performance.md)
- [Local Development Environment](../05-infrastructure/local-development-environment.md)
