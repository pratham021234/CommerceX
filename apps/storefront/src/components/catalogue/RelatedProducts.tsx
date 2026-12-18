import { EmptyState, Heading, Stack, Surface, Text } from '@commercex/ui';
import type { DemoProduct } from '../../data/catalogue';
import { ProductGrid } from './ProductGrid';

export interface RelatedProductsProps {
  readonly products: ReadonlyArray<DemoProduct>;
}

export function RelatedProducts({ products }: RelatedProductsProps) {
  return (
    <section aria-labelledby="related-products-heading">
      <Stack gap="lg">
        <Stack gap="xs">
          <Heading level={2} size="h2" id="related-products-heading">
            Related Illustrative Pieces
          </Heading>
          <Text variant="muted">
            Additional sample entries across complementary silhouettes and materials.
          </Text>
        </Stack>

        {products.length === 0 ? (
          <Surface variant="outlined" padding="md">
            <EmptyState
              title="No Related Products Available"
              description="No complementary demo entries are currently associated with this item."
            />
          </Surface>
        ) : (
          <ProductGrid products={products} columns={4} />
        )}
      </Stack>
    </section>
  );
}
