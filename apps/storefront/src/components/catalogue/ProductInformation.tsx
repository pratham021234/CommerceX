import { Divider, Heading, Inline, Stack, Surface, Text } from '@commercex/ui';
import Link from 'next/link';
import type { DemoProduct } from '../../data/catalogue';
import { getCategoryDisplayName } from '../../lib/catalogue';
import styles from './Catalogue.module.css';
import { ProductBadge } from './ProductBadge';
import { ProductPrice } from './ProductPrice';
import { ProductVariantSelector } from './ProductVariantSelector';

export interface ProductInformationProps {
  readonly product: DemoProduct;
}

export function ProductInformation({ product }: ProductInformationProps) {
  const categoryName = getCategoryDisplayName(product.categorySlug);

  return (
    <div className={styles.pdpDetailsColumn}>
      <Stack gap="sm">
        <Inline gap="sm" align="center">
          <Link href={`/categories/${product.categorySlug}`} className={styles.productCardCategory}>
            {categoryName}
          </Link>
          <ProductBadge label={product.badge ?? 'Illustrative Item'} />
        </Inline>

        <Heading level={1} size="h1">
          {product.name}
        </Heading>

        <ProductPrice
          samplePriceMinorUnits={product.samplePriceMinorUnits}
          sampleCompareAtMinorUnits={product.sampleCompareAtMinorUnits}
        />

        <Text variant="body-lg">{product.shortDescription}</Text>
      </Stack>

      <Divider />

      <Text variant="body">{product.description}</Text>

      <ProductVariantSelector colors={product.colors} sizes={product.sizes} />

      <Surface variant="outlined" padding="md">
        <Stack gap="sm">
          <Heading level={3} size="h4">
            Product Specifications
          </Heading>
          <dl className={styles.attributeList}>
            {product.attributes.map((attribute) => (
              <div key={attribute.label} className={styles.attributeRow}>
                <dt className={styles.attributeTerm}>{attribute.label}</dt>
                <dd className={styles.attributeDetail}>{attribute.value}</dd>
              </div>
            ))}
          </dl>
        </Stack>
      </Surface>
    </div>
  );
}
