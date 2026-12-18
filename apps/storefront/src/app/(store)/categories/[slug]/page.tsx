import { Stack } from '@commercex/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  CatalogueExplorer,
  CataloguePageHeader,
  CategoryCatalogueClient,
} from '../../../../components/catalogue';
import { DEMO_CATEGORIES } from '../../../../data/catalogue';
import { getCategoryBySlug } from '../../../../lib/catalogue';

export const dynamicParams = false;

export function generateStaticParams() {
  return DEMO_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export interface CategoryPageProps {
  readonly params: Promise<{ readonly slug: string }>;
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

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const defaultState = {
    q: '',
    category: category.slug,
    sort: 'featured' as const,
    page: 1,
  };

  return (
    <Stack gap="xl">
      <CataloguePageHeader
        title={category.name}
        description={category.description}
        pathname={`/categories/${category.slug}`}
        dynamicLabels={{ [`/categories/${category.slug}`]: category.name }}
        categoryBanner={category}
      />

      <Suspense
        fallback={
          <CatalogueExplorer
            basePath={`/categories/${category.slug}`}
            initialState={defaultState}
            lockedCategory={category.slug}
            pageSize={8}
          />
        }
      >
        <CategoryCatalogueClient categorySlug={category.slug} pageSize={8} />
      </Suspense>
    </Stack>
  );
}
