import type { ConfigBoundaryMarker } from '@commercex/config';
import type { ApiContractVersion } from '@commercex/contracts';
import type { BrandedId } from '@commercex/shared';

/**
 * Placeholder entry point for @commercex/operations.
 * Next.js Operations Console pages and components will be implemented in later phases.
 */
export interface OperationsShellMarker {
  readonly scope: Extract<ConfigBoundaryMarker['scope'], 'operations'>;
  readonly contractVersion: ApiContractVersion;
  readonly operatorTag?: BrandedId<'OperatorSession'>;
}

export const APP_OPERATIONS_READY = true as const;
