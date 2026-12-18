import Image from 'next/image';
import type { DemoProductImage } from '../../data/catalogue';
import styles from './Catalogue.module.css';

export interface ProductImageProps {
  readonly image: DemoProductImage;
  readonly sizes?: string;
  readonly preload?: boolean;
}

export function ProductImage({
  image,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  preload = false,
}: ProductImageProps) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={800}
      height={1000}
      preload={preload}
      sizes={sizes}
      className={styles.productMediaImg}
    />
  );
}
