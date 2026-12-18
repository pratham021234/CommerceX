import { Divider, Stack } from '@commercex/ui';
import { CatalogueExplorer, CataloguePageHeader } from '../../../components/catalogue';
import { CategoryGrid } from '../../../components/homepage/CategoryGrid';
import { FeaturedCollection } from '../../../components/homepage/FeaturedCollection';
import { DEMO_PRODUCTS } from '../../../data/catalogue';
import { HOMEPAGE_CATEGORIES } from '../../../data/homepage';
import { parseCatalogueSearchParams } from '../../../lib/catalogue';
import { STOREFRONT_ROUTES, createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('shop');

export interface ShopPageProps {
  readonly searchParams: Promise<Readonly<Record<string, string | string[] | undefined>>>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedSearchParams = await searchParams;
  const initialState = parseCatalogueSearchParams(resolvedSearchParams);
  const featuredProducts = DEMO_PRODUCTS.filter((product) => product.featured);

  return (
    <Stack gap="xl">
      <CataloguePageHeader
        title={STOREFRONT_ROUTES.shop.title}
        description="Browse illustrative departments, filter sample items across material and price bands, or inspect product details."
        pathname="/shop"
      />

      <CategoryGrid categories={HOMEPAGE_CATEGORIES} />

      <Divider />

      <FeaturedCollection products={featuredProducts} />

      <Divider />

      <CatalogueExplorer basePath="/shop" initialState={initialState} pageSize={6} />
    </Stack>
  );
}
