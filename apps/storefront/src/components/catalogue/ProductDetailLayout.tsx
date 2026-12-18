import { Breadcrumbs, Divider, Stack, type BreadcrumbItem } from '@commercex/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './Catalogue.module.css';

export interface ProductDetailLayoutProps {
  readonly breadcrumbs: ReadonlyArray<BreadcrumbItem>;
  readonly gallery: ReactNode;
  readonly information: ReactNode;
  readonly relatedProducts: ReactNode;
}

export function ProductDetailLayout({
  breadcrumbs,
  gallery,
  information,
  relatedProducts,
}: ProductDetailLayoutProps) {
  return (
    <Stack gap="xl">
      <Breadcrumbs
        items={breadcrumbs}
        renderLink={(item, className) => (
          <Link href={item.href ?? '/'} className={className}>
            {item.label}
          </Link>
        )}
      />

      <section className={styles.pdpLayout} aria-label="Product overview and options">
        {gallery}
        {information}
      </section>

      <Divider />

      {relatedProducts}
    </Stack>
  );
}
