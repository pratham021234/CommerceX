import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('merchandisingRedirects');

export default function MerchandisingRedirectsPage() {
  return <OperationsPlaceholderPage routeKey="merchandisingRedirects" />;
}
