import { DEMO_PRODUCTS, type DemoProduct } from '../data/catalogue';
import { formatMinorUnitsUsd, isVariantOptionUnavailable } from './catalogue';

export const CART_STORAGE_KEY = 'commercex:cart:v1' as const;
export const CART_SCHEMA_VERSION = 1 as const;
export const CART_MIN_QUANTITY = 1 as const;
export const CART_MAX_QUANTITY_PER_LINE = 10 as const;

export interface CartStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface CartLine {
  readonly lineId: string;
  readonly productId: string;
  readonly selectedColorId?: string;
  readonly selectedSize?: string;
  readonly quantity: number;
  readonly sampleUnitPriceMinorUnits: number;
}

export interface PersistedCartPayload {
  readonly version: typeof CART_SCHEMA_VERSION;
  readonly lines: ReadonlyArray<CartLine>;
}

export interface AddCartItemInput {
  readonly productId: string;
  readonly selectedColorId?: string;
  readonly selectedSize?: string;
  readonly quantity?: number;
}

export type CartMutationErrorReason =
  | 'invalid-product'
  | 'missing-variant'
  | 'unavailable-variant'
  | 'invalid-variant'
  | 'invalid-quantity'
  | 'max-quantity'
  | 'line-not-found';

export interface CartMutationResult {
  readonly ok: boolean;
  readonly action?: 'added' | 'merged' | 'updated' | 'removed';
  readonly reason?: CartMutationErrorReason;
  readonly message?: string;
  readonly lines: ReadonlyArray<CartLine>;
  readonly affectedLine?: CartLine;
}

export interface CartTotals {
  readonly lineCount: number;
  readonly totalQuantity: number;
  readonly subtotalMinorUnits: number;
}

export interface ResolvedCartLine {
  readonly line: CartLine;
  readonly product: DemoProduct;
  readonly selectedColorName?: string;
  readonly selectedColorSwatchHex?: string;
  readonly selectedSize?: string;
  readonly lineTotalMinorUnits: number;
}

export interface ParsedCartResult {
  readonly lines: ReadonlyArray<CartLine>;
  readonly hadInvalidEntries: boolean;
  readonly hadPriceReconciliation: boolean;
  readonly malformed: boolean;
}

export interface CartStorageReadResult extends ParsedCartResult {
  readonly storageAvailable: boolean;
}

export interface CartStorageWriteResult {
  readonly ok: boolean;
  readonly storageAvailable: boolean;
}

