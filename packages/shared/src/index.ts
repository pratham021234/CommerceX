/**
 * Placeholder entry point for @commercex/shared.
 * Contains only minimal, framework-agnostic primitive types.
 */
export type BrandedId<TBrand extends string> = string & {
  readonly __brand: TBrand;
};

export const WORKSPACE_SHARED_READY = true as const;
