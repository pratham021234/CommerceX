import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('inventory');

export default function InventoryOverviewPage() {
  return <OperationsPlaceholderPage routeKey="inventory" />;
}
