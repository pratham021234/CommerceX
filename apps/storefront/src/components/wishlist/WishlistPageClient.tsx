'use client';

import { Alert, Button, Dialog, EmptyState, Inline, Stack, Surface, Text } from '@commercex/ui';
import Link from 'next/link';
import { useState } from 'react';
import { ProductCard } from '../catalogue/ProductCard';
import catalogueStyles from '../catalogue/Catalogue.module.css';
import styles from './Wishlist.module.css';
import { useWishlist } from './WishlistProvider';

export function WishlistPageClient() {
  const {
    savedProducts,
    count,
    isHydrated,
    storageAvailable,
    feedback,
    removeProduct,
    clearWishlist,
    dismissFeedback,
  } = useWishlist();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const countLabel =
    count === 1 ? '1 illustrative item saved' : `${String(count)} illustrative items saved`;

  return (
    <Stack gap="lg">
      <div className={styles.wishlistHeaderMeta}>
        <Stack gap="xs">
          <Text variant="sm" aria-live="polite">
            <strong>{isHydrated ? countLabel : '0 illustrative items saved'}</strong>
          </Text>
          <Text variant="muted">
            Saved locally in this browser (<code>commercex:wishlist:v1</code>) for demonstration
            only—not synced with a customer account or server database.
          </Text>
        </Stack>

        {isHydrated && count > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConfirmClearOpen(true)}
          >
            Clear Wishlist
          </Button>
        ) : null}
      </div>

      {!storageAvailable ? (
        <Alert tone="warning" title="Browser Storage Unavailable">
          Browser local storage is disabled or blocked. Saved items remain available only for this
          current view session.
        </Alert>
      ) : null}

      {feedback ? (
        <Alert tone={feedback.tone} title={feedback.title}>
          <Inline gap="sm" justify="between" align="center">
            <span>{feedback.message}</span>
            <Button type="button" variant="ghost" size="sm" onClick={dismissFeedback}>
              Dismiss
            </Button>
          </Inline>
        </Alert>
      ) : null}

      {count === 0 ? (
        <Surface variant="outlined" padding="lg">
          <EmptyState
            title="Your Wishlist Is Empty"
            description="Save illustrative items while browsing departments or product detail pages to revisit them here."
            action={
              <Link href="/shop" className={catalogueStyles.filterChip}>
                Browse Shop Catalogue
              </Link>
            }
          />
        </Surface>
      ) : (
        <div className={styles.wishlistGrid} aria-label="Saved products grid">
          {savedProducts.map((product) => (
            <div key={product.id} className={styles.wishlistItemFrame}>
              <ProductCard
                product={product}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <div className={styles.wishlistItemRemoveRow}>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${product.name} from wishlist`}
                  onClick={() => removeProduct(product.id)}
                >
                  Remove item
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        size="sm"
        title="Clear Saved Products?"
        description="This removes all locally saved illustrative products from this browser wishlist."
        footer={
          <Inline gap="sm" justify="end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmClearOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                clearWishlist();
                setConfirmClearOpen(false);
              }}
            >
              Clear All
            </Button>
          </Inline>
        }
      >
        <Text variant="sm">
          Currently holding {String(count)} saved {count === 1 ? 'item' : 'items'}. You can save
          items again anytime from the catalogue or product detail pages.
        </Text>
      </Dialog>
    </Stack>
  );
}
