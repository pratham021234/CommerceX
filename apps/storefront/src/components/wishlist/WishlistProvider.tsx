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
  WISHLIST_STORAGE_KEY,
  addWishlistProduct,
  clearWishlistProducts,
  getValidCatalogueProductIdSet,
  parsePersistedWishlist,
  readWishlistFromStorage,
  removeWishlistProduct,
  resolveWishlistProducts,
  toggleWishlistProduct,
  writeWishlistToStorage,
  type WishlistStorageLike,
} from '../../lib/wishlist';

export type WishlistFeedbackTone = 'success' | 'info' | 'warning';

export interface WishlistFeedbackNotice {
  readonly id: number;
  readonly tone: WishlistFeedbackTone;
  readonly title: string;
  readonly message: string;
  readonly productId?: string;
}

export interface WishlistContextValue {
  readonly productIds: ReadonlyArray<string>;
  readonly savedProducts: ReadonlyArray<DemoProduct>;
  readonly count: number;
  readonly isHydrated: boolean;
  readonly storageAvailable: boolean;
  readonly feedback: WishlistFeedbackNotice | null;
  readonly isSaved: (productId: string) => boolean;
  readonly addProduct: (productId: string) => boolean;
  readonly removeProduct: (productId: string) => boolean;
  readonly toggleProduct: (productId: string) => 'added' | 'removed' | 'ignored';
  readonly clearWishlist: () => void;
  readonly dismissFeedback: () => void;
}

const DEFAULT_FALLBACK_VALUE: WishlistContextValue = {
  productIds: [],
  savedProducts: [],
  count: 0,
  isHydrated: false,
  storageAvailable: true,
  feedback: null,
  isSaved: () => false,
  addProduct: () => false,
  removeProduct: () => false,
  toggleProduct: () => 'ignored',
  clearWishlist: () => {},
  dismissFeedback: () => {},
};

export const WishlistContext = createContext<WishlistContextValue>(DEFAULT_FALLBACK_VALUE);

function getBrowserLocalStorage(): WishlistStorageLike | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export interface WishlistProviderProps {
  readonly children: ReactNode;
  readonly storage?: WishlistStorageLike;
  readonly catalogue?: ReadonlyArray<DemoProduct>;
}

