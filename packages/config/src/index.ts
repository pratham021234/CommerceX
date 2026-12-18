/**
 * Placeholder entry point for @commercex/config.
 * Reserved for shared runtime config schemas and tooling presets at app boundaries.
 */
export interface ConfigBoundaryMarker {
  readonly scope: 'storefront' | 'operations' | 'api';
}

export const WORKSPACE_CONFIG_READY = true as const;
