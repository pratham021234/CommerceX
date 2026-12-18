import { Badge, Heading, Text } from '@commercex/ui';
import Image from 'next/image';
import Link from 'next/link';
import type { DemoCategoryItem } from '../../data/homepage';
import styles from './Homepage.module.css';

export interface CategoryCardProps {
  readonly category: DemoCategoryItem;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link href={category.href} className={styles.cardLink}>
      <div className={styles.categoryMedia}>
        <Image
          src={category.imageSrc}
          alt={category.imageAlt}
          width={800}
          height={600}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className={styles.cardImageZoom}
        />
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardMetaGroup}>
          <Badge tone="neutral" size="sm">
            Illustrative Category
          </Badge>
          <Heading level={3} size="h4">
            {category.name}
          </Heading>
          <Text variant="sm">{category.description}</Text>
        </div>
        <span className={styles.cardActionHint}>View {category.name} route →</span>
      </div>
    </Link>
  );
}
