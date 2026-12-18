import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('orders');

export default function OrdersPage() {
  return <OperationsPlaceholderPage routeKey="orders" />;
}
