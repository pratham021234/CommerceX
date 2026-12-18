import { Surface, Text } from '@commercex/ui';
import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('customerDetail');

export interface CustomerDetailPageProps {
  readonly params: Promise<{ readonly customerId: string }>;
}

export default async function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const { customerId } = await params;
  return (
    <OperationsPlaceholderPage
      routeKey="customerDetail"
      pathname={`/customers/${customerId}`}
      secondaryPanel={
        <Surface variant="outlined" padding="md">
          <Text variant="muted">Secondary RBAC-gated customer summary panel placeholder.</Text>
        </Surface>
      }
    />
  );
}
