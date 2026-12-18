import { Stack } from '@commercex/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogueExplorer, CataloguePageHeader } from '../../../../components/catalogue';
import { DEMO_CATEGORIES } from '../../../../data/catalogue';
import { getCategoryBySlug, parseCatalogueSearchParams } from '../../../../lib/catalogue';

export const dynamicParams = false;

export function generateStaticParams() {
  return DEMO_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export interface CategoryPageProps {
  readonly params: Promise<{ readonly slug: string }>;
  readonly searchParams: Promise<Readonly<Record<string, string | string[] | undefined>>>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  return {
    title: category.name,
    description: category.description,
  };
}

export default async function CategoryDetailPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const resolvedSearchParams = await searchParams;
  const initialState = parseCatalogueSearchParams(resolvedSearchParams, category.slug);

  return (
    <Stack gap="xl">
      <CataloguePageHeader
        title={category.name}
        description={category.description}
        pathname={`/categories/${category.slug}`}
        dynamicLabels={{ [`/categories/${category.slug}`]: category.name }}
        categoryBanner={category}
      />

      <CatalogueExplorer
        basePath={`/categories/${category.slug}`}
        initialState={initialState}
        lockedCategory={category.slug}
        pageSize={8}
      />
    </Stack>
  );
}
