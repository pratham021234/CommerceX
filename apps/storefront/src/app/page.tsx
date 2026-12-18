import { Divider, Stack } from '@commercex/ui';
import {
  BrandValues,
  CategoryGrid,
  EditorialFeature,
  FeaturedCollection,
  HeroSection,
  NewsletterSection,
} from '../components/homepage';
import { DEMO_PRODUCTS } from '../data/catalogue';
import {
  HOMEPAGE_BRAND_VALUES,
  HOMEPAGE_CATEGORIES,
  HOMEPAGE_EDITORIAL,
  HOMEPAGE_HERO,
  HOMEPAGE_NEWSLETTER,
} from '../data/homepage';
import { createStorefrontMetadata } from '../navigation/routes';

export const metadata = createStorefrontMetadata('home');

export default function StorefrontHomePage() {
  const featuredProducts = DEMO_PRODUCTS.filter((product) => product.featured);

  return (
    <Stack gap="xl">
      <HeroSection content={HOMEPAGE_HERO} />

      <CategoryGrid categories={HOMEPAGE_CATEGORIES} />

      <Divider />

      <FeaturedCollection products={featuredProducts} />

      <EditorialFeature content={HOMEPAGE_EDITORIAL} />

      <BrandValues values={HOMEPAGE_BRAND_VALUES} />

      <NewsletterSection content={HOMEPAGE_NEWSLETTER} />
    </Stack>
  );
}
