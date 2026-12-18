import { StorefrontPlaceholderPage } from '../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../navigation/routes';

export const metadata = createStorefrontMetadata('accountProfile');

export default function AccountProfilePage() {
  return <StorefrontPlaceholderPage routeKey="accountProfile" />;
}
