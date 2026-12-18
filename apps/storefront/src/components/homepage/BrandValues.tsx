import { Heading, Stack, Text } from '@commercex/ui';
import type { BrandValueItem } from '../../data/homepage';
import styles from './Homepage.module.css';

export interface BrandValuesProps {
  readonly values: ReadonlyArray<BrandValueItem>;
}

export function BrandValues({ values }: BrandValuesProps) {
  return (
    <section aria-labelledby="brand-values-heading">
      <Stack gap="lg">
        <div className={styles.sectionHeaderText}>
          <span className={styles.eyebrowTerracotta}>Experience Principles</span>
          <Heading level={2} size="h2" id="brand-values-heading">
            Designed for clarity at every step
          </Heading>
        </div>

        <div className={styles.valuesGrid}>
          {values.map((item) => (
            <article key={item.id} className={styles.valueCard}>
              <div className={styles.valueAccentRule} aria-hidden="true" />
              <Heading level={3} size="h4">
                {item.title}
              </Heading>
              <Text variant="sm">{item.description}</Text>
            </article>
          ))}
        </div>
      </Stack>
    </section>
  );
}
