'use client';

import { Button, Heading } from '@commercex/ui';
import type { DemoCategorySlug, DemoProductType } from '../../data/catalogue';
import type {
  CatalogueFacetOptions,
  CataloguePriceBandId,
  CatalogueQueryState,
} from '../../lib/catalogue';
import styles from './Catalogue.module.css';
import { FilterGroup } from './FilterGroup';

export interface ProductFiltersProps {
  readonly facets: CatalogueFacetOptions;
  readonly state: CatalogueQueryState;
  readonly categoryLocked?: boolean;
  readonly hasActiveFilters: boolean;
  readonly onUpdateState: (patch: Partial<CatalogueQueryState>) => void;
  readonly onClearAll: () => void;
}

export function ProductFilters({
  facets,
  state,
  categoryLocked = false,
  hasActiveFilters,
  onUpdateState,
  onClearAll,
}: ProductFiltersProps) {
  return (
    <div className={styles.filterSidebar}>
      <div className={styles.filterSidebarHeader}>
        <Heading level={2} size="h4">
          Filters
        </Heading>
        {hasActiveFilters ? (
          <Button variant="ghost" size="sm" onClick={onClearAll}>
            Clear all
          </Button>
        ) : null}
      </div>

      {!categoryLocked ? (
        <FilterGroup
          legend="Department"
          options={facets.categories.map((cat) => ({ value: cat.slug, label: cat.name }))}
          selectedValue={state.category}
          onSelect={(value) =>
            onUpdateState({ category: value as DemoCategorySlug | undefined, page: 1 })
          }
        />
      ) : null}

      <FilterGroup
        legend="Product Type"
        options={facets.productTypes.map((type) => ({ value: type, label: type }))}
        selectedValue={state.productType}
        onSelect={(value) =>
          onUpdateState({ productType: value as DemoProductType | undefined, page: 1 })
        }
      />

      <FilterGroup
        legend="Sample Price Range"
        options={facets.priceBands.map((band) => ({ value: band.id, label: band.label }))}
        selectedValue={state.priceRange}
        onSelect={(value) =>
          onUpdateState({ priceRange: value as CataloguePriceBandId | undefined, page: 1 })
        }
      />

      <FilterGroup
        legend="Color"
        options={facets.colors.map((color) => ({ value: color, label: color }))}
        selectedValue={state.color}
        onSelect={(value) => onUpdateState({ color: value, page: 1 })}
      />

      <FilterGroup
        legend="Size"
        options={facets.sizes.map((size) => ({ value: size, label: `Size ${size}` }))}
        selectedValue={state.size}
        onSelect={(value) => onUpdateState({ size: value, page: 1 })}
      />
    </div>
  );
}
