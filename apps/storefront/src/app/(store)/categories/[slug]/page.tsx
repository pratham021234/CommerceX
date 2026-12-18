import { StorefrontPlaceholderPage } from '../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../navigation/routes';

export const metadata = createStorefrontMetadata('categoryDetail');

export interface CategoryPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  return <StorefrontPlaceholderPage routeKey="categoryDetail" pathname={`/categories/${slug}`} />;
}
