import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  type DemoCategory,
  type DemoCategorySlug,
  type DemoColorVariant,
  type DemoProduct,
  type DemoProductType,
} from '../data/catalogue';

export type CataloguePriceBandId = 'under-75' | '75-to-125' | '125-and-over';

export type CatalogueSortOption = 'featured' | 'name-asc' | 'price-asc' | 'price-desc' | 'newest';

export interface CataloguePriceBand {
  readonly id: CataloguePriceBandId;
  readonly label: string;
  readonly minMinorUnitsInclusive?: number;
  readonly maxMinorUnitsExclusive?: number;
  readonly minMinorUnitsInclusiveOnly?: number;
}

export const CATALOGUE_PRICE_BANDS: ReadonlyArray<CataloguePriceBand> = [
  { id: 'under-75', label: 'Sample under $75', maxMinorUnitsExclusive: 7500 },
  {
    id: '75-to-125',
    label: 'Sample $75 – $125',
    minMinorUnitsInclusive: 7500,
    maxMinorUnitsExclusive: 12501,
  },
  { id: '125-and-over', label: 'Sample $125+', minMinorUnitsInclusive: 12500 },
];

export const CATALOGUE_SORT_OPTIONS: ReadonlyArray<{
  readonly value: CatalogueSortOption;
  readonly label: string;
}> = [
  { value: 'featured', label: 'Featured' },
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'price-asc', label: 'Sample Price (Low to High)' },
  { value: 'price-desc', label: 'Sample Price (High to Low)' },
  { value: 'newest', label: 'Newest Arrivals' },
];

export interface CatalogueQueryState {
  readonly q: string;
  readonly category?: DemoCategorySlug;
  readonly priceRange?: CataloguePriceBandId;
  readonly color?: string;
  readonly size?: string;
  readonly productType?: DemoProductType;
  readonly sort: CatalogueSortOption;
  readonly page: number;
}

export interface PaginatedCatalogueResult {
  readonly items: ReadonlyArray<DemoProduct>;
  readonly totalItems: number;
  readonly page: number;
  readonly totalPages: number;
  readonly pageSize: number;
}

export interface ActiveFilterChip {
  readonly key: keyof Pick<
    CatalogueQueryState,
    'q' | 'category' | 'priceRange' | 'color' | 'size' | 'productType'
  >;
  readonly label: string;
}

/**
 * Formats an integer USD minor-unit amount without floating-point arithmetic.
 */
export function formatMinorUnitsUsd(minorUnits: number): string {
  const safeMinor = Math.trunc(minorUnits);
  const sign = safeMinor < 0 ? '-' : '';
  const absolute = Math.abs(safeMinor);
  const dollars = Math.trunc(absolute / 100);
  const cents = String(absolute % 100).padStart(2, '0');
  return `${sign}$${String(dollars)}.${cents}`;
}

export function formatSamplePrice(minorUnits: number): string {
  return `Sample: ${formatMinorUnitsUsd(minorUnits)}`;
}

export function getCategoryBySlug(slug: string): DemoCategory | undefined {
  return DEMO_CATEGORIES.find((category) => category.slug === slug);
}

export function getProductBySlug(slug: string): DemoProduct | undefined {
  return DEMO_PRODUCTS.find((product) => product.slug === slug);
}

export function getCategoryDisplayName(slug: DemoCategorySlug): string {
  return getCategoryBySlug(slug)?.name ?? slug;
}

/**
 * Trims leading/trailing whitespace and collapses internal runs for predictable search.
 */
export function normalizeSearchQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export function matchesProductCategory(
  product: DemoProduct,
  categorySlug: DemoCategorySlug,
): boolean {
  if (categorySlug === 'new-arrivals') {
    return product.isNewArrival;
  }
  return product.categorySlug === categorySlug;
}

export function matchesPriceBand(minorUnits: number, bandId: CataloguePriceBandId): boolean {
  switch (bandId) {
    case 'under-75':
      return minorUnits < 7500;
    case '75-to-125':
      return minorUnits >= 7500 && minorUnits <= 12500;
    case '125-and-over':
      return minorUnits >= 12500;
  }
}

export function matchesSearchQuery(product: DemoProduct, normalizedQuery: string): boolean {
  if (!normalizedQuery) {
    return true;
  }
  const needle = normalizedQuery.toLowerCase();
  const categoryName = getCategoryDisplayName(product.categorySlug);
  const searchableParts = [
    product.name,
    product.shortDescription,
    product.description,
    product.productType,
    categoryName,
    ...product.attributes.flatMap((attr) => [attr.label, attr.value]),
    ...product.colors.map((color) => color.name),
  ];

  return searchableParts.some((part) => part.toLowerCase().includes(needle));
}

