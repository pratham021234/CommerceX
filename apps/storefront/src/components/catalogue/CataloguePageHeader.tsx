import { Badge, PageTitleBar, Text, resolveBreadcrumbs } from '@commercex/ui';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { DemoCategory } from '../../data/catalogue';
import { STOREFRONT_BREADCRUMB_RULES } from '../../navigation/routes';
import styles from './Catalogue.module.css';

export interface CataloguePageHeaderProps {
  readonly title: string;
  readonly description: string;
  readonly pathname: string;
  readonly dynamicLabels?: Readonly<Record<string, string>>;
  readonly eyebrow?: string;
  readonly actions?: ReactNode;
  readonly categoryBanner?: DemoCategory;
}

export function CataloguePageHeader({
  title,
  description,
  pathname,
  dynamicLabels,
  eyebrow = 'Illustrative Demo Catalogue',
  actions,
  categoryBanner,
}: CataloguePageHeaderProps) {
  const breadcrumbs = resolveBreadcrumbs(pathname, STOREFRONT_BREADCRUMB_RULES, {
    rootLabel: 'Home',
    rootHref: '/',
    dynamicLabels,
  });

  return (
    <div className={styles.catalogueShell}>
      <PageTitleBar
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        renderBreadcrumbLink={(item, className) => (
          <Link href={item.href ?? '/'} className={className}>
            {item.label}
          </Link>
        )}
        eyebrow={
          <Badge tone="info" size="sm">
            {eyebrow}
          </Badge>
        }
        actions={actions}
      />

      {categoryBanner ? (
        <section className={styles.categoryBanner} aria-label={`${categoryBanner.name} overview`}>
          <div className={styles.categoryBannerBody}>
            <Badge tone="neutral" size="sm">
              Department Preview
            </Badge>
            <Text variant="body">{categoryBanner.bannerSummary}</Text>
            <Text variant="muted">
              Sample merchandising view only — pricing, variants, and availability are illustrative.
            </Text>
          </div>
          <div className={styles.categoryBannerMedia}>
            <Image
              src={categoryBanner.imageSrc}
              alt={categoryBanner.imageAlt}
              width={960}
              height={600}
              preload
              sizes="(max-width: 820px) 100vw, 42vw"
              className={styles.bannerCoverImage}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
