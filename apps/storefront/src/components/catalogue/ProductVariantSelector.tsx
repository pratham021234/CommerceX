'use client';

import { Alert, Button, Inline, Label, Stack, Text } from '@commercex/ui';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { DemoColorVariant } from '../../data/catalogue';
import { CART_MAX_QUANTITY_PER_LINE, CART_MIN_QUANTITY } from '../../lib/cart';
import {
  getDefaultAvailableColorId,
  getDefaultAvailableSize,
  isVariantOptionUnavailable,
  validateVariantSelection,
} from '../../lib/catalogue';
import cartStyles from '../cart/Cart.module.css';
import { useCart } from '../cart/CartProvider';
import styles from './Catalogue.module.css';
import { SizeGuideDialog } from './SizeGuideDialog';

export interface ProductVariantSelectorProps {
  readonly productId?: string;
  readonly productName: string;
  readonly colors: ReadonlyArray<DemoColorVariant>;
  readonly sizes: ReadonlyArray<string>;
  readonly unavailableColorIds?: ReadonlyArray<string>;
  readonly unavailableSizes?: ReadonlyArray<string>;
}

export function ProductVariantSelector({
  productId,
  productName,
  colors,
  sizes,
  unavailableColorIds,
  unavailableSizes,
}: ProductVariantSelectorProps) {
  const { addItem, storageAvailable } = useCart();
  const [selectedColorId, setSelectedColorId] = useState<string | undefined>(() =>
    getDefaultAvailableColorId(colors, unavailableColorIds),
  );
  const [selectedSize, setSelectedSize] = useState<string | undefined>(() =>
    getDefaultAvailableSize(sizes, unavailableSizes),
  );
  const [quantity, setQuantity] = useState<number>(CART_MIN_QUANTITY);
  const [isAdding, setIsAdding] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    readonly tone: 'success' | 'warning';
    readonly title: string;
    readonly message: string;
  } | null>(null);

  const submittingRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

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
    setQuantity(CART_MIN_QUANTITY);
    setActionFeedback(null);
  };

  const handleAddToCart = () => {
    if (!productId || submittingRef.current) {
      return;
    }

    if (!validation.isValid) {
      setActionFeedback({
        tone: 'warning',
        title: 'Variant Selection Required',
        message:
          validation.message ??
          'Please select valid illustrative options before adding to your cart.',
      });
      return;
    }

    submittingRef.current = true;
    setIsAdding(true);

    const result = addItem({
      productId,
      selectedColorId,
      selectedSize,
      quantity,
    });

    if (result.ok) {
      const variantDetails = [
        activeColor ? activeColor.name : undefined,
        selectedSize ? `Size ${selectedSize}` : undefined,
      ]
        .filter((part): part is string => Boolean(part))
        .join(' / ');
      const detailSuffix = variantDetails ? ` (${variantDetails})` : '';
      const updatedTotal = result.affectedLine?.quantity ?? quantity;
      const actionHeading =
        result.action === 'merged' ? 'Cart Quantity Updated' : 'Added to Local Cart';

      setActionFeedback({
        tone: 'success',
        title: actionHeading,
        message:
          result.action === 'merged'
            ? `${productName}${detailSuffix} updated to quantity ${String(updatedTotal)}.`
            : `Added ${String(quantity)} × ${productName}${detailSuffix} to your local demo cart.`,
      });
    } else {
      setActionFeedback({
        tone: 'warning',
        title: 'Could Not Add to Cart',
        message: result.message ?? 'Unable to add this product configuration.',
      });
    }

    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      submittingRef.current = false;
      setIsAdding(false);
    }, 180);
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

      <div className={cartStyles.pdpCartControls}>
        <div className={cartStyles.pdpAddRow}>
          <div
            className={cartStyles.qtyStepperGroup}
            role="group"
            aria-label={`Select quantity for ${productName}`}
          >
            <button
              type="button"
              className={cartStyles.qtyButton}
              disabled={quantity <= CART_MIN_QUANTITY}
              aria-label={`Decrease quantity for ${productName}`}
              onClick={() => setQuantity((q) => Math.max(CART_MIN_QUANTITY, q - 1))}
            >
              -
            </button>
            <input
              type="number"
              min={CART_MIN_QUANTITY}
              max={CART_MAX_QUANTITY_PER_LINE}
              step={1}
              inputMode="numeric"
              aria-label={`Quantity for ${productName}`}
              className={cartStyles.qtyInput}
              value={String(quantity)}
              onChange={(event) => {
                const parsed = Number(event.target.value);
                if (
                  Number.isSafeInteger(parsed) &&
                  parsed >= CART_MIN_QUANTITY &&
                  parsed <= CART_MAX_QUANTITY_PER_LINE
                ) {
                  setQuantity(parsed);
                }
              }}
            />
            <button
              type="button"
              className={cartStyles.qtyButton}
              disabled={quantity >= CART_MAX_QUANTITY_PER_LINE}
              aria-label={`Increase quantity for ${productName}`}
              onClick={() => setQuantity((q) => Math.min(CART_MAX_QUANTITY_PER_LINE, q + 1))}
            >
              +
            </button>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!productId || isAdding}
            aria-busy={isAdding || undefined}
            onClick={handleAddToCart}
          >
            {isAdding ? 'Adding…' : 'Add to Cart'}
          </Button>

          {colors.length > 0 || sizes.length > 0 ? (
            <Button type="button" variant="outline" size="md" onClick={handleReset}>
              Reset options
            </Button>
          ) : null}
        </div>

        {!storageAvailable ? (
          <Text variant="muted">
            Browser storage is blocked; cart items persist for this session view only.
          </Text>
        ) : null}

        {actionFeedback ? (
          <Alert tone={actionFeedback.tone} title={actionFeedback.title}>
            <Inline gap="sm" justify="between" align="center">
              <span>
                {actionFeedback.message}{' '}
                {actionFeedback.tone === 'success' ? (
                  <Link href="/cart" className={cartStyles.pdpInlineLink}>
                    View cart
                  </Link>
                ) : null}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setActionFeedback(null)}
              >
                Dismiss
              </Button>
            </Inline>
          </Alert>
        ) : null}
      </div>

      <Alert tone="info" title="Illustrative Variants Only">
        {validation.isValid
          ? `${activeColor ? `Color: ${activeColor.name}. ` : ''}${selectedSize ? `Size: ${selectedSize}. ` : ''}`
          : 'No complete configuration selected. '}
        Local demo cart only—live SKU stock checks, checkout, and payment processing are not active.
        <Text variant="muted" as="span">
          {' '}
          (No live SKU stock lookup)
        </Text>
      </Alert>
    </Stack>
  );
}
