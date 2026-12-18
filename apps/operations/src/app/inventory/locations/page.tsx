import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('inventoryLocations');

export default function InventoryLocationsPage() {
  return <OperationsPlaceholderPage routeKey="inventoryLocations" />;
}
