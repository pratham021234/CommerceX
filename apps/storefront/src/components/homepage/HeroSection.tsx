import { Heading, Text } from '@commercex/ui';
import Image from 'next/image';
import Link from 'next/link';
import type { HomepageHeroContent } from '../../data/homepage';
import styles from './Homepage.module.css';

export interface HeroSectionProps {
  readonly content: HomepageHeroContent;
}

export function HeroSection({ content }: HeroSectionProps) {
  return (
    <section aria-labelledby="hero-heading">
      <div className={styles.heroGrid}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrowTerracotta}>{content.eyebrow}</span>
          <Heading level={1} size="display" id="hero-heading">
            {content.headline}
          </Heading>
          <Text variant="body-lg">{content.description}</Text>
          <div className={styles.heroCtaGroup}>
            <Link href={content.primaryCta.href} className={styles.ctaPrimary}>
              {content.primaryCta.label}
            </Link>
            <Link href={content.secondaryCta.href} className={styles.ctaSecondary}>
              {content.secondaryCta.label}
            </Link>
          </div>
        </div>

        <div className={styles.heroMedia}>
          <Image
            src={content.imageSrc}
            alt={content.imageAlt}
            width={content.imageWidth}
            height={content.imageHeight}
            preload
            sizes="(max-width: 1024px) 100vw, 52vw"
            className={styles.coverImage}
          />
        </div>
      </div>
    </section>
  );
}
