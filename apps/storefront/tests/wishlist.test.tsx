import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { StorefrontHeader } from '../src/components/StorefrontHeader';
import { ProductCard, ProductInformation } from '../src/components/catalogue';
import {
  WishlistPageClient,
  WishlistProvider,
  WishlistToggleButton,
} from '../src/components/wishlist';
import { DEMO_PRODUCTS, type DemoProduct } from '../src/data/catalogue';
import {
  WISHLIST_SCHEMA_VERSION,
  WISHLIST_STORAGE_KEY,
  addWishlistProduct,
  clearWishlistProducts,
  getValidCatalogueProductIdSet,
  isProductInWishlist,
  parsePersistedWishlist,
  readWishlistFromStorage,
  removeWishlistProduct,
  resolveWishlistProducts,
  sanitizeWishlistProductIds,
  serializePersistedWishlist,
  toggleWishlistProduct,
  writeWishlistToStorage,
  type WishlistStorageLike,
} from '../src/lib/wishlist';

function createMemoryStorage(initialEntries: Record<string, string> = {}): WishlistStorageLike {
  const store = new Map<string, string>(Object.entries(initialEntries));
  return {
    getItem(key) {
      return store.get(key) ?? null;
    },
    setItem(key, value) {
      store.set(key, value);
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

function createThrowingStorage(): WishlistStorageLike {
  return {
    getItem() {
      throw new Error('Storage access blocked');
    },
    setItem() {
      throw new Error('Storage quota or access blocked');
    },
    removeItem() {
      throw new Error('Storage access blocked');
    },
  };
}

void describe('@commercex/storefront wishlist & saved products', () => {
  void it('adds, deduplicates, preserves insertion order, toggles, removes, and clears product IDs safely', () => {
    const validIds = getValidCatalogueProductIdSet();
    const first = DEMO_PRODUCTS[0]!;
    const second = DEMO_PRODUCTS[1]!;

    let list: ReadonlyArray<string> = [];
    list = addWishlistProduct(list, first.id, validIds);
    list = addWishlistProduct(list, second.id, validIds);
    list = addWishlistProduct(list, first.id, validIds);
    list = addWishlistProduct(list, 'non-existent-product-id', validIds);

    assert.deepEqual(list, [first.id, second.id]);
    assert.equal(isProductInWishlist(list, first.id), true);
    assert.equal(isProductInWishlist(list, 'non-existent-product-id'), false);

    const toggledOff = toggleWishlistProduct(list, first.id, validIds);
    assert.equal(toggledOff.action, 'removed');
    assert.deepEqual(toggledOff.productIds, [second.id]);

    const toggledIgnored = toggleWishlistProduct(toggledOff.productIds, 'invalid-id', validIds);
    assert.equal(toggledIgnored.action, 'ignored');
    assert.deepEqual(toggledIgnored.productIds, [second.id]);

    const toggledOn = toggleWishlistProduct(toggledOff.productIds, first.id, validIds);
    assert.equal(toggledOn.action, 'added');
    assert.deepEqual(toggledOn.productIds, [second.id, first.id]);

    assert.deepEqual(removeWishlistProduct(toggledOn.productIds, second.id), [first.id]);
    assert.deepEqual(clearWishlistProducts(), []);
  });

  void it('sanitizes duplicates and invalid IDs while resolving authoritative catalogue products in order', () => {
    const validIds = getValidCatalogueProductIdSet();
    const a = DEMO_PRODUCTS[2]!;
    const b = DEMO_PRODUCTS[0]!;

    const sanitized = sanitizeWishlistProductIds([a.id, 'bogus-id', 42, b.id, a.id, ''], validIds);
    assert.deepEqual(sanitized.productIds, [a.id, b.id]);
    assert.equal(sanitized.hadInvalidEntries, true);

    const resolved = resolveWishlistProducts([a.id, 'removed-item', b.id]);
    assert.deepEqual(
      resolved.products.map((p) => p.id),
      [a.id, b.id],
    );
    assert.deepEqual(resolved.invalidProductIds, ['removed-item']);
  });

  void it('validates versioned localStorage payloads and handles malformed JSON or wrong schema versions safely', () => {
    const validIds = getValidCatalogueProductIdSet();
    const sample = DEMO_PRODUCTS[0]!;

    const validSerialized = serializePersistedWishlist([sample.id]);
    const validParsed = parsePersistedWishlist(validSerialized, validIds);
    assert.equal(validParsed.malformed, false);
    assert.equal(validParsed.hadInvalidEntries, false);
    assert.deepEqual(validParsed.productIds, [sample.id]);

    const emptyParsed = parsePersistedWishlist(null, validIds);
    assert.equal(emptyParsed.malformed, false);
    assert.deepEqual(emptyParsed.productIds, []);

    const malformedJson = parsePersistedWishlist('{not valid json', validIds);
    assert.equal(malformedJson.malformed, true);
    assert.deepEqual(malformedJson.productIds, []);

    const wrongVersion = parsePersistedWishlist(
      JSON.stringify({ version: WISHLIST_SCHEMA_VERSION + 99, productIds: [sample.id] }),
      validIds,
    );
    assert.equal(wrongVersion.malformed, true);
    assert.deepEqual(wrongVersion.productIds, []);

    const withStaleProduct = parsePersistedWishlist(
      JSON.stringify({ version: WISHLIST_SCHEMA_VERSION, productIds: [sample.id, 'stale-sku'] }),
      validIds,
    );
    assert.equal(withStaleProduct.malformed, false);
    assert.equal(withStaleProduct.hadInvalidEntries, true);
    assert.deepEqual(withStaleProduct.productIds, [sample.id]);
  });

  void it('reads and writes mock browser storage safely and degrades cleanly when storage throws', () => {
    const validIds = getValidCatalogueProductIdSet();
    const first = DEMO_PRODUCTS[0]!;
    const second = DEMO_PRODUCTS[3]!;

    const storage = createMemoryStorage();
    const writeEmpty = writeWishlistToStorage(storage, []);
    assert.equal(writeEmpty.ok, true);
    assert.equal(writeEmpty.storageAvailable, true);
    assert.equal(storage.getItem(WISHLIST_STORAGE_KEY), serializePersistedWishlist([]));

    const writeSaved = writeWishlistToStorage(storage, [first.id, second.id]);
    assert.equal(writeSaved.ok, true);
    const readSaved = readWishlistFromStorage(storage, validIds);
    assert.equal(readSaved.storageAvailable, true);
    assert.deepEqual(readSaved.productIds, [first.id, second.id]);

    const blockedStorage = createThrowingStorage();
    const readBlocked = readWishlistFromStorage(blockedStorage, validIds);
    assert.equal(readBlocked.storageAvailable, false);
    assert.deepEqual(readBlocked.productIds, []);

    const writeBlocked = writeWishlistToStorage(blockedStorage, [first.id]);
    assert.equal(writeBlocked.ok, false);
    assert.equal(writeBlocked.storageAvailable, false);

    const readUndefined = readWishlistFromStorage(undefined, validIds);
    assert.equal(readUndefined.storageAvailable, false);
    assert.deepEqual(readUndefined.productIds, []);
  });

  void it('renders accessible wishlist controls on ProductCard without nesting interactive buttons inside links', () => {
    const product = DEMO_PRODUCTS[0]!;
    const html = renderToStaticMarkup(<ProductCard product={product} />);

    assert.match(html, /<article/);
    assert.match(html, /aria-pressed="false"/);
    assert.match(html, new RegExp(`aria-label="Save ${product.name} to wishlist"`));
    assert.doesNotMatch(html, /<a [^>]*>[\s\S]*<button /);

    const unavailableProduct: DemoProduct = {
      ...product,
      id: 'unlisted-catalogue-item',
      name: 'Archived Ceramic Bowl',
    };
    const unavailableHtml = renderToStaticMarkup(
      <WishlistToggleButton
        productId={unavailableProduct.id}
        productName={unavailableProduct.name}
      />,
    );
    assert.match(unavailableHtml, /disabled=""/);
    assert.match(unavailableHtml, /cannot be saved \(unavailable in demo catalogue\)/);
  });

  void it('renders PDP wishlist action and /wishlist SSR empty state cleanly without exposing window access', () => {
    const product = DEMO_PRODUCTS[0]!;
    const pdpHtml = renderToStaticMarkup(
      <WishlistProvider>
        <ProductInformation product={product} />
      </WishlistProvider>,
    );
    assert.match(pdpHtml, /Save to Wishlist/);
    assert.match(pdpHtml, /aria-pressed="false"/);
    assert.match(pdpHtml, /View local wishlist/);
    assert.match(pdpHtml, /size or color choices are not reserved/);

    const wishlistPageHtml = renderToStaticMarkup(
      <WishlistProvider>
        <WishlistPageClient />
      </WishlistProvider>,
    );
    assert.match(wishlistPageHtml, /0 illustrative items saved/);
    assert.match(wishlistPageHtml, /commercex:wishlist:v1/);
    assert.match(wishlistPageHtml, /Your Wishlist Is Empty/);
    assert.match(wishlistPageHtml, /href="\/shop"/);

    const headerHtml = renderToStaticMarkup(
      <WishlistProvider>
        <StorefrontHeader />
      </WishlistProvider>,
    );
    assert.match(headerHtml, /href="\/wishlist"/);
    assert.doesNotMatch(headerHtml, /items? saved\)/);
  });
});
