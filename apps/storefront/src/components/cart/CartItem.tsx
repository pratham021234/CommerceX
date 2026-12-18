'use client';

import { Button, Text } from '@commercex/ui';
import Link from 'next/link';
import { useEffect, useState, type KeyboardEvent } from 'react';
import {
  CART_MAX_QUANTITY_PER_LINE,
  CART_MIN_QUANTITY,
  formatCartCurrency,
  type CartMutationResult,
  type ResolvedCartLine,
} from '../../lib/cart';
import { getCategoryDisplayName } from '../../lib/catalogue';
import { ProductImage } from '../catalogue/ProductImage';
import styles from './Cart.module.css';

export interface CartItemProps {
  readonly item: ResolvedCartLine;
  readonly onStepQuantity: (lineId: string, delta: -1 | 1) => CartMutationResult;
  readonly onUpdateQuantity: (lineId: string, nextQuantity: number) => CartMutationResult;
  readonly onRemoveLine: (lineId: string) => CartMutationResult;
}

export function CartItem({ item, onStepQuantity, onUpdateQuantity, onRemoveLine }: CartItemProps) {
  const {
    line,
    product,
    selectedColorName,
    selectedColorSwatchHex,
    selectedSize,
    lineTotalMinorUnits,
  } = item;
  const [draftQty, setDraftQty] = useState(String(line.quantity));

  useEffect(() => {
    setDraftQty(String(line.quantity));
  }, [line.quantity]);

  const leadImage = product.images[0] ?? {
    id: `${product.id}-cart-fallback`,
    src: '/images/homepage/prod-merino-overshirt.jpg',
    alt: product.name,
    caption: product.name,
  };
  const categoryName = getCategoryDisplayName(product.categorySlug);
  const productHref = `/products/${product.slug}`;

  const variantParts = [
    selectedColorName ? `color ${selectedColorName}` : undefined,
    selectedSize ? `size ${selectedSize}` : undefined,
  ].filter((part): part is string => Boolean(part));
  const itemDescriptor =
    variantParts.length > 0 ? `${product.name} (${variantParts.join(', ')})` : product.name;

  const commitDraftQuantity = () => {
    const trimmed = draftQty.trim();
    const parsed = trimmed.length === 0 ? Number.NaN : Number(trimmed);
    const outcome = onUpdateQuantity(line.lineId, parsed);
    if (!outcome.ok) {
      setDraftQty(String(line.quantity));
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitDraftQuantity();
    } else if (event.key === 'Escape') {
      setDraftQty(String(line.quantity));
    }
  };

  return (
    <li className={styles.cartLineCard}>
      <Link href={productHref} className={styles.cartLineMedia} tabIndex={-1} aria-hidden="true">
        <ProductImage image={leadImage} sizes="112px" />
      </Link>

      <div className={styles.cartLineBody}>
        <div className={styles.cartLineTop}>
          <div>
            <div className={styles.cartLineCategory}>{categoryName} · Illustrative Item</div>
            <Link href={productHref} className={styles.cartLineTitleLink}>
              {product.name}
            </Link>
            <Text variant="muted">
              Sample unit price: {formatCartCurrency(line.sampleUnitPriceMinorUnits)}
            </Text>
          </div>

          <div className={styles.cartLinePriceBlock}>
            <Text variant="muted">Sample line total</Text>
            <div className={styles.cartLineTotal}>{formatCartCurrency(lineTotalMinorUnits)}</div>
          </div>
        </div>

        {selectedColorName || selectedSize ? (
          <div className={styles.cartVariantMeta}>
            {selectedColorName ? (
              <span className={styles.cartVariantTag}>
                {selectedColorSwatchHex ? (
                  <span
                    className={styles.cartSwatch}
                    style={{ backgroundColor: selectedColorSwatchHex }}
                    aria-hidden="true"
                  />
                ) : null}
                <span>Color: {selectedColorName}</span>
              </span>
            ) : null}
            {selectedSize ? (
              <span className={styles.cartVariantTag}>Size: {selectedSize}</span>
            ) : null}
          </div>
        ) : null}

        <div className={styles.cartLineControls}>
          <div
            className={styles.qtyStepperGroup}
            role="group"
            aria-label={`Quantity controls for ${itemDescriptor}`}
          >
            <button
              type="button"
              className={styles.qtyButton}
              disabled={line.quantity <= CART_MIN_QUANTITY}
              aria-label={`Decrease quantity for ${itemDescriptor}`}
              onClick={() => onStepQuantity(line.lineId, -1)}
            >
              -
            </button>
            <input
              type="number"
              min={CART_MIN_QUANTITY}
              max={CART_MAX_QUANTITY_PER_LINE}
              step={1}
              inputMode="numeric"
              aria-label={`Quantity for ${itemDescriptor}`}
              className={styles.qtyInput}
              value={draftQty}
              onChange={(event) => {
                const next = event.target.value;
                setDraftQty(next);
                if (/^\d+$/.test(next)) {
                  const num = Number(next);
                  if (num >= CART_MIN_QUANTITY && num <= CART_MAX_QUANTITY_PER_LINE) {
                    onUpdateQuantity(line.lineId, num);
                  }
                }
              }}
              onBlur={commitDraftQuantity}
              onKeyDown={handleInputKeyDown}
            />
            <button
              type="button"
              className={styles.qtyButton}
              disabled={line.quantity >= CART_MAX_QUANTITY_PER_LINE}
              aria-label={`Increase quantity for ${itemDescriptor}`}
              onClick={() => onStepQuantity(line.lineId, 1)}
            >
              +
            </button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Remove ${itemDescriptor} from cart`}
            onClick={() => onRemoveLine(line.lineId)}
          >
            Remove item
          </Button>
        </div>
      </div>
    </li>
  );
}
