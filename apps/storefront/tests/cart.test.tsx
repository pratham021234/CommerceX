import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { StorefrontHeader } from '../src/components/StorefrontHeader';
import { CartItem, CartPageClient, CartProvider, CartSummary } from '../src/components/cart';
import { ProductInformation, ProductVariantSelector } from '../src/components/catalogue';
import { WishlistProvider } from '../src/components/wishlist';
import { DEMO_PRODUCTS, type DemoProduct } from '../src/data/catalogue';
import {
  CART_MAX_QUANTITY_PER_LINE,
  CART_SCHEMA_VERSION,
  CART_STORAGE_KEY,
  addCartItem,
  buildCartLineId,
  calculateCartTotals,
  calculateLineTotalMinorUnits,
  clearCartLines,
  formatCartCurrency,
  parsePersistedCart,
  readCartFromStorage,
  removeCartLine,
  resolveCartLines,
  serializePersistedCart,
  stepCartLineQuantity,
  updateCartLineQuantity,
  writeCartToStorage,
  type CartLine,
  type CartStorageLike,
} from '../src/lib/cart';
import {
  WISHLIST_STORAGE_KEY,
  addWishlistProduct,
  serializePersistedWishlist,
} from '../src/lib/wishlist';

function createMemoryStorage(initialEntries: Record<string, string> = {}): CartStorageLike {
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

function createThrowingStorage(): CartStorageLike {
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

void describe('@commercex/storefront shopping cart & cart management', () => {
  const overshirt = DEMO_PRODUCTS.find((p) => p.id === 'cx-prod-01')!;
  const choreJacket = DEMO_PRODUCTS.find((p) => p.id === 'cx-prod-02')!;
  const carafe = DEMO_PRODUCTS.find((p) => p.id === 'cx-prod-09')!;
  const variantlessProduct: DemoProduct = {
    ...carafe,
    id: 'cx-demo-variantless',
    slug: 'demo-variantless-object',
    name: 'Plain Studio Tray',
    colors: [],
    sizes: [],
    samplePriceMinorUnits: 4500,
  };
  const customCatalogue: ReadonlyArray<DemoProduct> = [...DEMO_PRODUCTS, variantlessProduct];

  void it('creates deterministic line IDs, merges identical variants, separates different colors/sizes/products, and supports variantless items', () => {
    let lines: ReadonlyArray<CartLine> = [];

    // Add Overshirt Oatmeal / M
    const add1 = addCartItem(lines, {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'M',
      quantity: 1,
    });
    assert.equal(add1.ok, true);
    assert.equal(add1.action, 'added');
    lines = add1.lines;
    assert.equal(lines.length, 1);

    // Repeat identical product + color + size -> merges quantities
    const add2 = addCartItem(lines, {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'M',
      quantity: 2,
    });
    assert.equal(add2.ok, true);
    assert.equal(add2.action, 'merged');
    lines = add2.lines;
    assert.equal(lines.length, 1);
    assert.equal(lines[0]!.quantity, 3);

    // Same product + color + different size -> separate line
    const diffSize = addCartItem(lines, {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'L',
      quantity: 1,
    });
    assert.equal(diffSize.ok, true);
    assert.equal(diffSize.action, 'added');
    lines = diffSize.lines;
    assert.equal(lines.length, 2);

    // Same product + different color + same size -> separate line
    const diffColor = addCartItem(lines, {
      productId: overshirt.id,
      selectedColorId: 'olive',
      selectedSize: 'M',
      quantity: 1,
    });
    assert.equal(diffColor.ok, true);
    assert.equal(diffColor.action, 'added');
    lines = diffColor.lines;
    assert.equal(lines.length, 3);

    // Different product -> separate line
    const diffProduct = addCartItem(lines, {
      productId: carafe.id,
      selectedColorId: 'terracotta',
      quantity: 1,
    });
    assert.equal(diffProduct.ok, true);
    lines = diffProduct.lines;
    assert.equal(lines.length, 4);

    // Product with no color or size options -> still addable
    const addVariantless = addCartItem(
      lines,
      { productId: variantlessProduct.id, quantity: 2 },
      customCatalogue,
    );
    assert.equal(addVariantless.ok, true);
    assert.equal(addVariantless.affectedLine?.selectedColorId, undefined);
    assert.equal(addVariantless.affectedLine?.selectedSize, undefined);
    assert.equal(addVariantless.affectedLine?.lineId, buildCartLineId(variantlessProduct.id));
  });

  void it('rejects invalid products, missing variants, unknown variants, unavailable variants, invalid quantities, and max-quantity overflows', () => {
    const unknownProduct = addCartItem([], { productId: 'missing-sku', quantity: 1 });
    assert.equal(unknownProduct.ok, false);
    assert.equal(unknownProduct.reason, 'invalid-product');

    const missingSize = addCartItem([], {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
    });
    assert.equal(missingSize.ok, false);
    assert.equal(missingSize.reason, 'missing-variant');

    const unknownColor = addCartItem([], {
      productId: overshirt.id,
      selectedColorId: 'cobalt-blue',
      selectedSize: 'M',
    });
    assert.equal(unknownColor.ok, false);
    assert.equal(unknownColor.reason, 'invalid-variant');

    const unavailableColor = addCartItem([], {
      productId: overshirt.id,
      selectedColorId: 'charcoal',
      selectedSize: 'M',
    });
    assert.equal(unavailableColor.ok, false);
    assert.equal(unavailableColor.reason, 'unavailable-variant');

    const unavailableSize = addCartItem([], {
      productId: choreJacket.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'XL',
    });
    assert.equal(unavailableSize.ok, false);
    assert.equal(unavailableSize.reason, 'unavailable-variant');

    const zeroQty = addCartItem([], {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'M',
      quantity: 0,
    });
    assert.equal(zeroQty.ok, false);
    assert.equal(zeroQty.reason, 'invalid-quantity');

    const floatQty = addCartItem([], {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'M',
      quantity: 1.5,
    });
    assert.equal(floatQty.ok, false);
    assert.equal(floatQty.reason, 'invalid-quantity');

    const maxAdded = addCartItem([], {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'M',
      quantity: CART_MAX_QUANTITY_PER_LINE,
    });
    assert.equal(maxAdded.ok, true);

    const overflowMerge = addCartItem(maxAdded.lines, {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'M',
      quantity: 1,
    });
    assert.equal(overflowMerge.ok, false);
    assert.equal(overflowMerge.reason, 'max-quantity');
  });

  void it('updates quantities safely, removes lines cleanly, clears cart, and calculates exact integer minor-unit totals', () => {
    const step1 = addCartItem([], {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'M',
      quantity: 2,
    });
    const step2 = addCartItem(step1.lines, {
      productId: carafe.id,
      selectedColorId: 'terracotta',
      quantity: 3,
    });

    const line1Id = step1.affectedLine!.lineId;
    const line2Id = step2.affectedLine!.lineId;

    const initialTotals = calculateCartTotals(step2.lines);
    assert.equal(initialTotals.lineCount, 2);
    assert.equal(initialTotals.totalQuantity, 5);
    assert.equal(
      initialTotals.subtotalMinorUnits,
      overshirt.samplePriceMinorUnits * 2 + carafe.samplePriceMinorUnits * 3,
    );
    assert.equal(formatCartCurrency(initialTotals.subtotalMinorUnits), '$606.00');
    assert.equal(calculateLineTotalMinorUnits(16500, 2), 33000);

    assert.throws(() => calculateLineTotalMinorUnits(19.99, 1));
    assert.throws(() => formatCartCurrency(Number.NaN));

    const updated = updateCartLineQuantity(step2.lines, line1Id, 4);
    assert.equal(updated.ok, true);
    assert.equal(calculateCartTotals(updated.lines).totalQuantity, 7);

    const steppedDown = stepCartLineQuantity(updated.lines, line1Id, -1);
    assert.equal(steppedDown.ok, true);
    assert.equal(steppedDown.affectedLine?.quantity, 3);

    const belowMin = updateCartLineQuantity(steppedDown.lines, line1Id, 0);
    assert.equal(belowMin.ok, false);
    assert.equal(belowMin.reason, 'invalid-quantity');

    const aboveMax = updateCartLineQuantity(
      steppedDown.lines,
      line1Id,
      CART_MAX_QUANTITY_PER_LINE + 1,
    );
    assert.equal(aboveMax.ok, false);
    assert.equal(aboveMax.reason, 'max-quantity');

    const removed = removeCartLine(steppedDown.lines, line2Id);
    assert.equal(removed.ok, true);
    assert.equal(removed.lines.length, 1);

    const cleared = clearCartLines();
    assert.deepEqual(cleared, []);
    assert.deepEqual(calculateCartTotals(cleared), {
      lineCount: 0,
      totalQuantity: 0,
      subtotalMinorUnits: 0,
    });
  });

  void it('validates persisted JSON, rejects wrong versions, reconciles tampered prices against catalogue, and degrades cleanly when storage throws', () => {
    const lineId = buildCartLineId(overshirt.id, 'oatmeal', 'M');
    const tamperedPayload = JSON.stringify({
      version: CART_SCHEMA_VERSION,
      lines: [
        {
          lineId,
          productId: overshirt.id,
          selectedColorId: 'oatmeal',
          selectedSize: 'M',
          quantity: 2,
          sampleUnitPriceMinorUnits: 1, // tampered/stale price
        },
        {
          lineId,
          productId: overshirt.id,
          selectedColorId: 'oatmeal',
          selectedSize: 'M',
          quantity: 1,
          sampleUnitPriceMinorUnits: overshirt.samplePriceMinorUnits,
        },
        {
          lineId: 'bad-unavailable',
          productId: overshirt.id,
          selectedColorId: 'charcoal',
          selectedSize: 'M',
          quantity: 1,
          sampleUnitPriceMinorUnits: overshirt.samplePriceMinorUnits,
        },
      ],
    });

    const parsed = parsePersistedCart(tamperedPayload);
    assert.equal(parsed.malformed, false);
    assert.equal(parsed.hadInvalidEntries, true);
    assert.equal(parsed.hadPriceReconciliation, true);
    assert.equal(parsed.lines.length, 1);
    assert.equal(parsed.lines[0]!.quantity, 3);
    assert.equal(parsed.lines[0]!.sampleUnitPriceMinorUnits, overshirt.samplePriceMinorUnits);

    const malformed = parsePersistedCart('{broken json');
    assert.equal(malformed.malformed, true);
    assert.deepEqual(malformed.lines, []);

    const wrongVersion = parsePersistedCart(
      JSON.stringify({ version: CART_SCHEMA_VERSION + 2, lines: [] }),
    );
    assert.equal(wrongVersion.malformed, true);
    assert.deepEqual(wrongVersion.lines, []);

    const storage = createMemoryStorage();
    const writeOk = writeCartToStorage(storage, parsed.lines);
    assert.equal(writeOk.ok, true);
    assert.equal(storage.getItem(CART_STORAGE_KEY), serializePersistedCart(parsed.lines));

    const readOk = readCartFromStorage(storage);
    assert.equal(readOk.storageAvailable, true);
    assert.equal(readOk.lines.length, 1);
    assert.equal(readOk.lines[0]!.sampleUnitPriceMinorUnits, overshirt.samplePriceMinorUnits);

    const blockedStorage = createThrowingStorage();
    const readBlocked = readCartFromStorage(blockedStorage);
    assert.equal(readBlocked.storageAvailable, false);
    assert.deepEqual(readBlocked.lines, []);
    const writeBlocked = writeCartToStorage(blockedStorage, parsed.lines);
    assert.equal(writeBlocked.ok, false);
    assert.equal(writeBlocked.storageAvailable, false);
  });

  void it('keeps cart and wishlist persistence keys and SSR markup independent', () => {
    const sharedStorage = createMemoryStorage({
      [WISHLIST_STORAGE_KEY]: serializePersistedWishlist(addWishlistProduct([], overshirt.id)),
      [CART_STORAGE_KEY]: serializePersistedCart(
        addCartItem([], {
          productId: carafe.id,
          selectedColorId: 'terracotta',
          quantity: 1,
        }).lines,
      ),
    });

    const cartRead = readCartFromStorage(sharedStorage);
    assert.equal(cartRead.lines.length, 1);
    assert.equal(cartRead.lines[0]!.productId, carafe.id);
    assert.ok(sharedStorage.getItem(WISHLIST_STORAGE_KEY)?.includes(overshirt.id));
  });

  void it('renders PDP add-to-cart controls, /cart empty state, resolved cart lines, summary, and hidden header count pre-hydration', () => {
    const pdpHtml = renderToStaticMarkup(
      <WishlistProvider>
        <CartProvider>
          <ProductInformation product={overshirt} />
        </CartProvider>
      </WishlistProvider>,
    );
    assert.match(pdpHtml, /Add to Cart/);
    assert.match(pdpHtml, /aria-label="Quantity for Brushed Wool Blend Overshirt"/);
    assert.match(pdpHtml, /Local demo cart only/);

    const missingVariantStandaloneHtml = renderToStaticMarkup(
      <ProductVariantSelector
        productId={overshirt.id}
        productName={overshirt.name}
        colors={overshirt.colors}
        sizes={[]}
      />,
    );
    assert.match(missingVariantStandaloneHtml, /Add to Cart/);

    const emptyCartHtml = renderToStaticMarkup(
      <CartProvider>
        <CartPageClient />
      </CartProvider>,
    );
    assert.match(emptyCartHtml, /0 cart lines · 0 illustrative items/);
    assert.match(emptyCartHtml, /commercex:cart:v1/);
    assert.match(emptyCartHtml, /Your Shopping Cart Is Empty/);
    assert.match(emptyCartHtml, /href="\/shop"/);

    const added = addCartItem([], {
      productId: overshirt.id,
      selectedColorId: 'oatmeal',
      selectedSize: 'M',
      quantity: 2,
    });
    const resolved = resolveCartLines(added.lines);
    const totals = calculateCartTotals(added.lines);

    const itemHtml = renderToStaticMarkup(
      <ul>
        <CartItem
          item={resolved[0]!}
          onStepQuantity={() => added}
          onUpdateQuantity={() => added}
          onRemoveLine={() => added}
        />
      </ul>,
    );
    assert.match(itemHtml, /Brushed Wool Blend Overshirt/);
    assert.match(itemHtml, /Color: Oatmeal/);
    assert.match(itemHtml, /Size: M/);
    assert.match(itemHtml, /Sample unit price: \$165\.00/);
    assert.match(itemHtml, /\$330\.00/);
    assert.match(itemHtml, /Remove item/);

    const summaryHtml = renderToStaticMarkup(
      <CartSummary
        lineCount={totals.lineCount}
        totalQuantity={totals.totalQuantity}
        subtotalMinorUnits={totals.subtotalMinorUnits}
      />,
    );
    assert.match(summaryHtml, /Illustrative Summary/);
    assert.match(summaryHtml, /\$330\.00/);
    assert.match(
      summaryHtml,
      /Shipping, tax, discounts, and live inventory checks are not calculated/,
    );
    assert.match(summaryHtml, /Checkout Unavailable \(Demo Only\)/);
    assert.match(summaryHtml, /disabled=""/);

    const headerHtml = renderToStaticMarkup(
      <WishlistProvider>
        <CartProvider>
          <StorefrontHeader />
        </CartProvider>
      </WishlistProvider>,
    );
    assert.match(headerHtml, /href="\/cart"/);
    assert.doesNotMatch(headerHtml, /in cart\)/);
  });
});
