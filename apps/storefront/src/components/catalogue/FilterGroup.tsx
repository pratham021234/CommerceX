'use client';

import styles from './Catalogue.module.css';

export interface FilterGroupOption {
  readonly value: string;
  readonly label: string;
}

export interface FilterGroupProps {
  readonly legend: string;
  readonly options: ReadonlyArray<FilterGroupOption>;
  readonly selectedValue?: string;
  readonly onSelect: (value: string | undefined) => void;
}

export function FilterGroup({ legend, options, selectedValue, onSelect }: FilterGroupProps) {
  if (options.length === 0) {
    return null;
  }

  return (
    <fieldset className={styles.filterGroup}>
      <legend className={styles.filterGroupLegend}>{legend}</legend>
      <ul className={styles.filterOptionsList}>
        {options.map((option) => {
          const isSelected = selectedValue === option.value;
          return (
            <li key={option.value}>
              <button
                type="button"
                aria-pressed={isSelected}
                className={
                  isSelected ? styles.filterOptionButtonSelected : styles.filterOptionButton
                }
                onClick={() => onSelect(isSelected ? undefined : option.value)}
              >
                <span>{option.label}</span>
                {isSelected ? <span aria-hidden="true">×</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
