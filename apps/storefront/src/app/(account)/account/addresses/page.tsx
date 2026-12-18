import { StorefrontPlaceholderPage } from '../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../navigation/routes';

export const metadata = createStorefrontMetadata('accountAddresses');

export default function AccountAddressesPage() {
  return <StorefrontPlaceholderPage routeKey="accountAddresses" />;
}
