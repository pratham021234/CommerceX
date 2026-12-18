'use client';

import { Button, EmptyState, Inline, Surface, Text } from '@commercex/ui';
import Image from 'next/image';
import { useRef, useState, type KeyboardEvent } from 'react';
import type { DemoProductImage } from '../../data/catalogue';
import { selectGalleryImageIndex, stepGalleryImageIndex } from '../../lib/catalogue';
import styles from './Catalogue.module.css';
import { ProductLightbox } from './ProductLightbox';

export interface ProductGalleryProps {
  readonly productName: string;
  readonly images: ReadonlyArray<DemoProductImage>;
}

export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (images.length === 0) {
    return (
      <div className={styles.galleryRoot} role="region" aria-label={`${productName} image gallery`}>
        <Surface variant="outlined" padding="lg">
          <EmptyState
            title="No Product Imagery Available"
            description="Illustrative gallery imagery is not attached to this demonstration item."
          />
        </Surface>
      </div>
    );
  }

  const safeIndex = selectGalleryImageIndex(activeIndex, images.length);
  const activeImage = images[safeIndex];
  const hasMultiple = images.length > 1;

  if (!activeImage) {
    return null;
  }

  const selectAndFocusThumbnail = (nextIndex: number) => {
    setActiveIndex(nextIndex);
    thumbnailRefs.current[nextIndex]?.focus();
  };

  const handleThumbnailKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!hasMultiple) {
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectAndFocusThumbnail(stepGalleryImageIndex(index, images.length, 1));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectAndFocusThumbnail(stepGalleryImageIndex(index, images.length, -1));
    }
  };

  return (
    <div className={styles.galleryRoot} role="region" aria-label={`${productName} image gallery`}>
      <div className={styles.galleryMainFrame}>
        <button
          type="button"
          className={styles.galleryMainTrigger}
          aria-label={`Open full-size image lightbox for ${productName} (image ${String(safeIndex + 1)} of ${String(images.length)})`}
          onClick={() => setLightboxOpen(true)}
        >
          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            width={960}
            height={1200}
            preload
            sizes="(max-width: 1024px) 100vw, 52vw"
            className={styles.productMediaImg}
          />
          <span className={styles.galleryEnlargeTag} aria-hidden="true">
            Enlarge image
          </span>
        </button>
      </div>

      <div className={styles.galleryControlsBar}>
        <Text variant="sm">
          Image {String(safeIndex + 1)} of {String(images.length)}: {activeImage.caption}
        </Text>
        {hasMultiple ? (
          <Inline gap="xs">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Previous image"
              onClick={() => setActiveIndex(stepGalleryImageIndex(safeIndex, images.length, -1))}
            >
              ← Prev
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Next image"
              onClick={() => setActiveIndex(stepGalleryImageIndex(safeIndex, images.length, 1))}
            >
              Next →
            </Button>
          </Inline>
        ) : null}
      </div>

      {hasMultiple ? (
        <div className={styles.thumbnailList} role="group" aria-label="Select product image view">
          {images.map((image, index) => {
            const isSelected = index === safeIndex;
            return (
              <button
                key={image.id}
                ref={(el) => {
                  thumbnailRefs.current[index] = el;
                }}
                type="button"
                aria-pressed={isSelected}
                aria-label={`View image ${String(index + 1)} of ${String(images.length)}: ${image.caption}`}
                className={isSelected ? styles.thumbnailButtonActive : styles.thumbnailButton}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleThumbnailKeyDown(event, index)}
              >
                <Image
                  src={image.src}
                  alt=""
                  width={240}
                  height={300}
                  sizes="120px"
                  className={styles.productMediaImg}
                />
              </button>
            );
          })}
        </div>
      ) : null}

      <ProductLightbox
        open={lightboxOpen}
        productName={productName}
        images={images}
        activeIndex={safeIndex}
        onSelectIndex={setActiveIndex}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
