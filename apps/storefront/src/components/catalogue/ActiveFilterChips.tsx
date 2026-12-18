'use client';

import { Button } from '@commercex/ui';
import type { ActiveFilterChip } from '../../lib/catalogue';
import styles from './Catalogue.module.css';

export interface ActiveFilterChipsProps {
  readonly chips: ReadonlyArray<ActiveFilterChip>;
  readonly onRemoveChip: (key: ActiveFilterChip['key']) => void;
  readonly onClearAll: () => void;
}

export function ActiveFilterChips({ chips, onRemoveChip, onClearAll }: ActiveFilterChipsProps) {
  if (chips.length === 0) {
    return null;
  }

  return (
    <div className={styles.activeChipsBar} role="region" aria-label="Active filters">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          className={styles.filterChip}
          aria-label={`Remove filter ${chip.label}`}
          onClick={() => onRemoveChip(chip.key)}
        >
          <span>{chip.label}</span>
          <span aria-hidden="true">×</span>
        </button>
      ))}
      <Button variant="ghost" size="sm" onClick={onClearAll}>
        Clear all
      </Button>
    </div>
  );
}
