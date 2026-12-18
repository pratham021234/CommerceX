import { Heading, Stack, Text } from '@commercex/ui';
import Link from 'next/link';
import type { DemoCategoryItem } from '../../data/homepage';
import { CategoryCard } from './CategoryCard';
import styles from './Homepage.module.css';

export interface CategoryGridProps {
  readonly categories: ReadonlyArray<DemoCategoryItem>;
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <section aria-labelledby="category-discovery-heading">
      <Stack gap="lg">
        <div className={styles.sectionHeaderRow}>
          <div className={styles.sectionHeaderText}>
            <span className={styles.eyebrowTerracotta}>Category Discovery</span>
            <Heading level={2} size="h2" id="category-discovery-heading">
              Browse by department
            </Heading>
            <Text variant="muted">
              Curated illustrative category cards linking to dynamic Storefront collection routes.
            </Text>
          </div>
          <Link href="/shop" className={styles.sectionLink}>
            View all departments
          </Link>
        </div>

        <div className={styles.cardGridFour}>
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </Stack>
    </section>
  );
}
