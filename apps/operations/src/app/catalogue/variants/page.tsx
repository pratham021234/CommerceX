import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('catalogueVariants');

export default function CatalogueVariantsPage() {
  return <OperationsPlaceholderPage routeKey="catalogueVariants" />;
}
