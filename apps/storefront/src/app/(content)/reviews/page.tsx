import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('reviews');

export default function ReviewsPage() {
  return <StorefrontPlaceholderPage routeKey="reviews" />;
}
