import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('administrationSystemLogs');

export default function AdministrationSystemLogsPage() {
  return <OperationsPlaceholderPage routeKey="administrationSystemLogs" />;
}
