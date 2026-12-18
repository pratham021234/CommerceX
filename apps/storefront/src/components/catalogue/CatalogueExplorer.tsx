'use client';

import { Button, Input, Pagination, Stack, Text } from '@commercex/ui';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { DEMO_PRODUCTS, type DemoCategorySlug } from '../../data/catalogue';
import {
  extractAvailableFacets,
  filterCatalogueProducts,
  getActiveFilterChips,
  normalizeSearchQuery,
  paginateCatalogueProducts,
  serializeCatalogueSearchParams,
  sortCatalogueProducts,
  type ActiveFilterChip,
  type CatalogueQueryState,
} from '../../lib/catalogue';
import { ActiveFilterChips } from './ActiveFilterChips';
import styles from './Catalogue.module.css';
import { ProductFilters } from './ProductFilters';
import { ProductGrid } from './ProductGrid';
import { ProductResultsSummary } from './ProductResultsSummary';
import { SortControl } from './SortControl';

export interface CatalogueExplorerProps {
  readonly basePath: string;
  readonly initialState: CatalogueQueryState;
  readonly lockedCategory?: DemoCategorySlug;
  readonly showSearchForm?: boolean;
  readonly pageSize?: number;
}

export function CatalogueExplorer({
  basePath,
  initialState,
  lockedCategory,
  showSearchForm = false,
  pageSize = 6,
}: CatalogueExplorerProps) {
  const router = useRouter();
  const [state, setState] = useState<CatalogueQueryState>(initialState);
  const [searchDraft, setSearchDraft] = useState<string>(initialState.q);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const initialKey = serializeCatalogueSearchParams(initialState, {
    omitCategory: Boolean(lockedCategory),
  });
  const [lastInitialKey, setLastInitialKey] = useState(initialKey);

  if (initialKey !== lastInitialKey) {
    setLastInitialKey(initialKey);
    setState(initialState);
    setSearchDraft(initialState.q);
  }

  const commitState = (nextState: CatalogueQueryState) => {
    setState(nextState);
    const queryString = serializeCatalogueSearchParams(nextState, {
      omitCategory: Boolean(lockedCategory),
    });
    const nextUrl = queryString ? `${basePath}?${queryString}` : basePath;
    router.replace(nextUrl, { scroll: false });
  };

  const handleUpdateState = (patch: Partial<CatalogueQueryState>) => {
    commitState({ ...state, ...patch });
  };

  const handleClearAll = () => {
    setSearchDraft('');
    commitState({
      q: '',
      category: lockedCategory,
      priceRange: undefined,
      color: undefined,
      size: undefined,
      productType: undefined,
      sort: 'featured',
      page: 1,
    });
  };

  const handleRemoveChip = (key: ActiveFilterChip['key']) => {
    if (key === 'q') {
      setSearchDraft('');
      handleUpdateState({ q: '', page: 1 });
      return;
    }
    handleUpdateState({ [key]: undefined, page: 1 });
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = normalizeSearchQuery(searchDraft);
    setSearchDraft(normalized);
    handleUpdateState({ q: normalized, page: 1 });
  };

  const handleClearSearch = () => {
    setSearchDraft('');
    handleUpdateState({ q: '', page: 1 });
  };

  const filtered = filterCatalogueProducts(DEMO_PRODUCTS, state);
  const sorted = sortCatalogueProducts(filtered, state.sort);
  const paginated = paginateCatalogueProducts(sorted, state.page, pageSize);
  const facets = extractAvailableFacets(DEMO_PRODUCTS, lockedCategory);
  const activeChips = getActiveFilterChips(state, {
    categoryLocked: Boolean(lockedCategory),
  });

  return (
    <Stack gap="lg">
      <div className={styles.disclosureBar}>
        <Text variant="sm">
          <strong>Illustrative Demo Catalogue:</strong> All products, attributes, and sample prices
          exist solely for Storefront discovery preview. No live inventory or purchasing is active.
        </Text>
      </div>

      {showSearchForm ? (
        <section className={styles.searchPanel} aria-label="Search demo catalogue">
          <form onSubmit={handleSearchSubmit} className={styles.searchFormRow}>
            <Input
              id="catalogue-search-input"
              type="search"
              label="Search demo catalogue"
              placeholder="Search by product name, department, material, or color..."
              hint="Searches local demo products case-insensitively across titles, categories, descriptions, and attributes."
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
            />
            <Button type="submit" variant="primary" size="md">
              Search
            </Button>
            {searchDraft || state.q ? (
              <Button type="button" variant="outline" size="md" onClick={handleClearSearch}>
                Clear search
              </Button>
            ) : null}
          </form>
        </section>
      ) : null}

      <div className={styles.mobileFilterToggleRow}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-expanded={mobileFiltersOpen}
          aria-controls="catalogue-filter-sidebar"
          onClick={() => setMobileFiltersOpen((open) => !open)}
        >
          {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
        </Button>
        <Text variant="muted">{String(paginated.totalItems)} matching</Text>
      </div>

      <div className={styles.explorerLayout}>
        <aside
          id="catalogue-filter-sidebar"
          aria-label="Catalogue filters"
          className={mobileFiltersOpen ? undefined : styles.filterSidebarHiddenMobile}
        >
          <ProductFilters
            facets={facets}
            state={state}
            categoryLocked={Boolean(lockedCategory)}
            hasActiveFilters={activeChips.length > 0}
            onUpdateState={handleUpdateState}
            onClearAll={handleClearAll}
          />
        </aside>

        <div className={styles.resultsColumn}>
          <div className={styles.resultsToolbar}>
            <ProductResultsSummary totalItems={paginated.totalItems} query={state.q} />
            <SortControl
              value={state.sort}
              onChange={(sort) => handleUpdateState({ sort, page: 1 })}
            />
          </div>

          <ActiveFilterChips
            chips={activeChips}
            onRemoveChip={handleRemoveChip}
            onClearAll={handleClearAll}
          />

          <ProductGrid
            products={paginated.items}
            columns={3}
            emptyTitle={
              state.q ? `No demo items match "${state.q}"` : 'No matching illustrative products'
            }
            emptyDescription="Adjust filters or clear your search query to browse all local illustrative items."
            emptyAction={
              activeChips.length > 0 ? (
                <Button variant="outline" size="sm" onClick={handleClearAll}>
                  Reset filters
                </Button>
              ) : undefined
            }
          />

          {paginated.totalPages > 1 ? (
            <Pagination
              currentPage={paginated.page}
              totalPages={paginated.totalPages}
              onPageChange={(page) => handleUpdateState({ page })}
            />
          ) : null}
        </div>
      </div>
    </Stack>
  );
}
