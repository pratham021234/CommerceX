import { Stack } from '@commercex/ui';
import { CataloguePageHeader } from '../../../components/catalogue';
import { CartPageClient } from '../../../components/cart';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('cart');

export default function CartPage() {
  return (
    <Stack gap="xl">
      <CataloguePageHeader
        title="Shopping Cart"
        description="Review illustrative products and variants stored locally in this browser. No payment, tax, shipping calculation, or live stock reservation is active."
        pathname="/cart"
        eyebrow="Local Browser Demonstration"
      />

      <CartPageClient />
    </Stack>
  );
}
