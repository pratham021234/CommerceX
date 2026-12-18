import { Stack } from '@commercex/ui';
import { CatalogueExplorer, CataloguePageHeader } from '../../../components/catalogue';
import { parseCatalogueSearchParams } from '../../../lib/catalogue';
import { STOREFRONT_ROUTES, createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('search');

export interface SearchPageProps {
  readonly searchParams: Promise<Readonly<Record<string, string | string[] | undefined>>>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const resolvedSearchParams = await searchParams;
  const initialState = parseCatalogueSearchParams(resolvedSearchParams);

  return (
    <Stack gap="xl">
      <CataloguePageHeader
        title={STOREFRONT_ROUTES.search.title}
        description="Client-side demo search across local illustrative product titles, departments, descriptions, and material attributes."
        pathname="/search"
      />

      <CatalogueExplorer
        basePath="/search"
        initialState={initialState}
        showSearchForm
        pageSize={6}
      />
    </Stack>
  );
}
