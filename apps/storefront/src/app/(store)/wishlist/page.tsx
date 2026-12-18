import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('wishlist');

export default function WishlistPage() {
  return <StorefrontPlaceholderPage routeKey="wishlist" />;
}
