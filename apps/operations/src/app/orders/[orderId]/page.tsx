import { Surface, Text } from '@commercex/ui';
import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('orderDetail');

export interface OrderDetailPageProps {
  readonly params: Promise<{ readonly orderId: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { orderId } = await params;
  return (
    <OperationsPlaceholderPage
      routeKey="orderDetail"
      pathname={`/orders/${orderId}`}
      secondaryPanel={
        <Surface variant="outlined" padding="md">
          <Text variant="muted">
            Secondary order audit and payment reconciliation summary panel placeholder.
          </Text>
        </Surface>
      }
    />
  );
}
