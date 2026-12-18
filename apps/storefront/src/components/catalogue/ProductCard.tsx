import { Heading, Text } from '@commercex/ui';
import Link from 'next/link';
import type { DemoProduct } from '../../data/catalogue';
import { getCategoryDisplayName } from '../../lib/catalogue';
import { WishlistToggleButton } from '../wishlist/WishlistToggleButton';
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
  const productHref = `/products/${product.slug}`;

  return (
    <article className={styles.productCard}>
      <div className={styles.productMediaWrap}>
        {product.badge ? (
          <div className={styles.productBadgeFloat}>
            <ProductBadge label={product.badge} />
          </div>
        ) : null}
        <WishlistToggleButton productId={product.id} productName={product.name} variant="icon" />
        <Link
          href={productHref}
          className={styles.productCardMediaLink}
          tabIndex={-1}
          aria-hidden="true"
        >
          <ProductImage image={leadImage} sizes={sizes} />
        </Link>
      </div>

      <Link href={productHref} className={styles.productCardBody}>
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
      </Link>
    </article>
  );
}
