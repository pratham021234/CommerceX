import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('catalogueProducts');

export default function CatalogueProductsPage() {
  return <OperationsPlaceholderPage routeKey="catalogueProducts" />;
}
