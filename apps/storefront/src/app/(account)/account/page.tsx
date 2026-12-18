import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('accountOverview');

export default function AccountOverviewPage() {
  return <StorefrontPlaceholderPage routeKey="accountOverview" />;
}