export function filterCatalogueProducts(
  products: ReadonlyArray<DemoProduct>,
  state: CatalogueQueryState,
): ReadonlyArray<DemoProduct> {
  const normalizedQ = normalizeSearchQuery(state.q);

  return products.filter((product) => {
    if (state.category && !matchesProductCategory(product, state.category)) {
      return false;
    }
    if (state.priceRange && !matchesPriceBand(product.samplePriceMinorUnits, state.priceRange)) {
      return false;
    }
    if (
      state.color &&
      !product.colors.some((c) => c.name.toLowerCase() === state.color?.toLowerCase())
    ) {
      return false;
    }
    if (state.size && !product.sizes.includes(state.size)) {
      return false;
    }
    if (state.productType && product.productType !== state.productType) {
      return false;
    }
    if (normalizedQ && !matchesSearchQuery(product, normalizedQ)) {
      return false;
    }
    return true;
  });
}

export function sortCatalogueProducts(
  products: ReadonlyArray<DemoProduct>,
  sort: CatalogueSortOption,
): ReadonlyArray<DemoProduct> {
  const copy = [...products];

  switch (sort) {
    case 'name-asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'price-asc':
      return copy.sort(
        (a, b) => a.samplePriceMinorUnits - b.samplePriceMinorUnits || a.name.localeCompare(b.name),
      );
    case 'price-desc':
      return copy.sort(
        (a, b) => b.samplePriceMinorUnits - a.samplePriceMinorUnits || a.name.localeCompare(b.name),
      );
    case 'newest':
      return copy.sort((a, b) => b.releaseOrder - a.releaseOrder || a.name.localeCompare(b.name));
    case 'featured':
    default:
      return copy.sort((a, b) => {
        if (a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        return b.releaseOrder - a.releaseOrder || a.name.localeCompare(b.name);
      });
  }
}

export function paginateCatalogueProducts(
  products: ReadonlyArray<DemoProduct>,
  requestedPage: number,
  pageSize = 8,
): PaginatedCatalogueResult {
  const totalItems = products.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, Math.trunc(requestedPage) || 1), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: products.slice(start, start + pageSize),
    totalItems,
    page: safePage,
    totalPages,
    pageSize,
  };
}

export interface CatalogueFacetOptions {
  readonly categories: ReadonlyArray<DemoCategory>;
  readonly colors: ReadonlyArray<string>;
  readonly sizes: ReadonlyArray<string>;
  readonly productTypes: ReadonlyArray<DemoProductType>;
  readonly priceBands: ReadonlyArray<CataloguePriceBand>;
}

export function extractAvailableFacets(
  products: ReadonlyArray<DemoProduct>,
  lockedCategory?: DemoCategorySlug,
): CatalogueFacetOptions {
  const scoped = lockedCategory
    ? products.filter((p) => matchesProductCategory(p, lockedCategory))
    : products;

  const colors = Array.from(new Set(scoped.flatMap((p) => p.colors.map((c) => c.name)))).sort(
    (a, b) => a.localeCompare(b),
  );
  const sizeOrder = ['S', 'M', 'L', 'XL'];
  const sizes = Array.from(new Set(scoped.flatMap((p) => p.sizes))).sort(
    (a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b),
  );
  const productTypes = Array.from(new Set(scoped.map((p) => p.productType))).sort((a, b) =>
    a.localeCompare(b),
  );

  return {
    categories: DEMO_CATEGORIES,
    colors,
    sizes,
    productTypes,
    priceBands: CATALOGUE_PRICE_BANDS,
  };
}

type SearchParamsRecord = Readonly<Record<string, string | string[] | undefined>>;

