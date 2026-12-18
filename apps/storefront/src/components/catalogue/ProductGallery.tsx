'use client';

import { Text } from '@commercex/ui';
import Image from 'next/image';
import { useState, type KeyboardEvent } from 'react';
import type { DemoProductImage } from '../../data/catalogue';
import { selectGalleryImageIndex } from '../../lib/catalogue';
import styles from './Catalogue.module.css';

export interface ProductGalleryProps {
  readonly productName: string;
  readonly images: ReadonlyArray<DemoProductImage>;
}

export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = selectGalleryImageIndex(activeIndex, images.length);
  const activeImage = images[safeIndex];

  if (!activeImage) {
    return null;
  }

  const handleThumbnailKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActiveIndex(selectGalleryImageIndex((index + 1) % images.length, images.length));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveIndex(
        selectGalleryImageIndex((index - 1 + images.length) % images.length, images.length),
      );
    }
  };

  return (
    <div className={styles.galleryRoot} role="region" aria-label={`${productName} image gallery`}>
      <div className={styles.galleryMainFrame}>
        <Image
          src={activeImage.src}
          alt={activeImage.alt}
          width={960}
          height={1200}
          preload
          sizes="(max-width: 1024px) 100vw, 52vw"
          className={styles.productMediaImg}
        />
      </div>

      <div className={styles.galleryCaptionBar}>
        <Text variant="sm">
          Image {String(safeIndex + 1)} of {String(images.length)}: {activeImage.caption}
        </Text>
      </div>

      {images.length > 1 ? (
        <div className={styles.thumbnailList} role="group" aria-label="Select product image view">
          {images.map((image, index) => {
            const isSelected = index === safeIndex;
            return (
              <button
                key={image.id}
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
    </div>
  );
}
