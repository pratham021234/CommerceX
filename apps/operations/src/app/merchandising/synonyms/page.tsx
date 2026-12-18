import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('merchandisingSynonyms');

export default function MerchandisingSynonymsPage() {
  return <OperationsPlaceholderPage routeKey="merchandisingSynonyms" />;
}
