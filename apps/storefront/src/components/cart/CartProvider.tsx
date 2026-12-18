'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { DEMO_PRODUCTS, type DemoProduct } from '../../data/catalogue';
import {
  CART_STORAGE_KEY,
  addCartItem,
  calculateCartTotals,
  clearCartLines,
  parsePersistedCart,
  readCartFromStorage,
  removeCartLine,
  resolveCartLines,
  stepCartLineQuantity,
  updateCartLineQuantity,
  writeCartToStorage,
  type AddCartItemInput,
  type CartLine,
  type CartMutationResult,
  type CartStorageLike,
  type ResolvedCartLine,
} from '../../lib/cart';

export type CartFeedbackTone = 'success' | 'info' | 'warning';

export interface CartFeedbackNotice {
  readonly id: number;
  readonly tone: CartFeedbackTone;
  readonly title: string;
  readonly message: string;
  readonly lineId?: string;
}

export interface CartContextValue {
  readonly lines: ReadonlyArray<CartLine>;
  readonly resolvedLines: ReadonlyArray<ResolvedCartLine>;
  readonly lineCount: number;
  readonly totalQuantity: number;
  readonly subtotalMinorUnits: number;
  readonly isHydrated: boolean;
  readonly storageAvailable: boolean;
  readonly feedback: CartFeedbackNotice | null;
  readonly addItem: (input: AddCartItemInput) => CartMutationResult;
  readonly updateLineQuantity: (lineId: string, nextQuantity: number) => CartMutationResult;
  readonly stepLineQuantity: (lineId: string, delta: -1 | 1) => CartMutationResult;
  readonly removeLine: (lineId: string) => CartMutationResult;
  readonly clearCart: () => void;
  readonly dismissFeedback: () => void;
}

const NOOP_RESULT: CartMutationResult = {
  ok: false,
  reason: 'invalid-product',
  message: 'Cart provider is not active.',
  lines: [],
};

const DEFAULT_FALLBACK_VALUE: CartContextValue = {
  lines: [],
  resolvedLines: [],
  lineCount: 0,
  totalQuantity: 0,
  subtotalMinorUnits: 0,
  isHydrated: false,
  storageAvailable: true,
  feedback: null,
  addItem: () => NOOP_RESULT,
  updateLineQuantity: () => NOOP_RESULT,
  stepLineQuantity: () => NOOP_RESULT,
  removeLine: () => NOOP_RESULT,
  clearCart: () => {},
  dismissFeedback: () => {},
};

export const CartContext = createContext<CartContextValue>(DEFAULT_FALLBACK_VALUE);

function getBrowserLocalStorage(): CartStorageLike | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export interface CartProviderProps {
  readonly children: ReactNode;
  readonly storage?: CartStorageLike;
  readonly catalogue?: ReadonlyArray<DemoProduct>;
}

