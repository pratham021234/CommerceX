import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('catalogueCategories');

export default function CatalogueCategoriesPage() {
  return <OperationsPlaceholderPage routeKey="catalogueCategories" />;
}
