import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('overview');

export default function OperationsOverviewRoutePage() {
  return <OperationsPlaceholderPage routeKey="overview" />;
}
