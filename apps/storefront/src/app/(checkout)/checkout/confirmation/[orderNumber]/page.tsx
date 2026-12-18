import { StorefrontPlaceholderPage } from '../../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../../navigation/routes';

export const metadata = createStorefrontMetadata('checkoutConfirmation');

export interface CheckoutConfirmationPageProps {
  readonly params: Promise<{ readonly orderNumber: string }>;
}

export default async function CheckoutConfirmationPage({ params }: CheckoutConfirmationPageProps) {
  const { orderNumber } = await params;
  return (
    <StorefrontPlaceholderPage
      routeKey="checkoutConfirmation"
      pathname={`/checkout/confirmation/${orderNumber}`}
    />
  );
}
