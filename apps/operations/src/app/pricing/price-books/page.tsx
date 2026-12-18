import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('pricingPriceBooks');

export default function PricingPriceBooksPage() {
  return <OperationsPlaceholderPage routeKey="pricingPriceBooks" />;
}
