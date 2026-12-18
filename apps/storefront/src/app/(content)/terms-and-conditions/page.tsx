import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('termsAndConditions');

export default function TermsAndConditionsPage() {
  return <StorefrontPlaceholderPage routeKey="termsAndConditions" />;
}
