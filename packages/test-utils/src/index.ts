import type { ApiContractVersion } from '@commercex/contracts';
import type { DomainMarkerId } from '@commercex/domain';
import type { BrandedId } from '@commercex/shared';

/**
 * Placeholder entry point for @commercex/test-utils.
 * Reserved exclusively for development and automated testing utilities.
 */
export interface TestFixtureContextMarker {
  readonly apiVersion: ApiContractVersion;
  readonly domainMarker?: DomainMarkerId;
  readonly runId: BrandedId<'TestRun'>;
}

export const WORKSPACE_TEST_UTILS_READY = true as const;
