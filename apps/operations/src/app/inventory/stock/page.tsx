import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('inventoryStock');

export default function InventoryStockPage() {
  return <OperationsPlaceholderPage routeKey="inventoryStock" />;
}
