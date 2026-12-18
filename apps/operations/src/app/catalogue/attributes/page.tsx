import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('catalogueAttributes');

export default function CatalogueAttributesPage() {
  return <OperationsPlaceholderPage routeKey="catalogueAttributes" />;
}
