'use client';

import { Button, Dialog, Inline, Text } from '@commercex/ui';
import Image from 'next/image';
import type { KeyboardEvent } from 'react';
import type { DemoProductImage } from '../../data/catalogue';
import { selectGalleryImageIndex, stepGalleryImageIndex } from '../../lib/catalogue';
import styles from './Catalogue.module.css';

export interface ProductLightboxProps {
  readonly open: boolean;
  readonly productName: string;
  readonly images: ReadonlyArray<DemoProductImage>;
  readonly activeIndex: number;
  readonly onSelectIndex: (index: number) => void;
  readonly onClose: () => void;
}

export function ProductLightbox({
  open,
  productName,
  images,
  activeIndex,
  onSelectIndex,
  onClose,
}: ProductLightboxProps) {
  const safeIndex = selectGalleryImageIndex(activeIndex, images.length);
  const activeImage = images[safeIndex];

  if (!activeImage) {
    return null;
  }

  const hasMultiple = images.length > 1;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultiple) {
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onSelectIndex(stepGalleryImageIndex(safeIndex, images.length, 1));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onSelectIndex(stepGalleryImageIndex(safeIndex, images.length, -1));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={`${productName} — Enlarged View`}
      description={`Image ${String(safeIndex + 1)} of ${String(images.length)}: ${activeImage.caption}`}
      footer={
        <Inline gap="sm" justify="between">
          {hasMultiple ? (
            <Inline gap="sm">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Previous image in lightbox"
                onClick={() => onSelectIndex(stepGalleryImageIndex(safeIndex, images.length, -1))}
              >
                ← Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Next image in lightbox"
                onClick={() => onSelectIndex(stepGalleryImageIndex(safeIndex, images.length, 1))}
              >
                Next →
              </Button>
            </Inline>
          ) : (
            <span />
          )}
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close Lightbox
          </Button>
        </Inline>
      }
    >
      <div className={styles.lightboxBody} onKeyDown={handleKeyDown}>
        <div className={styles.lightboxFrame}>
          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            width={1200}
            height={1500}
            sizes="(max-width: 768px) 92vw, 720px"
            className={styles.lightboxImage}
          />
        </div>
        <Text variant="muted">{activeImage.alt}</Text>
      </div>
    </Dialog>
  );
}
