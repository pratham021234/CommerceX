import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('catalogueImages');

export default function CatalogueImagesPage() {
  return <OperationsPlaceholderPage routeKey="catalogueImages" />;
}
