import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('cart');

export default function CartPage() {
  return <StorefrontPlaceholderPage routeKey="cart" />;
}
