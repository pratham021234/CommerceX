import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('shippingPolicy');

export default function ShippingPolicyPage() {
  return <StorefrontPlaceholderPage routeKey="shippingPolicy" />;
}
