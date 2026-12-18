import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('privacyPolicy');

export default function PrivacyPolicyPage() {
  return <StorefrontPlaceholderPage routeKey="privacyPolicy" />;
}
