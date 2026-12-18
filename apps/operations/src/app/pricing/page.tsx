import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('pricing');

export default function PricingOverviewPage() {
  return <OperationsPlaceholderPage routeKey="pricing" />;
}
