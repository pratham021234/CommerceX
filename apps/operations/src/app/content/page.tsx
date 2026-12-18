import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('content');

export default function ContentOverviewPage() {
  return <OperationsPlaceholderPage routeKey="content" />;
}
