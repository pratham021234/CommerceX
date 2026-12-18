import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('administrationRoles');

export default function AdministrationRolesPage() {
  return <OperationsPlaceholderPage routeKey="administrationRoles" />;
}
