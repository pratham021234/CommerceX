'use client';

import { Alert, Button, Inline, Text } from '@commercex/ui';
import Link from 'next/link';
import { getValidCatalogueProductIdSet, isValidWishlistProductId } from '../../lib/wishlist';
import styles from './Wishlist.module.css';
import { WishlistIcon } from './WishlistIcon';
import { useWishlist } from './WishlistProvider';

const VALID_CATALOGUE_IDS = getValidCatalogueProductIdSet();

export interface WishlistToggleButtonProps {
  readonly productId: string;
  readonly productName: string;
  readonly variant?: 'icon' | 'button';
  readonly showFeedback?: boolean;
}

export function WishlistToggleButton({
  productId,
  productName,
  variant = 'icon',
  showFeedback = false,
}: WishlistToggleButtonProps) {
  const { isSaved, toggleProduct, feedback, dismissFeedback, storageAvailable } = useWishlist();

  const isCatalogueItem = isValidWishlistProductId(productId, VALID_CATALOGUE_IDS);
  const saved = isSaved(productId);

  const actionLabel = !isCatalogueItem
    ? `${productName} cannot be saved (unavailable in demo catalogue)`
    : saved
      ? `Remove ${productName} from wishlist`
      : `Save ${productName} to wishlist`;

  const handleClick = () => {
    if (!isCatalogueItem) {
      return;
    }
    toggleProduct(productId);
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        disabled={!isCatalogueItem}
        aria-pressed={saved}
        aria-label={actionLabel}
        className={saved ? styles.cardWishlistButtonSaved : styles.cardWishlistButton}
        onClick={handleClick}
      >
        <WishlistIcon filled={saved} />
      </button>
    );
  }

  const showThisFeedback = showFeedback && feedback?.productId === productId;

  return (
    <div className={styles.pdpWishlistBlock}>
      <div className={styles.pdpWishlistButtonRow}>
        <Button
          type="button"
          variant={saved ? 'secondary' : 'outline'}
          size="md"
          disabled={!isCatalogueItem}
          aria-pressed={saved}
          onClick={handleClick}
        >
          <Inline gap="xs" align="center">
            <WishlistIcon filled={saved} />
            <span>{saved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
          </Inline>
        </Button>

        <Link href="/wishlist" className={styles.pdpWishlistNote}>
          View local wishlist
        </Link>
      </div>

      <Text variant="muted" className={styles.pdpWishlistNote}>
        Saves this product at the product level in this browser only—size or color choices are not
        reserved.
      </Text>

      {!storageAvailable ? (
        <Alert tone="warning" title="Browser Storage Unavailable">
          Local storage appears blocked in this browser. Wishlist changes apply to this open view
          only.
        </Alert>
      ) : null}

      {showThisFeedback ? (
        <Alert tone={feedback.tone} title={feedback.title}>
          <Inline gap="sm" justify="between" align="center">
            <span>{feedback.message}</span>
            <Button type="button" variant="ghost" size="sm" onClick={dismissFeedback}>
              Dismiss
            </Button>
          </Inline>
        </Alert>
      ) : null}
    </div>
  );
}
