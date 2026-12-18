import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('inventoryMovements');

export default function InventoryMovementsPage() {
  return <OperationsPlaceholderPage routeKey="inventoryMovements" />;
}
