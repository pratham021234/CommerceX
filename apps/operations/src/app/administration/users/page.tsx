import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('administrationUsers');

export default function AdministrationUsersPage() {
  return <OperationsPlaceholderPage routeKey="administrationUsers" />;
}
