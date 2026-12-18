import type { ConfigBoundaryMarker } from '@commercex/config';
import type { ApiContractVersion } from '@commercex/contracts';
import type { BrandedId } from '@commercex/shared';

/**
 * Placeholder entry point for @commercex/storefront.
 * Next.js storefront pages and React components will be implemented in later phases.
 */
export interface StorefrontShellMarker {
  readonly scope: Extract<ConfigBoundaryMarker['scope'], 'storefront'>;
  readonly contractVersion: ApiContractVersion;
  readonly sessionTag?: BrandedId<'StorefrontSession'>;
}

export const APP_STOREFRONT_READY = true as const;
