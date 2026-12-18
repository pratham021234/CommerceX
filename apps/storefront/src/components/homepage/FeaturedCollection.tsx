import { Heading, Stack, Text } from '@commercex/ui';
import Link from 'next/link';
import type { DemoProductItem } from '../../data/homepage';
import { ProductCard } from './ProductCard';
import styles from './Homepage.module.css';

export interface FeaturedCollectionProps {
  readonly products: ReadonlyArray<DemoProductItem>;
}

export function FeaturedCollection({ products }: FeaturedCollectionProps) {
  return (
    <section aria-labelledby="featured-collection-heading">
      <Stack gap="lg">
        <div className={styles.sectionHeaderRow}>
          <div className={styles.sectionHeaderText}>
            <span className={styles.eyebrowTerracotta}>Illustrative Showcase</span>
            <Heading level={2} size="h2" id="featured-collection-heading">
              Featured collection preview
            </Heading>
            <Text variant="muted">
              Sample products and indicative prices below are illustrative demo data only—cart,
              wishlist, and checkout actions are not active yet.
            </Text>
          </div>
          <Link href="/shop" className={styles.sectionLink}>
            Browse Shop Route
          </Link>
        </div>

        <div className={styles.cardGridFour}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Stack>
    </section>
  );
}
