import { StorefrontPlaceholderPage } from '../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../navigation/routes';

export const metadata = createStorefrontMetadata('productDetail');

export interface ProductDetailPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  return <StorefrontPlaceholderPage routeKey="productDetail" pathname={`/products/${slug}`} />;
}
