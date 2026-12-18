import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('faq');

export default function FaqPage() {
  return <StorefrontPlaceholderPage routeKey="faq" />;
}
