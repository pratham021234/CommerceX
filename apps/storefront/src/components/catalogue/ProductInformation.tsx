import { Badge, Divider, Heading, Inline, Stack, Text } from '@commercex/ui';
import Link from 'next/link';
import type { DemoProduct } from '../../data/catalogue';
import { getCategoryDisplayName } from '../../lib/catalogue';
import { WishlistToggleButton } from '../wishlist/WishlistToggleButton';
import styles from './Catalogue.module.css';
import { ProductBadge } from './ProductBadge';
import { ProductDetailsAccordion } from './ProductDetailsAccordion';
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
          {product.skuReference ? (
            <Badge tone="neutral" size="sm">
              Ref: {product.skuReference}
            </Badge>
          ) : null}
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

      <ProductVariantSelector
        productId={product.id}
        productName={product.name}
        colors={product.colors}
        sizes={product.sizes}
        unavailableColorIds={product.unavailableColorIds}
        unavailableSizes={product.unavailableSizes}
      />

      <WishlistToggleButton
        productId={product.id}
        productName={product.name}
        variant="button"
        showFeedback
      />

      <ProductDetailsAccordion
        description={product.description}
        categoryName={categoryName}
        productType={product.productType}
        skuReference={product.skuReference}
        materialsAndCare={product.materialsAndCare}
        attributes={product.attributes}
      />
    </div>
  );
}
