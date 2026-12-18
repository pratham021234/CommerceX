'use client';

import { Alert, Label, Stack, Text } from '@commercex/ui';
import { useState } from 'react';
import type { DemoColorVariant } from '../../data/catalogue';
import { selectVariantColor, selectVariantSize } from '../../lib/catalogue';
import styles from './Catalogue.module.css';

export interface ProductVariantSelectorProps {
  readonly colors: ReadonlyArray<DemoColorVariant>;
  readonly sizes: ReadonlyArray<string>;
}

export function ProductVariantSelector({ colors, sizes }: ProductVariantSelectorProps) {
  const [selectedColorId, setSelectedColorId] = useState<string | undefined>(colors[0]?.id);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(sizes[0]);

  const activeColor = selectVariantColor(colors, selectedColorId);
  const activeSize = selectVariantSize(sizes, selectedSize);

  return (
    <Stack gap="md">
      {colors.length > 0 ? (
        <div className={styles.variantGroup} role="group" aria-labelledby="variant-color-label">
          <Label id="variant-color-label">
            Illustrative Color{activeColor ? `: ${activeColor.name}` : ''}
          </Label>
          <div className={styles.variantChips}>
            {colors.map((color) => {
              const isSelected = activeColor?.id === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={
                    isSelected ? styles.colorOptionButtonSelected : styles.colorOptionButton
                  }
                  onClick={() => setSelectedColorId(color.id)}
                >
                  <span
                    className={styles.colorSwatch}
                    style={{ backgroundColor: color.swatchHex }}
                    aria-hidden="true"
                  />
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {sizes.length > 0 ? (
        <div className={styles.variantGroup} role="group" aria-labelledby="variant-size-label">
          <Label id="variant-size-label">
            Illustrative Size{activeSize ? `: ${activeSize}` : ''}
          </Label>
          <div className={styles.variantChips}>
            {sizes.map((size) => {
              const isSelected = activeSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={isSelected}
                  className={isSelected ? styles.sizeOptionButtonSelected : styles.sizeOptionButton}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <Alert tone="info" title="Illustrative Variants Only">
        {activeColor ? `Selected color: ${activeColor.name}. ` : ''}
        {activeSize ? `Selected size: ${activeSize}. ` : ''}
        Variant options demonstrate frontend selection state only—inventory availability, cart, and
        purchasing are not active.
        <Text variant="muted" as="span">
          {' '}
          (No live SKU stock lookup)
        </Text>
      </Alert>
    </Stack>
  );
}
