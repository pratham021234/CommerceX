import { Surface, Text } from '@commercex/ui';
import { OperationsPlaceholderPage } from '../../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../../navigation/routes';

export const metadata = createOperationsMetadata('catalogueProductDetail');

export interface CatalogueProductDetailPageProps {
  readonly params: Promise<{ readonly productId: string }>;
}

export default async function CatalogueProductDetailPage({
  params,
}: CatalogueProductDetailPageProps) {
  const { productId } = await params;
  return (
    <OperationsPlaceholderPage
      routeKey="catalogueProductDetail"
      pathname={`/catalogue/products/${productId}`}
      secondaryPanel={
        <Surface variant="outlined" padding="md">
          <Text variant="muted">
            Secondary metadata panel placeholder for product validation and audit context.
          </Text>
        </Surface>
      }
    />
  );
}
