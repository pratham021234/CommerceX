import { StorefrontPlaceholderPage } from '../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../navigation/routes';

export const metadata = createStorefrontMetadata('accountOrders');

export default function AccountOrdersPage() {
  return <StorefrontPlaceholderPage routeKey="accountOrders" />;
}
