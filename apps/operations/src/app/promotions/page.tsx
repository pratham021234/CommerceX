import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('promotions');

export default function PromotionsOverviewPage() {
  return <OperationsPlaceholderPage routeKey="promotions" />;
}
