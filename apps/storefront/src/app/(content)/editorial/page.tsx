import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('editorial');

export default function EditorialPage() {
  return <StorefrontPlaceholderPage routeKey="editorial" />;
}
