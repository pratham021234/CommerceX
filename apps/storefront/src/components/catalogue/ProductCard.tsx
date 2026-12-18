import { Heading, Text } from '@commercex/ui';
import Link from 'next/link';
import type { DemoProduct } from '../../data/catalogue';
import { getCategoryDisplayName } from '../../lib/catalogue';
import styles from './Catalogue.module.css';
import { ProductBadge } from './ProductBadge';
import { ProductImage } from './ProductImage';
import { ProductPrice } from './ProductPrice';

export interface ProductCardProps {
  readonly product: DemoProduct;
  readonly sizes?: string;
}

export function ProductCard({ product, sizes }: ProductCardProps) {
  const leadImage = product.images[0] ?? {
    id: `${product.id}-fallback`,
    src: '/images/homepage/prod-merino-overshirt.jpg',
    alt: product.name,
    caption: product.name,
  };
  const categoryName = getCategoryDisplayName(product.categorySlug);

  return (
    <Link href={`/products/${product.slug}`} className={styles.productCard}>
      <div className={styles.productMediaWrap}>
        {product.badge ? (
          <div className={styles.productBadgeFloat}>
            <ProductBadge label={product.badge} />
          </div>
        ) : null}
        <ProductImage image={leadImage} sizes={sizes} />
      </div>

      <div className={styles.productCardBody}>
        <div className={styles.productCardTop}>
          <span className={styles.productCardCategory}>{categoryName} · Illustrative Item</span>
          <Heading level={3} size="h4">
            {product.name}
          </Heading>
          <Text variant="sm">{product.shortDescription}</Text>
        </div>

        <ProductPrice
          samplePriceMinorUnits={product.samplePriceMinorUnits}
          sampleCompareAtMinorUnits={product.sampleCompareAtMinorUnits}
        />
      </div>
    </Link>
  );
}
