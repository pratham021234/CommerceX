import { Heading, Text } from '@commercex/ui';
import Image from 'next/image';
import Link from 'next/link';
import type { HomepageEditorialContent } from '../../data/homepage';
import styles from './Homepage.module.css';

export interface EditorialFeatureProps {
  readonly content: HomepageEditorialContent;
}

export function EditorialFeature({ content }: EditorialFeatureProps) {
  return (
    <section aria-labelledby="editorial-feature-heading">
      <div className={styles.editorialBand}>
        <div className={styles.editorialMedia}>
          <Image
            src={content.imageSrc}
            alt={content.imageAlt}
            width={960}
            height={720}
            sizes="(max-width: 1024px) 100vw, 45vw"
            className={styles.coverImage}
          />
        </div>

        <div className={styles.editorialContent}>
          <span className={styles.eyebrowTerracotta}>{content.eyebrow}</span>
          <Heading level={2} size="h2" id="editorial-feature-heading">
            {content.headline}
          </Heading>
          <Text variant="body">{content.description}</Text>
          <div>
            <Link href={content.cta.href} className={styles.ctaTerracotta}>
              {content.cta.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
