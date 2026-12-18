import { resolveBreadcrumbs } from '@commercex/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ProductDetailLayout,
  ProductGallery,
  ProductInformation,
  RelatedProducts,
} from '../../../../components/catalogue';
import { DEMO_PRODUCTS } from '../../../../data/catalogue';
import { getProductBySlug, getRelatedProducts } from '../../../../lib/catalogue';
import { STOREFRONT_BREADCRUMB_RULES } from '../../../../navigation/routes';

export const dynamicParams = false;

export function generateStaticParams() {
  return DEMO_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export interface ProductDetailPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const pathname = `/products/${product.slug}`;
  const breadcrumbs = resolveBreadcrumbs(pathname, STOREFRONT_BREADCRUMB_RULES, {
    rootLabel: 'Home',
    rootHref: '/',
    dynamicLabels: { [pathname]: product.name },
  });
  const relatedProducts = getRelatedProducts(product);

  return (
    <ProductDetailLayout
      breadcrumbs={breadcrumbs}
      gallery={<ProductGallery productName={product.name} images={product.images} />}
      information={<ProductInformation product={product} />}
      relatedProducts={<RelatedProducts products={relatedProducts} />}
    />
  );
}