export function WishlistProvider({
  children,
  storage,
  catalogue = DEMO_PRODUCTS,
}: WishlistProviderProps) {
  const [productIds, setProductIds] = useState<ReadonlyArray<string>>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [feedback, setFeedback] = useState<WishlistFeedbackNotice | null>(null);
  const feedbackSeqRef = useRef(0);

  const validProductIds = useMemo(() => getValidCatalogueProductIdSet(catalogue), [catalogue]);
  const productById = useMemo(
    () => new Map(catalogue.map((product) => [product.id, product])),
    [catalogue],
  );

  const emitFeedback = useCallback(
    (tone: WishlistFeedbackTone, title: string, message: string, productId?: string) => {
      feedbackSeqRef.current += 1;
      setFeedback({
        id: feedbackSeqRef.current,
        tone,
        title,
        message,
        productId,
      });
    },
    [],
  );

  const persistIds = useCallback(
    (nextIds: ReadonlyArray<string>) => {
      const targetStorage = storage ?? getBrowserLocalStorage();
      const result = writeWishlistToStorage(targetStorage, nextIds);
      setStorageAvailable(result.storageAvailable);
      return result;
    },
    [storage],
  );

  // Hydrate cleanly on the client after mount to avoid SSR hydration mismatches.
  useEffect(() => {
    const targetStorage = storage ?? getBrowserLocalStorage();
    const initial = readWishlistFromStorage(targetStorage, validProductIds);

    setProductIds(initial.productIds);
    setStorageAvailable(initial.storageAvailable);
    setIsHydrated(true);

    if (initial.storageAvailable && initial.hadInvalidEntries) {
      writeWishlistToStorage(targetStorage, initial.productIds);
    }
  }, [storage, validProductIds]);

  // Synchronize updates across browser tabs when localStorage changes externally.
  useEffect(() => {
    if (typeof window === 'undefined' || storage !== undefined) {
      return;
    }

    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key !== WISHLIST_STORAGE_KEY) {
        return;
      }
      const parsed = parsePersistedWishlist(event.newValue, validProductIds);
      setProductIds(parsed.productIds);
    };

    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, [storage, validProductIds]);

  const isSaved = useCallback((productId: string) => productIds.includes(productId), [productIds]);

  const addProduct = useCallback(
    (productId: string) => {
      if (!validProductIds.has(productId) || productIds.includes(productId)) {
        return false;
      }
      const nextIds = addWishlistProduct(productIds, productId, validProductIds);
      setProductIds(nextIds);
      const writeResult = persistIds(nextIds);
      const productName = productById.get(productId)?.name ?? 'Illustrative item';
      emitFeedback(
        writeResult.storageAvailable ? 'success' : 'warning',
        'Saved to Wishlist',
        writeResult.storageAvailable
          ? `${productName} was saved to your local browser wishlist.`
          : `${productName} was saved for this session only (browser storage unavailable).`,
        productId,
      );
      return true;
    },
    [emitFeedback, persistIds, productById, productIds, validProductIds],
  );

  const removeProduct = useCallback(
    (productId: string) => {
      if (!productIds.includes(productId)) {
        return false;
      }
      const nextIds = removeWishlistProduct(productIds, productId);
      setProductIds(nextIds);
      const writeResult = persistIds(nextIds);
      const productName = productById.get(productId)?.name ?? 'Saved item';
      emitFeedback(
        writeResult.storageAvailable ? 'info' : 'warning',
        'Removed from Wishlist',
        writeResult.storageAvailable
          ? `${productName} was removed from your local wishlist.`
          : `${productName} was removed for this session only (browser storage unavailable).`,
        productId,
      );
      return true;
    },
    [emitFeedback, persistIds, productById, productIds],
  );

  const toggleProduct = useCallback(
    (productId: string) => {
      const outcome = toggleWishlistProduct(productIds, productId, validProductIds);
      if (outcome.action === 'ignored') {
        return 'ignored';
      }
      setProductIds(outcome.productIds);
      const writeResult = persistIds(outcome.productIds);
      const productName = productById.get(productId)?.name ?? 'Illustrative item';

      if (outcome.action === 'added') {
        emitFeedback(
          writeResult.storageAvailable ? 'success' : 'warning',
          'Saved to Wishlist',
          writeResult.storageAvailable
            ? `${productName} was saved to your local browser wishlist.`
            : `${productName} was saved for this session only (browser storage unavailable).`,
          productId,
        );
      } else {
        emitFeedback(
          writeResult.storageAvailable ? 'info' : 'warning',
          'Removed from Wishlist',
          writeResult.storageAvailable
            ? `${productName} was removed from your local wishlist.`
            : `${productName} was removed for this session only (browser storage unavailable).`,
          productId,
        );
      }
      return outcome.action;
    },
    [emitFeedback, persistIds, productById, productIds, validProductIds],
  );

  const clearWishlist = useCallback(() => {
    const empty = clearWishlistProducts();
    setProductIds(empty);
    const writeResult = persistIds(empty);
    emitFeedback(
      writeResult.storageAvailable ? 'info' : 'warning',
      'Wishlist Cleared',
      writeResult.storageAvailable
        ? 'All saved illustrative items were cleared from this browser.'
        : 'Saved items were cleared for this session (browser storage unavailable).',
    );
  }, [emitFeedback, persistIds]);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const savedProducts = useMemo(
    () => resolveWishlistProducts(productIds, catalogue).products,
    [catalogue, productIds],
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      productIds,
      savedProducts,
      count: savedProducts.length,
      isHydrated,
      storageAvailable,
      feedback,
      isSaved,
      addProduct,
      removeProduct,
      toggleProduct,
      clearWishlist,
      dismissFeedback,
    }),
    [
      productIds,
      savedProducts,
      isHydrated,
      storageAvailable,
      feedback,
      isSaved,
      addProduct,
      removeProduct,
      toggleProduct,
      clearWishlist,
      dismissFeedback,
    ],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  return useContext(WishlistContext);
}
