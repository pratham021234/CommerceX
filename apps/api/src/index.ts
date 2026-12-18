import type { ConfigBoundaryMarker } from '@commercex/config';
import type { ApiContractVersion } from '@commercex/contracts';
import type { DomainMarkerId } from '@commercex/domain';
import type { BrandedId } from '@commercex/shared';

/**
 * Placeholder entry point for @commercex/api.
 * Fastify server, routes, Prisma adapters, and BullMQ workers will be built in later phases.
 */
export interface ApiBootstrapMarker {
  readonly scope: ConfigBoundaryMarker['scope'];
  readonly contractVersion: ApiContractVersion;
  readonly domainId?: DomainMarkerId;
  readonly correlationId?: BrandedId<'CorrelationId'>;
}

export const APP_API_READY = true as const;
