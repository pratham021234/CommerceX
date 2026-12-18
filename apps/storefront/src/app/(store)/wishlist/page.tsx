import { Stack } from '@commercex/ui';
import { CataloguePageHeader } from '../../../components/catalogue';
import { WishlistPageClient } from '../../../components/wishlist';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('wishlist');

export default function WishlistPage() {
  return (
    <Stack gap="xl">
      <CataloguePageHeader
        title="Wishlist"
        description="Review illustrative items saved locally in your browser while exploring the CommerceX storefront."
        pathname="/wishlist"
        eyebrow="Local Browser Demonstration"
      />

      <WishlistPageClient />
    </Stack>
  );
}
