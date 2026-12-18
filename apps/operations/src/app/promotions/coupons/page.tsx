import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('promotionsCoupons');

export default function PromotionsCouponsPage() {
  return <OperationsPlaceholderPage routeKey="promotionsCoupons" />;
}
