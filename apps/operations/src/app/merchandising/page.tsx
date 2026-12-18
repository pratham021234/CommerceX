import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('merchandising');

export default function MerchandisingOverviewPage() {
  return <OperationsPlaceholderPage routeKey="merchandising" />;
}
