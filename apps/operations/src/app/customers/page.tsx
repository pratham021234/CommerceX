import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('customers');

export default function CustomersPage() {
  return <OperationsPlaceholderPage routeKey="customers" />;
}
