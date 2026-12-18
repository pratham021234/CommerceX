import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('inventoryReservations');

export default function InventoryReservationsPage() {
  return <OperationsPlaceholderPage routeKey="inventoryReservations" />;
}