export function CartProvider({ children, storage, catalogue = DEMO_PRODUCTS }: CartProviderProps) {
  const [lines, setLines] = useState<ReadonlyArray<CartLine>>([]);
  const linesRef = useRef<ReadonlyArray<CartLine>>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [feedback, setFeedback] = useState<CartFeedbackNotice | null>(null);
  const feedbackSeqRef = useRef(0);

  const productById = useMemo(
    () => new Map(catalogue.map((product) => [product.id, product])),
    [catalogue],
  );

  const emitFeedback = useCallback(
    (tone: CartFeedbackTone, title: string, message: string, lineId?: string) => {
      feedbackSeqRef.current += 1;
      setFeedback({
        id: feedbackSeqRef.current,
        tone,
        title,
        message,
        lineId,
      });
    },
    [],
  );

  const commitLines = useCallback(
    (nextLines: ReadonlyArray<CartLine>) => {
      linesRef.current = nextLines;
      setLines(nextLines);
      const targetStorage = storage ?? getBrowserLocalStorage();
      const writeResult = writeCartToStorage(targetStorage, nextLines);
      setStorageAvailable(writeResult.storageAvailable);
      return writeResult;
    },
    [storage],
  );

  // Hydrate strictly post-mount to keep SSR deterministic and reconcile stale/tampered prices.
  useEffect(() => {
    const targetStorage = storage ?? getBrowserLocalStorage();
    const initial = readCartFromStorage(targetStorage, catalogue);

    linesRef.current = initial.lines;
    setLines(initial.lines);
    setStorageAvailable(initial.storageAvailable);
    setIsHydrated(true);

    if (initial.storageAvailable && (initial.hadInvalidEntries || initial.hadPriceReconciliation)) {
      writeCartToStorage(targetStorage, initial.lines);
    }
  }, [catalogue, storage]);

  // Synchronize changes across tabs when localStorage updates externally.
  useEffect(() => {
    if (typeof window === 'undefined' || storage !== undefined) {
      return;
    }

    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) {
        return;
      }
      const parsed = parsePersistedCart(event.newValue, catalogue);
      linesRef.current = parsed.lines;
      setLines(parsed.lines);
    };

    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, [catalogue, storage]);

  const addItem = useCallback(
    (input: AddCartItemInput): CartMutationResult => {
      const outcome = addCartItem(linesRef.current, input, catalogue);
      if (!outcome.ok) {
        emitFeedback(
          'warning',
          'Could Not Add to Cart',
          outcome.message ?? 'Please review your selected product options and quantity.',
        );
        return outcome;
      }

      const writeResult = commitLines(outcome.lines);
      const productName = productById.get(input.productId)?.name ?? 'Illustrative item';
      const updatedQty = outcome.affectedLine?.quantity ?? 1;
      const actionTitle = outcome.action === 'merged' ? 'Cart Quantity Updated' : 'Added to Cart';
      const storageSuffix = writeResult.storageAvailable
        ? ''
        : ' (session only — browser storage unavailable)';

      emitFeedback(
        writeResult.storageAvailable ? 'success' : 'warning',
        actionTitle,
        outcome.action === 'merged'
          ? `${productName} quantity is now ${String(updatedQty)} in your local demo cart${storageSuffix}.`
          : `${productName} was added to your local demo cart${storageSuffix}.`,
        outcome.affectedLine?.lineId,
      );
      return outcome;
    },
    [catalogue, commitLines, emitFeedback, productById],
  );

  const updateLineQuantity = useCallback(
    (lineId: string, nextQuantity: number): CartMutationResult => {
      const outcome = updateCartLineQuantity(linesRef.current, lineId, nextQuantity);
      if (!outcome.ok) {
        emitFeedback(
          'warning',
          'Quantity Update Rejected',
          outcome.message ?? 'Invalid cart quantity.',
          lineId,
        );
        return outcome;
      }

      if (outcome.lines !== linesRef.current) {
        const writeResult = commitLines(outcome.lines);
        const productName =
          productById.get(outcome.affectedLine?.productId ?? '')?.name ?? 'Illustrative item';
        emitFeedback(
          writeResult.storageAvailable ? 'info' : 'warning',
          'Cart Quantity Updated',
          writeResult.storageAvailable
            ? `${productName} quantity updated to ${String(nextQuantity)}.`
            : `${productName} quantity updated to ${String(nextQuantity)} for this session only (browser storage unavailable).`,
          lineId,
        );
      }
      return outcome;
    },
    [commitLines, emitFeedback, productById],
  );

  const stepLineQuantity = useCallback(
    (lineId: string, delta: -1 | 1): CartMutationResult => {
      const outcome = stepCartLineQuantity(linesRef.current, lineId, delta);
      if (!outcome.ok) {
        emitFeedback(
          'warning',
          'Quantity Update Rejected',
          outcome.message ?? 'Unable to adjust quantity.',
          lineId,
        );
        return outcome;
      }

      if (outcome.lines !== linesRef.current) {
        const writeResult = commitLines(outcome.lines);
        const productName =
          productById.get(outcome.affectedLine?.productId ?? '')?.name ?? 'Illustrative item';
        const nextQty = outcome.affectedLine?.quantity ?? 1;
        emitFeedback(
          writeResult.storageAvailable ? 'info' : 'warning',
          'Cart Quantity Updated',
          writeResult.storageAvailable
            ? `${productName} quantity updated to ${String(nextQty)}.`
            : `${productName} quantity updated to ${String(nextQty)} for this session only (browser storage unavailable).`,
          lineId,
        );
      }
      return outcome;
    },
    [commitLines, emitFeedback, productById],
  );

  const removeLine = useCallback(
    (lineId: string): CartMutationResult => {
      const outcome = removeCartLine(linesRef.current, lineId);
      if (!outcome.ok) {
        return outcome;
      }

      const writeResult = commitLines(outcome.lines);
      const productName =
        productById.get(outcome.affectedLine?.productId ?? '')?.name ?? 'Illustrative item';
      emitFeedback(
        writeResult.storageAvailable ? 'info' : 'warning',
        'Removed from Cart',
        writeResult.storageAvailable
          ? `${productName} was removed from your local cart.`
          : `${productName} was removed for this session only (browser storage unavailable).`,
        lineId,
      );
      return outcome;
    },
    [commitLines, emitFeedback, productById],
  );

  const clearCart = useCallback(() => {
    const empty = clearCartLines();
    const writeResult = commitLines(empty);
    emitFeedback(
      writeResult.storageAvailable ? 'info' : 'warning',
      'Cart Cleared',
      writeResult.storageAvailable
        ? 'All illustrative items were removed from your local cart.'
        : 'Cart items were cleared for this session (browser storage unavailable).',
    );
  }, [commitLines, emitFeedback]);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const resolvedLines = useMemo(() => resolveCartLines(lines, catalogue), [catalogue, lines]);
  const totals = useMemo(() => calculateCartTotals(lines), [lines]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      resolvedLines,
      lineCount: totals.lineCount,
      totalQuantity: totals.totalQuantity,
      subtotalMinorUnits: totals.subtotalMinorUnits,
      isHydrated,
      storageAvailable,
      feedback,
      addItem,
      updateLineQuantity,
      stepLineQuantity,
      removeLine,
      clearCart,
      dismissFeedback,
    }),
    [
      lines,
      resolvedLines,
      totals.lineCount,
      totals.totalQuantity,
      totals.subtotalMinorUnits,
      isHydrated,
      storageAvailable,
      feedback,
      addItem,
      updateLineQuantity,
      stepLineQuantity,
      removeLine,
      clearCart,
      dismissFeedback,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  return useContext(CartContext);
}
