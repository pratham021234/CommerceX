import type { BrandedId } from '@commercex/shared';

/**
 * Placeholder entry point for @commercex/contracts.
 * Versioned /api/v1 DTO and validation contracts will be added in later phases.
 */
export type ApiContractVersion = 'v1';

export type ContractCorrelationId = BrandedId<'CorrelationId'>;

export const WORKSPACE_CONTRACTS_READY = true as const;
