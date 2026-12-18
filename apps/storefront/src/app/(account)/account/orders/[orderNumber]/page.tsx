import { StorefrontPlaceholderPage } from '../../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../../navigation/routes';

export const metadata = createStorefrontMetadata('accountOrderDetail');

export interface AccountOrderDetailPageProps {
  readonly params: Promise<{ readonly orderNumber: string }>;
}

export default async function AccountOrderDetailPage({ params }: AccountOrderDetailPageProps) {
  const { orderNumber } = await params;
  return (
    <StorefrontPlaceholderPage
      routeKey="accountOrderDetail"
      pathname={`/account/orders/${orderNumber}`}
    />
  );
}
