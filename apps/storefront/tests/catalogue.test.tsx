import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  CatalogueExplorer,
  ProductCard,
  ProductGallery,
  ProductGrid,
  ProductInformation,
  RelatedProducts,
} from '../src/components/catalogue';
import { DEMO_CATEGORIES, DEMO_PRODUCTS, type DemoProduct } from '../src/data/catalogue';
import {
  filterCatalogueProducts,
  formatMinorUnitsUsd,
  formatSamplePrice,
  getCategoryBySlug,
  getProductBySlug,
  getRelatedProducts,
  matchesPriceBand,
  normalizeSearchQuery,
  paginateCatalogueProducts,
  parseCatalogueSearchParams,
  selectGalleryImageIndex,
  selectVariantColor,
  selectVariantSize,
  serializeCatalogueSearchParams,
  sortCatalogueProducts,
  type CatalogueQueryState,
} from '../src/lib/catalogue';

void describe('@commercex/storefront catalogue & discovery', () => {
  void it('maintains valid, unique catalogue data with integer minor-unit sample pricing and valid image paths', () => {
    const publicRoot = path.resolve(process.cwd(), 'public');
    const categorySlugs = new Set(DEMO_CATEGORIES.map((category) => category.slug));
    const productIds = new Set(DEMO_PRODUCTS.map((product) => product.id));
    const productSlugs = new Set(DEMO_PRODUCTS.map((product) => product.slug));

    assert.equal(new Set(DEMO_CATEGORIES.map((c) => c.id)).size, DEMO_CATEGORIES.length);
    assert.equal(categorySlugs.size, DEMO_CATEGORIES.length);
    assert.equal(productIds.size, DEMO_PRODUCTS.length);
    assert.equal(productSlugs.size, DEMO_PRODUCTS.length);
    assert.equal(DEMO_PRODUCTS.length, 12);

    for (const product of DEMO_PRODUCTS) {
      assert.equal(product.isIllustrativeDemo, true);
      assert.ok(Number.isInteger(product.samplePriceMinorUnits));
      assert.ok(product.samplePriceMinorUnits > 0);
      assert.ok(categorySlugs.has(product.categorySlug));
      assert.ok(product.images.length > 0);

      for (const image of product.images) {
        const diskPath = path.join(publicRoot, image.src.replace(/^\//, ''));
        assert.ok(fs.existsSync(diskPath), `Missing product image ${diskPath}`);
      }

      for (const relatedId of product.relatedProductIds) {
        assert.notEqual(relatedId, product.id);
        assert.ok(
          productIds.has(relatedId),
          `Invalid related product ID "${relatedId}" on "${product.id}"`,
        );
      }
    }
  });

  void it('normalizes search queries and matches products across titles, categories, descriptions, and attributes', () => {
    assert.equal(normalizeSearchQuery('   merino   wool \t '), 'merino wool');

    const baseState: CatalogueQueryState = { q: '  MERINO  ', sort: 'featured', page: 1 };
    const merinoMatches = filterCatalogueProducts(DEMO_PRODUCTS, baseState);
    assert.ok(merinoMatches.some((p) => p.slug === 'merino-wool-overshirt'));
    assert.ok(merinoMatches.some((p) => p.slug === 'ribbed-merino-crewneck'));

    const materialMatches = filterCatalogueProducts(DEMO_PRODUCTS, {
      q: 'stoneware',
      sort: 'featured',
      page: 1,
    });
    assert.ok(materialMatches.length >= 2);

    const noMatches = filterCatalogueProducts(DEMO_PRODUCTS, {
      q: 'nonexistent-keyword-xyz',
      sort: 'featured',
      page: 1,
    });
    assert.equal(noMatches.length, 0);
  });

  void it('filters by category, integer minor-unit price bands, color, size, and composes multiple filters', () => {
    const newArrivals = filterCatalogueProducts(DEMO_PRODUCTS, {
      q: '',
      category: 'new-arrivals',
      sort: 'featured',
      page: 1,
    });
    assert.ok(newArrivals.length >= 4);
    assert.ok(newArrivals.every((p) => p.isNewArrival));

    assert.equal(formatMinorUnitsUsd(16500), '$165.00');
    assert.equal(formatSamplePrice(9200), 'Sample: $92.00');
    assert.equal(matchesPriceBand(7499, 'under-75'), true);
    assert.equal(matchesPriceBand(7500, 'under-75'), false);
    assert.equal(matchesPriceBand(7500, '75-to-125'), true);
    assert.equal(matchesPriceBand(12500, '75-to-125'), true);
    assert.equal(matchesPriceBand(12500, '125-and-over'), true);

    const composed = filterCatalogueProducts(DEMO_PRODUCTS, {
      q: '',
      category: 'apparel',
      priceRange: '125-and-over',
      color: 'Oatmeal',
      size: 'M',
      sort: 'featured',
      page: 1,
    });
    assert.deepEqual(
      composed.map((p) => p.slug),
      ['merino-wool-overshirt', 'relaxed-linen-chore-jacket'],
    );
  });

  void it('sorts and paginates deterministically using integer pricing', () => {
    const priceAsc = sortCatalogueProducts(DEMO_PRODUCTS, 'price-asc');
    for (let i = 1; i < priceAsc.length; i += 1) {
      assert.ok(
        (priceAsc[i]?.samplePriceMinorUnits ?? 0) >= (priceAsc[i - 1]?.samplePriceMinorUnits ?? 0),
      );
    }

    const priceDesc = sortCatalogueProducts(DEMO_PRODUCTS, 'price-desc');
    for (let i = 1; i < priceDesc.length; i += 1) {
      assert.ok(
        (priceDesc[i]?.samplePriceMinorUnits ?? 0) <=
          (priceDesc[i - 1]?.samplePriceMinorUnits ?? 0),
      );
    }

    const nameAsc = sortCatalogueProducts(DEMO_PRODUCTS, 'name-asc');
    for (let i = 1; i < nameAsc.length; i += 1) {
      assert.ok((nameAsc[i]?.name ?? '').localeCompare(nameAsc[i - 1]?.name ?? '') >= 0);
    }

    const page1 = paginateCatalogueProducts(DEMO_PRODUCTS, 1, 6);
    const page2 = paginateCatalogueProducts(DEMO_PRODUCTS, 2, 6);
    const clampedHigh = paginateCatalogueProducts(DEMO_PRODUCTS, 99, 6);
    assert.equal(page1.items.length, 6);
    assert.equal(page2.items.length, 6);
    assert.equal(clampedHigh.page, 2);
  });

  void it('parses and serializes URL search parameters cleanly and handles invalid slugs safely', () => {
    assert.equal(getCategoryBySlug('invalid-category'), undefined);
    assert.equal(getProductBySlug('invalid-product'), undefined);
    assert.ok(getCategoryBySlug('apparel'));
    assert.ok(getProductBySlug('merino-wool-overshirt'));

    const parsed = parseCatalogueSearchParams({
      q: '  canvas   tote ',
      category: 'accessories',
      price: '75-to-125',
      color: 'Natural Canvas',
      sort: 'price-asc',
      page: '2',
    });
    assert.equal(parsed.q, 'canvas tote');
    assert.equal(parsed.category, 'accessories');
    assert.equal(parsed.priceRange, '75-to-125');
    assert.equal(parsed.sort, 'price-asc');
    assert.equal(parsed.page, 2);

    const invalidFallback = parseCatalogueSearchParams({
      category: 'not-real',
      price: 'bad-band',
      sort: 'bogus',
      page: '-3',
    });
    assert.equal(invalidFallback.category, undefined);
    assert.equal(invalidFallback.priceRange, undefined);
    assert.equal(invalidFallback.sort, 'featured');
    assert.equal(invalidFallback.page, 1);

    const serialized = serializeCatalogueSearchParams(parsed);
    assert.equal(
      serialized,
      'q=canvas+tote&category=accessories&price=75-to-125&color=Natural+Canvas&sort=price-asc&page=2',
    );
    assert.equal(
      serializeCatalogueSearchParams(
        { q: '', category: 'accessories', sort: 'featured', page: 1 },
        { omitCategory: true },
      ),
      '',
    );
  });

  void it('bounds gallery image indices, resolves variants, and excludes/deduplicates related products', () => {
    assert.equal(selectGalleryImageIndex(-1, 3), 0);
    assert.equal(selectGalleryImageIndex(1, 3), 1);
    assert.equal(selectGalleryImageIndex(99, 3), 2);
    assert.equal(selectGalleryImageIndex(0, 0), 0);

    const firstProduct = DEMO_PRODUCTS[0];
    assert.ok(firstProduct);
    assert.equal(selectVariantColor(firstProduct.colors, 'olive')?.id, 'olive');
    assert.equal(
      selectVariantColor(firstProduct.colors, 'unknown')?.id,
      firstProduct.colors[0]?.id,
    );
    assert.equal(selectVariantSize(firstProduct.sizes, 'L'), 'L');
    assert.equal(selectVariantSize(firstProduct.sizes, 'XXL'), firstProduct.sizes[0]);
    assert.equal(selectVariantSize([], 'M'), undefined);

    const productWithDuplicates: DemoProduct = {
      ...firstProduct,
      relatedProductIds: [
        firstProduct.id,
        'cx-prod-02',
        'cx-prod-02',
        'does-not-exist',
        'cx-prod-03',
      ],
    };
    const related = getRelatedProducts(productWithDuplicates, DEMO_PRODUCTS);
    assert.deepEqual(
      related.map((p) => p.id),
      ['cx-prod-02', 'cx-prod-03'],
    );
  });

  void it('renders ProductCard, empty grids, CatalogueExplorer, ProductGallery, ProductInformation, and RelatedProducts cleanly', () => {
    const product = DEMO_PRODUCTS[0];
    assert.ok(product);

    const cardHtml = renderToStaticMarkup(<ProductCard product={product} />);
    assert.match(cardHtml, /href="\/products\/merino-wool-overshirt"/);
    assert.match(cardHtml, /Illustrative Item/);
    assert.match(cardHtml, /Sample: \$165\.00/);
    assert.equal(cardHtml.includes('Add to Cart'), false);
    assert.equal(cardHtml.includes('In Stock'), false);

    const emptyGridHtml = renderToStaticMarkup(<ProductGrid products={[]} />);
    assert.match(emptyGridHtml, /No Matching Illustrative Products/);

    const explorerHtml = renderToStaticMarkup(
      <CatalogueExplorer
        basePath="/search"
        initialState={{ q: 'no-results-query', sort: 'featured', page: 1 }}
        showSearchForm
      />,
    );
    assert.match(explorerHtml, /for="catalogue-search-input"/);
    assert.match(explorerHtml, /Showing <strong>0<\/strong> illustrative items/);

    const galleryHtml = renderToStaticMarkup(
      <ProductGallery productName={product.name} images={product.images} />,
    );
    assert.match(galleryHtml, /aria-pressed="true"/);
    assert.match(galleryHtml, /View image 1 of 3/);

    const infoHtml = renderToStaticMarkup(<ProductInformation product={product} />);
    assert.match(infoHtml, /<h1[^>]*>Brushed Wool Blend Overshirt<\/h1>/);
    assert.match(infoHtml, /Illustrative Variants Only/);
    assert.match(infoHtml, /Product Specifications/);

    const emptyRelatedHtml = renderToStaticMarkup(<RelatedProducts products={[]} />);
    assert.match(emptyRelatedHtml, /No Related Products Available/);
  });
});
