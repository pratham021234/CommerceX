import { StorefrontPlaceholderPage } from '../../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../../navigation/routes';

export const metadata = createStorefrontMetadata('contentPage');

export interface ContentPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export default async function DynamicContentPage({ params }: ContentPageProps) {
  const { slug } = await params;
  return <StorefrontPlaceholderPage routeKey="contentPage" pathname={`/pages/${slug}`} />;
}
