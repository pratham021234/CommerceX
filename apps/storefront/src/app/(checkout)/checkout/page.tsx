import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('checkout');

export default function CheckoutPage() {
  return <StorefrontPlaceholderPage routeKey="checkout" />;
}
