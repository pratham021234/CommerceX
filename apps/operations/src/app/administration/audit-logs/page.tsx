import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('administrationAuditLogs');

export default function AdministrationAuditLogsPage() {
  return <OperationsPlaceholderPage routeKey="administrationAuditLogs" />;
}
