import { StorefrontPlaceholderPage } from '../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../navigation/routes';

export const metadata = createStorefrontMetadata('accountReturns');

export default function AccountReturnsPage() {
  return <StorefrontPlaceholderPage routeKey="accountReturns" />;
}
