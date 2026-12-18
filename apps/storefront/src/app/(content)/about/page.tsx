import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('about');

export default function AboutPage() {
  return <StorefrontPlaceholderPage routeKey="about" />;
}
