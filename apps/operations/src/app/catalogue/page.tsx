import { OperationsPlaceholderPage } from '../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../navigation/routes';

export const metadata = createOperationsMetadata('catalogue');

export default function CatalogueOverviewPage() {
  return <OperationsPlaceholderPage routeKey="catalogue" />;
}
