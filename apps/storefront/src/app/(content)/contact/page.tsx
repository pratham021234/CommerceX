import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('contact');

export default function ContactPage() {
  return <StorefrontPlaceholderPage routeKey="contact" />;
}