function getSingleParam(
  input: URLSearchParams | SearchParamsRecord,
  key: string,
): string | undefined {
  if (input instanceof URLSearchParams) {
    return input.get(key) ?? undefined;
  }
  const value = input[key];
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

const VALID_CATEGORY_SLUGS: ReadonlySet<string> = new Set(DEMO_CATEGORIES.map((c) => c.slug));
const VALID_PRICE_BANDS: ReadonlySet<string> = new Set(CATALOGUE_PRICE_BANDS.map((b) => b.id));
const VALID_SORT_OPTIONS: ReadonlySet<string> = new Set(
  CATALOGUE_SORT_OPTIONS.map((opt) => opt.value),
);
const VALID_PRODUCT_TYPES: ReadonlySet<string> = new Set(DEMO_PRODUCTS.map((p) => p.productType));

export function parseCatalogueSearchParams(
  input: URLSearchParams | SearchParamsRecord,
  lockedCategory?: DemoCategorySlug,
): CatalogueQueryState {
  const rawQuery = getSingleParam(input, 'q') ?? '';
  const rawCategory = getSingleParam(input, 'category');
  const rawPrice = getSingleParam(input, 'price');
  const rawColor = getSingleParam(input, 'color');
  const rawSize = getSingleParam(input, 'size');
  const rawType = getSingleParam(input, 'type');
  const rawSort = getSingleParam(input, 'sort');
  const rawPage = getSingleParam(input, 'page');

  const category =
    lockedCategory ??
    (rawCategory && VALID_CATEGORY_SLUGS.has(rawCategory)
      ? (rawCategory as DemoCategorySlug)
      : undefined);

  const priceRange =
    rawPrice && VALID_PRICE_BANDS.has(rawPrice) ? (rawPrice as CataloguePriceBandId) : undefined;

  const productType =
    rawType && VALID_PRODUCT_TYPES.has(rawType) ? (rawType as DemoProductType) : undefined;

  const sort =
    rawSort && VALID_SORT_OPTIONS.has(rawSort)
      ? (rawSort as CatalogueSortOption)
      : ('featured' as const);

  const parsedPage = rawPage ? Number.parseInt(rawPage, 10) : 1;
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return {
    q: normalizeSearchQuery(rawQuery),
    category,
    priceRange,
    color: rawColor?.trim() || undefined,
    size: rawSize?.trim() || undefined,
    productType,
    sort,
    page,
  };
}

export function serializeCatalogueSearchParams(
  state: CatalogueQueryState,
  options: { readonly omitCategory?: boolean } = {},
): string {
  const params = new URLSearchParams();
  const normalizedQ = normalizeSearchQuery(state.q);

  if (normalizedQ) {
    params.set('q', normalizedQ);
  }
  if (!options.omitCategory && state.category) {
    params.set('category', state.category);
  }
  if (state.priceRange) {
    params.set('price', state.priceRange);
  }
  if (state.color) {
    params.set('color', state.color);
  }
  if (state.size) {
    params.set('size', state.size);
  }
  if (state.productType) {
    params.set('type', state.productType);
  }
  if (state.sort !== 'featured') {
    params.set('sort', state.sort);
  }
  if (state.page > 1) {
    params.set('page', String(state.page));
  }

  return params.toString();
}

export function getActiveFilterChips(
  state: CatalogueQueryState,
  options: { readonly categoryLocked?: boolean } = {},
): ReadonlyArray<ActiveFilterChip> {
  const chips: ActiveFilterChip[] = [];

  if (state.q) {
    chips.push({ key: 'q', label: `Search: "${state.q}"` });
  }
  if (!options.categoryLocked && state.category) {
    chips.push({ key: 'category', label: `Department: ${getCategoryDisplayName(state.category)}` });
  }
  if (state.productType) {
    chips.push({ key: 'productType', label: `Type: ${state.productType}` });
  }
  if (state.priceRange) {
    const band = CATALOGUE_PRICE_BANDS.find((b) => b.id === state.priceRange);
    chips.push({ key: 'priceRange', label: `Price: ${band?.label ?? state.priceRange}` });
  }
  if (state.color) {
    chips.push({ key: 'color', label: `Color: ${state.color}` });
  }
  if (state.size) {
    chips.push({ key: 'size', label: `Size: ${state.size}` });
  }

  return chips;
}

/**
 * Resolves valid, deduplicated related demo products while excluding the current product.
 */
export function getRelatedProducts(
  product: DemoProduct,
  allProducts: ReadonlyArray<DemoProduct> = DEMO_PRODUCTS,
): ReadonlyArray<DemoProduct> {
  const productById = new Map(allProducts.map((item) => [item.id, item]));
  const seen = new Set<string>();
  const resolved: DemoProduct[] = [];

  for (const relatedId of product.relatedProductIds) {
    if (relatedId === product.id || seen.has(relatedId)) {
      continue;
    }
    const candidate = productById.get(relatedId);
    if (candidate) {
      seen.add(relatedId);
      resolved.push(candidate);
    }
  }

  return resolved;
}

export function selectGalleryImageIndex(requestedIndex: number, totalImages: number): number {
  if (totalImages <= 0) {
    return 0;
  }
  const intIndex = Math.trunc(requestedIndex);
  return Math.min(Math.max(0, intIndex), totalImages - 1);
}

/**
 * Steps circularly through product gallery images for previous/next and arrow-key navigation.
 */
export function stepGalleryImageIndex(
  currentIndex: number,
  totalImages: number,
  delta: -1 | 1,
): number {
  if (totalImages <= 0) {
    return 0;
  }
  const bounded = selectGalleryImageIndex(currentIndex, totalImages);
  return (bounded + delta + totalImages) % totalImages;
}

export function isVariantOptionUnavailable(
  optionId: string,
  unavailableIds?: ReadonlyArray<string>,
): boolean {
  return Boolean(unavailableIds?.includes(optionId));
}

export function getDefaultAvailableColorId(
  colors: ReadonlyArray<DemoColorVariant>,
  unavailableColorIds?: ReadonlyArray<string>,
): string | undefined {
  const firstAvailable = colors.find((c) => !isVariantOptionUnavailable(c.id, unavailableColorIds));
  return firstAvailable?.id;
}

export function getDefaultAvailableSize(
  sizes: ReadonlyArray<string>,
  unavailableSizes?: ReadonlyArray<string>,
): string | undefined {
  return sizes.find((s) => !isVariantOptionUnavailable(s, unavailableSizes));
}

export function selectVariantColor(
  colors: ReadonlyArray<DemoColorVariant>,
  requestedColorId?: string,
): DemoColorVariant | undefined {
  if (colors.length === 0) {
    return undefined;
  }
  return colors.find((c) => c.id === requestedColorId) ?? colors[0];
}

export function selectVariantSize(
  sizes: ReadonlyArray<string>,
  requestedSize?: string,
): string | undefined {
  if (sizes.length === 0) {
    return undefined;
  }
  return sizes.find((s) => s === requestedSize) ?? sizes[0];
}

export interface VariantValidationInput {
  readonly colors: ReadonlyArray<DemoColorVariant>;
  readonly sizes: ReadonlyArray<string>;
  readonly selectedColorId?: string;
  readonly selectedSize?: string;
  readonly unavailableColorIds?: ReadonlyArray<string>;
  readonly unavailableSizes?: ReadonlyArray<string>;
}

export interface VariantValidationResult {
  readonly isValid: boolean;
  readonly missingOptions: ReadonlyArray<'color' | 'size'>;
  readonly unavailableOptions: ReadonlyArray<'color' | 'size'>;
  readonly message?: string;
}

/**
 * Validates required illustrative variant selections and unavailable-option rules.
 */
export function validateVariantSelection({
  colors,
  sizes,
  selectedColorId,
  selectedSize,
  unavailableColorIds,
  unavailableSizes,
}: VariantValidationInput): VariantValidationResult {
  const missingOptions: Array<'color' | 'size'> = [];
  const unavailableOptions: Array<'color' | 'size'> = [];

  if (colors.length > 0) {
    const matchedColor = colors.find((c) => c.id === selectedColorId);
    if (!matchedColor) {
      missingOptions.push('color');
    } else if (isVariantOptionUnavailable(matchedColor.id, unavailableColorIds)) {
      unavailableOptions.push('color');
    }
  }

  if (sizes.length > 0) {
    const matchedSize = sizes.find((s) => s === selectedSize);
    if (!matchedSize) {
      missingOptions.push('size');
    } else if (isVariantOptionUnavailable(matchedSize, unavailableSizes)) {
      unavailableOptions.push('size');
    }
  }

  if (missingOptions.length > 0) {
    const optionText = missingOptions.join(' and ');
    return {
      isValid: false,
      missingOptions,
      unavailableOptions,
      message: `Please choose an illustrative ${optionText} option before previewing a configuration.`,
    };
  }

  if (unavailableOptions.length > 0) {
    return {
      isValid: false,
      missingOptions,
      unavailableOptions,
      message: 'One or more selected options are explicitly marked unavailable in this demo.',
    };
  }

  return {
    isValid: true,
    missingOptions,
    unavailableOptions,
  };
}

/**
 * Immutably toggles an open section ID inside ProductDetailsAccordion.
 */
export function toggleAccordionSection(
  openIds: ReadonlyArray<string>,
  sectionId: string,
): ReadonlyArray<string> {
  return openIds.includes(sectionId)
    ? openIds.filter((id) => id !== sectionId)
    : [...openIds, sectionId];
}
