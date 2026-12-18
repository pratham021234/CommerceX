import { Button, Divider, Heading, Stack, Surface, Text } from '@commercex/ui';
import { formatCartCurrency } from '../../lib/cart';
import styles from './Cart.module.css';

export interface CartSummaryProps {
  readonly lineCount: number;
  readonly totalQuantity: number;
  readonly subtotalMinorUnits: number;
}

export function CartSummary({ lineCount, totalQuantity, subtotalMinorUnits }: CartSummaryProps) {
  return (
    <aside aria-label="Cart summary" className={styles.cartSummaryCard}>
      <Surface variant="outlined" padding="lg">
        <Stack gap="md">
          <Heading level={2} size="h3">
            Illustrative Summary
          </Heading>

          <Stack gap="xs">
            <div className={styles.cartSummaryRow}>
              <Text variant="sm">Cart lines</Text>
              <Text variant="sm">{String(lineCount)}</Text>
            </div>
            <div className={styles.cartSummaryRow}>
              <Text variant="sm">Total item quantity</Text>
              <Text variant="sm">{String(totalQuantity)}</Text>
            </div>
          </Stack>

          <Divider />

          <div className={styles.cartSummaryRow}>
            <Text variant="body">
              <strong>Sample subtotal</strong>
            </Text>
            <Text variant="body-lg">
              <strong>{formatCartCurrency(subtotalMinorUnits)}</strong>
            </Text>
          </div>

          <Text variant="muted">
            Shipping, tax, discounts, and live inventory checks are not calculated in this local
            demonstration cart.
          </Text>

          <Button type="button" variant="primary" size="md" disabled>
            Checkout Unavailable (Demo Only)
          </Button>

          <Text variant="muted">
            Checkout and payment processing are intentionally inactive in Phase 1.
          </Text>
        </Stack>
      </Surface>
    </aside>
  );
}