function normalizeOptionalToken(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Generates a deterministic, collision-free identifier for a product + variant combination.
 */
export function buildCartLineId(
  productId: string,
  selectedColorId?: string,
  selectedSize?: string,
): string {
  const normalizedColor = normalizeOptionalToken(selectedColorId) ?? '';
  const normalizedSize = normalizeOptionalToken(selectedSize) ?? '';
  return `${encodeURIComponent(productId)}::color=${encodeURIComponent(normalizedColor)}::size=${encodeURIComponent(normalizedSize)}`;
}

export function isValidUnitPriceMinorUnits(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function isValidCartQuantity(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= CART_MIN_QUANTITY &&
    value <= CART_MAX_QUANTITY_PER_LINE
  );
}

/**
 * Multiplies integer minor-unit sample price by validated integer quantity without floating-point math.
 */
export function calculateLineTotalMinorUnits(
  unitPriceMinorUnits: number,
  quantity: number,
): number {
  if (!isValidUnitPriceMinorUnits(unitPriceMinorUnits)) {
    throw new RangeError('Unit price must be a non-negative safe integer in minor units.');
  }
  if (!isValidCartQuantity(quantity)) {
    throw new RangeError(
      `Quantity must be an integer between ${String(CART_MIN_QUANTITY)} and ${String(CART_MAX_QUANTITY_PER_LINE)}.`,
    );
  }
  const total = unitPriceMinorUnits * quantity;
  if (!Number.isSafeInteger(total)) {
    throw new RangeError('Calculated cart line total exceeds safe integer precision.');
  }
  return total;
}

/**
 * Formats integer USD minor units through the centralized currency formatter, guarding against invalid values.
 */
export function formatCartCurrency(minorUnits: number): string {
  if (!isValidUnitPriceMinorUnits(minorUnits)) {
    throw new RangeError('Currency display amount must be a non-negative safe integer.');
  }
  return formatMinorUnitsUsd(minorUnits);
}

/**
 * Derives cart line count, total item quantity, and subtotal strictly from validated cart lines.
 */
export function calculateCartTotals(lines: ReadonlyArray<CartLine>): CartTotals {
  let totalQuantity = 0;
  let subtotalMinorUnits = 0;

  for (const line of lines) {
    if (!isValidCartQuantity(line.quantity)) {
      throw new RangeError(`Cart line "${line.lineId}" has an invalid quantity.`);
    }
    const lineTotal = calculateLineTotalMinorUnits(line.sampleUnitPriceMinorUnits, line.quantity);
    const nextQty = totalQuantity + line.quantity;
    const nextSubtotal = subtotalMinorUnits + lineTotal;

    if (!Number.isSafeInteger(nextQty) || !Number.isSafeInteger(nextSubtotal)) {
      throw new RangeError('Cart totals exceed safe integer precision.');
    }

    totalQuantity = nextQty;
    subtotalMinorUnits = nextSubtotal;
  }

  return {
    lineCount: lines.length,
    totalQuantity,
    subtotalMinorUnits,
  };
}

export interface CartVariantValidationResult {
  readonly ok: boolean;
  readonly reason?: 'missing-variant' | 'unavailable-variant' | 'invalid-variant';
  readonly message?: string;
  readonly normalizedColorId?: string;
  readonly normalizedSize?: string;
}

/**
 * Validates selected color and size options against the authoritative catalogue product record.
 */
export function validateCartVariantSelection(
  product: DemoProduct,
  selectedColorId?: string,
  selectedSize?: string,
): CartVariantValidationResult {
  const normalizedColorId = normalizeOptionalToken(selectedColorId);
  const normalizedSize = normalizeOptionalToken(selectedSize);

  const missing: Array<'color' | 'size'> = [];

  if (product.colors.length > 0) {
    if (!normalizedColorId) {
      missing.push('color');
    } else {
      const colorExists = product.colors.some((color) => color.id === normalizedColorId);
      if (!colorExists) {
        return {
          ok: false,
          reason: 'invalid-variant',
          message: 'The selected color option is not recognized for this illustrative product.',
        };
      }
      if (isVariantOptionUnavailable(normalizedColorId, product.unavailableColorIds)) {
        return {
          ok: false,
          reason: 'unavailable-variant',
          message: 'The selected color option is marked unavailable in this demo.',
        };
      }
    }
  } else if (normalizedColorId !== undefined) {
    return {
      ok: false,
      reason: 'invalid-variant',
      message: 'This product does not support color variants.',
    };
  }

  if (product.sizes.length > 0) {
    if (!normalizedSize) {
      missing.push('size');
    } else {
      const sizeExists = product.sizes.includes(normalizedSize);
      if (!sizeExists) {
        return {
          ok: false,
          reason: 'invalid-variant',
          message: 'The selected size option is not recognized for this illustrative product.',
        };
      }
      if (isVariantOptionUnavailable(normalizedSize, product.unavailableSizes)) {
        return {
          ok: false,
          reason: 'unavailable-variant',
          message: 'The selected size option is marked unavailable in this demo.',
        };
      }
    }
  } else if (normalizedSize !== undefined) {
    return {
      ok: false,
      reason: 'invalid-variant',
      message: 'This product does not support size variants.',
    };
  }

  if (missing.length > 0) {
    return {
      ok: false,
      reason: 'missing-variant',
      message: `Please select ${missing.join(' and ')} before adding to cart.`,
    };
  }

  return {
    ok: true,
    normalizedColorId,
    normalizedSize,
  };
}

function buildProductMap(catalogue: ReadonlyArray<DemoProduct>): ReadonlyMap<string, DemoProduct> {
  return new Map(catalogue.map((product) => [product.id, product]));
}

/**
 * Adds a validated product and variant combination to the cart, merging matching variant lines.
 */
export function addCartItem(
  lines: ReadonlyArray<CartLine>,
  input: AddCartItemInput,
  catalogue: ReadonlyArray<DemoProduct> = DEMO_PRODUCTS,
): CartMutationResult {
  const productById = buildProductMap(catalogue);
  const product = productById.get(input.productId);

  if (!product) {
    return {
      ok: false,
      reason: 'invalid-product',
      message: 'This item is not present in the current illustrative catalogue.',
      lines,
    };
  }

  const requestedQty = input.quantity ?? 1;
  if (!isValidCartQuantity(requestedQty)) {
    return {
      ok: false,
      reason: 'invalid-quantity',
      message: `Quantity must be an integer between ${String(CART_MIN_QUANTITY)} and ${String(CART_MAX_QUANTITY_PER_LINE)}.`,
      lines,
    };
  }

  const variantCheck = validateCartVariantSelection(
    product,
    input.selectedColorId,
    input.selectedSize,
  );
  if (!variantCheck.ok) {
    return {
      ok: false,
      reason: variantCheck.reason,
      message: variantCheck.message,
      lines,
    };
  }

  const lineId = buildCartLineId(
    product.id,
    variantCheck.normalizedColorId,
    variantCheck.normalizedSize,
  );

  const existingIndex = lines.findIndex((line) => line.lineId === lineId);
  if (existingIndex === -1) {
    const createdLine: CartLine = {
      lineId,
      productId: product.id,
      ...(variantCheck.normalizedColorId
        ? { selectedColorId: variantCheck.normalizedColorId }
        : {}),
      ...(variantCheck.normalizedSize ? { selectedSize: variantCheck.normalizedSize } : {}),
      quantity: requestedQty,
      sampleUnitPriceMinorUnits: product.samplePriceMinorUnits,
    };
    return {
      ok: true,
      action: 'added',
      lines: [...lines, createdLine],
      affectedLine: createdLine,
    };
  }

  const existing = lines[existingIndex]!;
  const mergedQuantity = existing.quantity + requestedQty;
  if (mergedQuantity > CART_MAX_QUANTITY_PER_LINE) {
    return {
      ok: false,
      reason: 'max-quantity',
      message: `Maximum demo quantity of ${String(CART_MAX_QUANTITY_PER_LINE)} per item reached for ${product.name}.`,
      lines,
    };
  }

  const updatedLine: CartLine = {
    ...existing,
    quantity: mergedQuantity,
    sampleUnitPriceMinorUnits: product.samplePriceMinorUnits,
  };

  const nextLines = lines.map((line, idx) => (idx === existingIndex ? updatedLine : line));
  return {
    ok: true,
    action: 'merged',
    lines: nextLines,
    affectedLine: updatedLine,
  };
}

/**
 * Sets an explicit integer quantity for an existing cart line (minimum 1; removal is explicit).
 */
export function updateCartLineQuantity(
  lines: ReadonlyArray<CartLine>,
  lineId: string,
  nextQuantity: number,
): CartMutationResult {
  const index = lines.findIndex((line) => line.lineId === lineId);
  if (index === -1) {
    return {
      ok: false,
      reason: 'line-not-found',
      message: 'That cart line no longer exists.',
      lines,
    };
  }

  if (typeof nextQuantity !== 'number' || !Number.isSafeInteger(nextQuantity)) {
    return {
      ok: false,
      reason: 'invalid-quantity',
      message: 'Quantity must be a whole number.',
      lines,
    };
  }

  if (nextQuantity < CART_MIN_QUANTITY) {
    return {
      ok: false,
      reason: 'invalid-quantity',
      message: 'Minimum quantity is 1. Use Remove item to delete this line from your cart.',
      lines,
    };
  }

  if (nextQuantity > CART_MAX_QUANTITY_PER_LINE) {
    return {
      ok: false,
      reason: 'max-quantity',
      message: `Maximum demo quantity is ${String(CART_MAX_QUANTITY_PER_LINE)} per line.`,
      lines,
    };
  }

  const existing = lines[index]!;
  if (existing.quantity === nextQuantity) {
    return {
      ok: true,
      action: 'updated',
      lines,
      affectedLine: existing,
    };
  }

  const updatedLine: CartLine = {
    ...existing,
    quantity: nextQuantity,
  };
  return {
    ok: true,
    action: 'updated',
    lines: lines.map((line, idx) => (idx === index ? updatedLine : line)),
    affectedLine: updatedLine,
  };
}

export function stepCartLineQuantity(
  lines: ReadonlyArray<CartLine>,
  lineId: string,
  delta: -1 | 1,
): CartMutationResult {
  const existing = lines.find((line) => line.lineId === lineId);
  if (!existing) {
    return {
      ok: false,
      reason: 'line-not-found',
      message: 'That cart line no longer exists.',
      lines,
    };
  }
  return updateCartLineQuantity(lines, lineId, existing.quantity + delta);
}

export function removeCartLine(lines: ReadonlyArray<CartLine>, lineId: string): CartMutationResult {
  const target = lines.find((line) => line.lineId === lineId);
  if (!target) {
    return {
      ok: false,
      reason: 'line-not-found',
      message: 'That cart line no longer exists.',
      lines,
    };
  }
  return {
    ok: true,
    action: 'removed',
    lines: lines.filter((line) => line.lineId !== lineId),
    affectedLine: target,
  };
}

export function clearCartLines(): ReadonlyArray<CartLine> {
  return [];
}

/**
 * Resolves cart lines against the authoritative catalogue, computing line totals in minor units.
 */
export function resolveCartLines(
  lines: ReadonlyArray<CartLine>,
  catalogue: ReadonlyArray<DemoProduct> = DEMO_PRODUCTS,
): ReadonlyArray<ResolvedCartLine> {
  const productById = buildProductMap(catalogue);
  const resolved: ResolvedCartLine[] = [];

  for (const line of lines) {
    const product = productById.get(line.productId);
    if (!product) {
      continue;
    }
    const color = line.selectedColorId
      ? product.colors.find((c) => c.id === line.selectedColorId)
      : undefined;

    resolved.push({
      line,
      product,
      selectedColorName: color?.name,
      selectedColorSwatchHex: color?.swatchHex,
      selectedSize: line.selectedSize,
      lineTotalMinorUnits: calculateLineTotalMinorUnits(
        line.sampleUnitPriceMinorUnits,
        line.quantity,
      ),
    });
  }

  return resolved;
}

/**
 * Parses and reconciles persisted browser cart JSON against the current catalogue.
 * Authoritative catalogue sample prices always override stale or tampered stored prices.
 */
export function parsePersistedCart(
  rawValue: string | null,
  catalogue: ReadonlyArray<DemoProduct> = DEMO_PRODUCTS,
): ParsedCartResult {
  if (rawValue === null || rawValue.trim() === '') {
    return {
      lines: [],
      hadInvalidEntries: false,
      hadPriceReconciliation: false,
      malformed: false,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    return {
      lines: [],
      hadInvalidEntries: true,
      hadPriceReconciliation: false,
      malformed: true,
    };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {
      lines: [],
      hadInvalidEntries: true,
      hadPriceReconciliation: false,
      malformed: true,
    };
  }

  const record = parsed as Record<string, unknown>;
  if (record.version !== CART_SCHEMA_VERSION || !Array.isArray(record.lines)) {
    return {
      lines: [],
      hadInvalidEntries: true,
      hadPriceReconciliation: false,
      malformed: true,
    };
  }

  const productById = buildProductMap(catalogue);
  const mergedByLineId = new Map<string, CartLine>();
  let hadInvalidEntries = false;
  let hadPriceReconciliation = false;

  for (const candidate of record.lines) {
    if (typeof candidate !== 'object' || candidate === null || Array.isArray(candidate)) {
      hadInvalidEntries = true;
      continue;
    }

    const entry = candidate as Record<string, unknown>;
    const productId = typeof entry.productId === 'string' ? entry.productId : '';
    const product = productById.get(productId);
    if (!product) {
      hadInvalidEntries = true;
      continue;
    }

    if (
      !isValidCartQuantity(entry.quantity) ||
      !isValidUnitPriceMinorUnits(entry.sampleUnitPriceMinorUnits)
    ) {
      hadInvalidEntries = true;
      continue;
    }

    const colorCandidate =
      entry.selectedColorId === undefined
        ? undefined
        : typeof entry.selectedColorId === 'string'
          ? entry.selectedColorId
          : null;
    const sizeCandidate =
      entry.selectedSize === undefined
        ? undefined
        : typeof entry.selectedSize === 'string'
          ? entry.selectedSize
          : null;

    if (colorCandidate === null || sizeCandidate === null) {
      hadInvalidEntries = true;
      continue;
    }

    const variantCheck = validateCartVariantSelection(product, colorCandidate, sizeCandidate);
    if (!variantCheck.ok) {
      hadInvalidEntries = true;
      continue;
    }

    const canonicalLineId = buildCartLineId(
      product.id,
      variantCheck.normalizedColorId,
      variantCheck.normalizedSize,
    );

    if (entry.lineId !== canonicalLineId) {
      hadInvalidEntries = true;
    }

    if (entry.sampleUnitPriceMinorUnits !== product.samplePriceMinorUnits) {
      hadPriceReconciliation = true;
      hadInvalidEntries = true;
    }

    const existing = mergedByLineId.get(canonicalLineId);
    if (!existing) {
      mergedByLineId.set(canonicalLineId, {
        lineId: canonicalLineId,
        productId: product.id,
        ...(variantCheck.normalizedColorId
          ? { selectedColorId: variantCheck.normalizedColorId }
          : {}),
        ...(variantCheck.normalizedSize ? { selectedSize: variantCheck.normalizedSize } : {}),
        quantity: entry.quantity,
        sampleUnitPriceMinorUnits: product.samplePriceMinorUnits,
      });
    } else {
      hadInvalidEntries = true;
      const combined = Math.min(existing.quantity + entry.quantity, CART_MAX_QUANTITY_PER_LINE);
      mergedByLineId.set(canonicalLineId, {
        ...existing,
        quantity: combined,
      });
    }
  }

  return {
    lines: Array.from(mergedByLineId.values()),
    hadInvalidEntries,
    hadPriceReconciliation,
    malformed: false,
  };
}

export function serializePersistedCart(lines: ReadonlyArray<CartLine>): string {
  const payload: PersistedCartPayload = {
    version: CART_SCHEMA_VERSION,
    lines: lines.map((line) => ({
      lineId: line.lineId,
      productId: line.productId,
      ...(line.selectedColorId ? { selectedColorId: line.selectedColorId } : {}),
      ...(line.selectedSize ? { selectedSize: line.selectedSize } : {}),
      quantity: line.quantity,
      sampleUnitPriceMinorUnits: line.sampleUnitPriceMinorUnits,
    })),
  };
  return JSON.stringify(payload);
}

export function readCartFromStorage(
  storage: CartStorageLike | undefined,
  catalogue: ReadonlyArray<DemoProduct> = DEMO_PRODUCTS,
): CartStorageReadResult {
  if (!storage) {
    return {
      lines: [],
      hadInvalidEntries: false,
      hadPriceReconciliation: false,
      malformed: false,
      storageAvailable: false,
    };
  }

  try {
    const raw = storage.getItem(CART_STORAGE_KEY);
    const parsed = parsePersistedCart(raw, catalogue);
    return { ...parsed, storageAvailable: true };
  } catch {
    return {
      lines: [],
      hadInvalidEntries: false,
      hadPriceReconciliation: false,
      malformed: false,
      storageAvailable: false,
    };
  }
}

export function writeCartToStorage(
  storage: CartStorageLike | undefined,
  lines: ReadonlyArray<CartLine>,
): CartStorageWriteResult {
  if (!storage) {
    return { ok: false, storageAvailable: false };
  }

  try {
    storage.setItem(CART_STORAGE_KEY, serializePersistedCart(lines));
    return { ok: true, storageAvailable: true };
  } catch {
    return { ok: false, storageAvailable: false };
  }
}
