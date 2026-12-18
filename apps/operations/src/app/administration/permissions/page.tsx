import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('administrationPermissions');

export default function AdministrationPermissionsPage() {
  return <OperationsPlaceholderPage routeKey="administrationPermissions" />;
}
