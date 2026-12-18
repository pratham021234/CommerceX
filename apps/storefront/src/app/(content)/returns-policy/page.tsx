import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('returnsPolicy');

export default function ReturnsPolicyPage() {
  return <StorefrontPlaceholderPage routeKey="returnsPolicy" />;
}
