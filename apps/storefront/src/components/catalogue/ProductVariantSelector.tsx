'use client';

import { Alert, Button, Inline, Label, Stack, Text } from '@commercex/ui';
import { useState } from 'react';
import type { DemoColorVariant } from '../../data/catalogue';
import {
  getDefaultAvailableColorId,
  getDefaultAvailableSize,
  isVariantOptionUnavailable,
  validateVariantSelection,
} from '../../lib/catalogue';
import styles from './Catalogue.module.css';
import { SizeGuideDialog } from './SizeGuideDialog';

export interface ProductVariantSelectorProps {
  readonly productName: string;
  readonly colors: ReadonlyArray<DemoColorVariant>;
  readonly sizes: ReadonlyArray<string>;
  readonly unavailableColorIds?: ReadonlyArray<string>;
  readonly unavailableSizes?: ReadonlyArray<string>;
}

export function ProductVariantSelector({
  productName,
  colors,
  sizes,
  unavailableColorIds,
  unavailableSizes,
}: ProductVariantSelectorProps) {
  const [selectedColorId, setSelectedColorId] = useState<string | undefined>(() =>
    getDefaultAvailableColorId(colors, unavailableColorIds),
  );
  const [selectedSize, setSelectedSize] = useState<string | undefined>(() =>
    getDefaultAvailableSize(sizes, unavailableSizes),
  );

  const activeColor = colors.find((c) => c.id === selectedColorId);
  const validation = validateVariantSelection({
    colors,
    sizes,
    selectedColorId,
    selectedSize,
    unavailableColorIds,
    unavailableSizes,
  });

  const handleReset = () => {
    setSelectedColorId(undefined);
    setSelectedSize(undefined);
  };

  return (
    <Stack gap="md">
      {colors.length > 0 ? (
        <div className={styles.variantGroup} role="group" aria-labelledby="variant-color-label">
          <Label id="variant-color-label">
            Illustrative Color: {activeColor ? activeColor.name : 'Not selected'}
          </Label>
          <div className={styles.variantChips}>
            {colors.map((color) => {
              const isUnavailable = isVariantOptionUnavailable(color.id, unavailableColorIds);
              const isSelected = !isUnavailable && selectedColorId === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  disabled={isUnavailable}
                  aria-disabled={isUnavailable ? true : undefined}
                  aria-pressed={isSelected}
                  className={
                    isUnavailable
                      ? styles.variantOptionUnavailable
                      : isSelected
                        ? styles.colorOptionButtonSelected
                        : styles.colorOptionButton
                  }
                  onClick={() => {
                    if (isUnavailable) {
                      return;
                    }
                    setSelectedColorId(isSelected ? undefined : color.id);
                  }}
                >
                  <span
                    className={styles.colorSwatch}
                    style={{ backgroundColor: color.swatchHex }}
                    aria-hidden="true"
                  />
                  <span>{color.name}</span>
                  {isUnavailable ? (
                    <span className={styles.unavailableSuffix}>(Unavailable)</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {sizes.length > 0 ? (
        <div className={styles.variantGroup} role="group" aria-labelledby="variant-size-label">
          <div className={styles.variantLabelRow}>
            <Label id="variant-size-label">
              Illustrative Size: {selectedSize ?? 'Not selected'}
            </Label>
            <SizeGuideDialog productName={productName} sizes={sizes} />
          </div>
          <div className={styles.variantChips}>
            {sizes.map((size) => {
              const isUnavailable = isVariantOptionUnavailable(size, unavailableSizes);
              const isSelected = !isUnavailable && selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={isUnavailable}
                  aria-disabled={isUnavailable ? true : undefined}
                  aria-pressed={isSelected}
                  className={
                    isUnavailable
                      ? styles.variantOptionUnavailable
                      : isSelected
                        ? styles.sizeOptionButtonSelected
                        : styles.sizeOptionButton
                  }
                  onClick={() => {
                    if (isUnavailable) {
                      return;
                    }
                    setSelectedSize(isSelected ? undefined : size);
                  }}
                >
                  <span>{size}</span>
                  {isUnavailable ? (
                    <span className={styles.unavailableSuffix}>(Unavailable)</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!validation.isValid && validation.message ? (
        <Alert tone="warning" title="Required Option Missing">
          {validation.message}
        </Alert>
      ) : null}

      <Inline gap="sm" align="center">
        <Button type="button" variant="primary" size="md" disabled>
          Purchasing Unavailable (Demo Only)
        </Button>
        {colors.length > 0 || sizes.length > 0 ? (
          <Button type="button" variant="outline" size="md" onClick={handleReset}>
            Reset options
          </Button>
        ) : null}
      </Inline>

      <Alert tone="info" title="Illustrative Variants Only">
        {validation.isValid
          ? `${activeColor ? `Color: ${activeColor.name}. ` : ''}${selectedSize ? `Size: ${selectedSize}. ` : ''}`
          : 'No complete configuration selected. '}
        Variant controls demonstrate frontend state only—live inventory, cart addition, and checkout
        are not active.
        <Text variant="muted" as="span">
          {' '}
          (No live SKU stock lookup)
        </Text>
      </Alert>
    </Stack>
  );
}
