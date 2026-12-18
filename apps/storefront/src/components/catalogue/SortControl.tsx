'use client';

import { Select } from '@commercex/ui';
import { CATALOGUE_SORT_OPTIONS, type CatalogueSortOption } from '../../lib/catalogue';
import styles from './Catalogue.module.css';

export interface SortControlProps {
  readonly value: CatalogueSortOption;
  readonly onChange: (value: CatalogueSortOption) => void;
}

export function SortControl({ value, onChange }: SortControlProps) {
  return (
    <div className={styles.sortControlWrap}>
      <Select
        id="catalogue-sort-select"
        label="Sort by"
        value={value}
        options={CATALOGUE_SORT_OPTIONS.map((opt) => ({
          value: opt.value,
          label: opt.label,
        }))}
        onChange={(event) => onChange(event.target.value as CatalogueSortOption)}
      />
    </div>
  );
}
