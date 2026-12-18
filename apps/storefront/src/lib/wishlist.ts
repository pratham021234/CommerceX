import { DEMO_PRODUCTS, type DemoProduct } from '../data/catalogue';

export const WISHLIST_STORAGE_KEY = 'commercex:wishlist:v1' as const;
export const WISHLIST_SCHEMA_VERSION = 1 as const;

export interface PersistedWishlistPayload {
  readonly version: typeof WISHLIST_SCHEMA_VERSION;
  readonly productIds: ReadonlyArray<string>;
}

export interface WishlistStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ParsedWishlistResult {
  readonly productIds: ReadonlyArray<string>;
  readonly hadInvalidEntries: boolean;
  readonly malformed: boolean;
}

export interface StorageReadResult extends ParsedWishlistResult {
  readonly storageAvailable: boolean;
}

export interface StorageWriteResult {
  readonly ok: boolean;
  readonly storageAvailable: boolean;
}

export interface ResolvedWishlistItems {
  readonly products: ReadonlyArray<DemoProduct>;
  readonly invalidProductIds: ReadonlyArray<string>;
}

export function getValidCatalogueProductIdSet(
  products: ReadonlyArray<DemoProduct> = DEMO_PRODUCTS,
): ReadonlySet<string> {
  return new Set(products.map((product) => product.id));
}

export function isValidWishlistProductId(
  productId: unknown,
  validProductIds: ReadonlySet<string> = getValidCatalogueProductIdSet(),
): productId is string {
  return typeof productId === 'string' && productId.length > 0 && validProductIds.has(productId);
}

/**
 * Filters invalid product IDs and duplicates while preserving original insertion order.
 */
export function sanitizeWishlistProductIds(
  candidateIds: ReadonlyArray<unknown>,
  validProductIds: ReadonlySet<string> = getValidCatalogueProductIdSet(),
): { readonly productIds: ReadonlyArray<string>; readonly hadInvalidEntries: boolean } {
  const seen = new Set<string>();
  const clean: string[] = [];
  let hadInvalidEntries = false;

  for (const candidate of candidateIds) {
    if (!isValidWishlistProductId(candidate, validProductIds)) {
      hadInvalidEntries = true;
      continue;
    }
    if (seen.has(candidate)) {
      hadInvalidEntries = true;
      continue;
    }
    seen.add(candidate);
    clean.push(candidate);
  }

  return { productIds: clean, hadInvalidEntries };
}

export function isProductInWishlist(productIds: ReadonlyArray<string>, productId: string): boolean {
  return productIds.includes(productId);
}

export function addWishlistProduct(
  productIds: ReadonlyArray<string>,
  productId: string,
  validProductIds: ReadonlySet<string> = getValidCatalogueProductIdSet(),
): ReadonlyArray<string> {
  if (!isValidWishlistProductId(productId, validProductIds)) {
    return productIds;
  }
  if (productIds.includes(productId)) {
    return productIds;
  }
  return [...productIds, productId];
}

export function removeWishlistProduct(
  productIds: ReadonlyArray<string>,
  productId: string,
): ReadonlyArray<string> {
  if (!productIds.includes(productId)) {
    return productIds;
  }
  return productIds.filter((id) => id !== productId);
}

export function toggleWishlistProduct(
  productIds: ReadonlyArray<string>,
  productId: string,
  validProductIds: ReadonlySet<string> = getValidCatalogueProductIdSet(),
): {
  readonly productIds: ReadonlyArray<string>;
  readonly action: 'added' | 'removed' | 'ignored';
} {
  if (productIds.includes(productId)) {
    return {
      productIds: removeWishlistProduct(productIds, productId),
      action: 'removed',
    };
  }
  if (!isValidWishlistProductId(productId, validProductIds)) {
    return { productIds, action: 'ignored' };
  }
  return {
    productIds: [...productIds, productId],
    action: 'added',
  };
}

export function clearWishlistProducts(): ReadonlyArray<string> {
  return [];
}

/**
 * Resolves saved product IDs against authoritative catalogue products in insertion order.
 */
export function resolveWishlistProducts(
  productIds: ReadonlyArray<string>,
  catalogue: ReadonlyArray<DemoProduct> = DEMO_PRODUCTS,
): ResolvedWishlistItems {
  const byId = new Map(catalogue.map((product) => [product.id, product]));
  const products: DemoProduct[] = [];
  const invalidProductIds: string[] = [];

  for (const id of productIds) {
    const matched = byId.get(id);
    if (matched) {
      products.push(matched);
    } else {
      invalidProductIds.push(id);
    }
  }

  return { products, invalidProductIds };
}

/**
 * Parses and validates versioned persisted wishlist payloads from storage strings.
 */
export function parsePersistedWishlist(
  rawValue: string | null,
  validProductIds: ReadonlySet<string> = getValidCatalogueProductIdSet(),
): ParsedWishlistResult {
  if (rawValue === null || rawValue.trim() === '') {
    return { productIds: [], hadInvalidEntries: false, malformed: false };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    return { productIds: [], hadInvalidEntries: true, malformed: true };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { productIds: [], hadInvalidEntries: true, malformed: true };
  }

  const record = parsed as Record<string, unknown>;
  if (record.version !== WISHLIST_SCHEMA_VERSION || !Array.isArray(record.productIds)) {
    return { productIds: [], hadInvalidEntries: true, malformed: true };
  }

  const sanitized = sanitizeWishlistProductIds(record.productIds, validProductIds);
  return {
    productIds: sanitized.productIds,
    hadInvalidEntries: sanitized.hadInvalidEntries,
    malformed: false,
  };
}

export function serializePersistedWishlist(productIds: ReadonlyArray<string>): string {
  const payload: PersistedWishlistPayload = {
    version: WISHLIST_SCHEMA_VERSION,
    productIds,
  };
  return JSON.stringify(payload);
}

export function readWishlistFromStorage(
  storage: WishlistStorageLike | undefined,
  validProductIds: ReadonlySet<string> = getValidCatalogueProductIdSet(),
): StorageReadResult {
  if (!storage) {
    return {
      productIds: [],
      hadInvalidEntries: false,
      malformed: false,
      storageAvailable: false,
    };
  }

  try {
    const raw = storage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = parsePersistedWishlist(raw, validProductIds);
    return { ...parsed, storageAvailable: true };
  } catch {
    return {
      productIds: [],
      hadInvalidEntries: false,
      malformed: false,
      storageAvailable: false,
    };
  }
}

export function writeWishlistToStorage(
  storage: WishlistStorageLike | undefined,
  productIds: ReadonlyArray<string>,
): StorageWriteResult {
  if (!storage) {
    return { ok: false, storageAvailable: false };
  }

  try {
    storage.setItem(WISHLIST_STORAGE_KEY, serializePersistedWishlist(productIds));
    return { ok: true, storageAvailable: true };
  } catch {
    return { ok: false, storageAvailable: false };
  }
}
