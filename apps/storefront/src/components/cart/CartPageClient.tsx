'use client';

import { Alert, Button, Dialog, EmptyState, Inline, Stack, Surface, Text } from '@commercex/ui';
import Link from 'next/link';
import { useState } from 'react';
import catalogueStyles from '../catalogue/Catalogue.module.css';
import styles from './Cart.module.css';
import { CartItem } from './CartItem';
import { useCart } from './CartProvider';
import { CartSummary } from './CartSummary';

export function CartPageClient() {
  const {
    resolvedLines,
    lineCount,
    totalQuantity,
    subtotalMinorUnits,
    isHydrated,
    storageAvailable,
    feedback,
    stepLineQuantity,
    updateLineQuantity,
    removeLine,
    clearCart,
    dismissFeedback,
  } = useCart();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const summaryLabel = isHydrated
    ? `${String(lineCount)} ${lineCount === 1 ? 'cart line' : 'cart lines'} · ${String(totalQuantity)} ${totalQuantity === 1 ? 'illustrative item' : 'illustrative items'}`
    : '0 cart lines · 0 illustrative items';

  return (
    <Stack gap="lg">
      <div className={styles.cartHeaderMeta}>
        <Stack gap="xs">
          <Text variant="sm" aria-live="polite">
            <strong>{summaryLabel}</strong>
          </Text>
          <Text variant="muted">
            Saved locally in this browser (<code>commercex:cart:v1</code>) for demonstration
            only—unit prices reconcile against the current catalogue, with no order, payment, or
            stock reservation.
          </Text>
        </Stack>

        {isHydrated && lineCount > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConfirmClearOpen(true)}
          >
            Clear Cart
          </Button>
        ) : null}
      </div>

      {!storageAvailable ? (
        <Alert tone="warning" title="Browser Storage Unavailable">
          Browser local storage is disabled or blocked. Cart additions and edits apply only to this
          current view session.
        </Alert>
      ) : null}

      {feedback ? (
        <Alert tone={feedback.tone} title={feedback.title}>
          <Inline gap="sm" justify="between" align="center">
            <span>{feedback.message}</span>
            <Button type="button" variant="ghost" size="sm" onClick={dismissFeedback}>
              Dismiss
            </Button>
          </Inline>
        </Alert>
      ) : null}

      {lineCount === 0 ? (
        <Surface variant="outlined" padding="lg">
          <EmptyState
            title="Your Shopping Cart Is Empty"
            description="Select illustrative products and variants from the catalogue to preview local minor-unit cart totals here."
            action={
              <Link href="/shop" className={catalogueStyles.filterChip}>
                Browse Shop Catalogue
              </Link>
            }
          />
        </Surface>
      ) : (
        <div className={styles.cartLayout}>
          <ul className={styles.cartLinesList} aria-label="Shopping cart items">
            {resolvedLines.map((item) => (
              <CartItem
                key={item.line.lineId}
                item={item}
                onStepQuantity={stepLineQuantity}
                onUpdateQuantity={updateLineQuantity}
                onRemoveLine={removeLine}
              />
            ))}
          </ul>

          <CartSummary
            lineCount={lineCount}
            totalQuantity={totalQuantity}
            subtotalMinorUnits={subtotalMinorUnits}
          />
        </div>
      )}

      <Dialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        size="sm"
        title="Clear Shopping Cart?"
        description="This removes all locally saved cart lines from this browser demonstration."
        footer={
          <Inline gap="sm" justify="end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmClearOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                clearCart();
                setConfirmClearOpen(false);
              }}
            >
              Clear Cart
            </Button>
          </Inline>
        }
      >
        <Text variant="sm">
          Currently holding {String(lineCount)} {lineCount === 1 ? 'line' : 'lines'} (
          {String(totalQuantity)} {totalQuantity === 1 ? 'item' : 'items'}). You can add
          illustrative products again anytime from the catalogue or product detail pages.
        </Text>
      </Dialog>
    </Stack>
  );
}
