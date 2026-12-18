import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('merchandisingSearch');

export default function MerchandisingSearchPage() {
  return <OperationsPlaceholderPage routeKey="merchandisingSearch" />;
}
