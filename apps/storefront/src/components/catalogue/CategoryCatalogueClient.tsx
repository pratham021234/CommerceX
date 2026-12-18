'use client';

import { useSearchParams } from 'next/navigation';
import type { DemoCategorySlug } from '../../data/catalogue';
import { parseCatalogueSearchParams } from '../../lib/catalogue';
import { CatalogueExplorer } from './CatalogueExplorer';

export interface CategoryCatalogueClientProps {
  readonly categorySlug: DemoCategorySlug;
  readonly pageSize?: number;
}

export function CategoryCatalogueClient({
  categorySlug,
  pageSize = 8,
}: CategoryCatalogueClientProps) {
  const searchParams = useSearchParams();
  const state = parseCatalogueSearchParams(searchParams, categorySlug);

  return (
    <CatalogueExplorer
      basePath={`/categories/${categorySlug}`}
      initialState={state}
      lockedCategory={categorySlug}
      pageSize={pageSize}
    />
  );
}
