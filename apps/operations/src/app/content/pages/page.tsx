import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('contentPages');

export default function ContentPagesPage() {
  return <OperationsPlaceholderPage routeKey="contentPages" />;
}
