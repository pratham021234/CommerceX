import { Heading, Text } from '@commercex/ui';
import Image from 'next/image';
import Link from 'next/link';
import type { DemoProductItem } from '../../data/homepage';
import styles from './Homepage.module.css';

export interface ProductCardProps {
  readonly product: DemoProductItem;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={product.href} className={styles.cardLink}>
      <div className={styles.productMedia}>
        <Image
          src={product.imageSrc}
          alt={product.imageAlt}
          width={800}
          height={1000}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className={styles.cardImageZoom}
        />
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardMetaGroup}>
          <Text variant="muted">{product.categoryLabel}</Text>
          <Heading level={3} size="h4">
            {product.name}
          </Heading>
          <Text variant="sm">{product.materialNote}</Text>
        </div>
        <span className={styles.samplePrice}>{product.samplePriceDisplay}</span>
      </div>
    </Link>
  );
}
