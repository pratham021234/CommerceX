import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('search');

export default function SearchPage() {
  return <StorefrontPlaceholderPage routeKey="search" />;
}
