import { EmptyState, Surface } from '@commercex/ui';
import type { ReactNode } from 'react';
import type { DemoProduct } from '../../data/catalogue';
import styles from './Catalogue.module.css';
import { ProductCard } from './ProductCard';

export interface ProductGridProps {
  readonly products: ReadonlyArray<DemoProduct>;
  readonly columns?: 3 | 4;
  readonly emptyTitle?: string;
  readonly emptyDescription?: string;
  readonly emptyAction?: ReactNode;
}

export function ProductGrid({
  products,
  columns = 3,
  emptyTitle = 'No Matching Illustrative Products',
  emptyDescription = 'Try clearing one or more filters or broadening your search term.',
  emptyAction,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <Surface variant="outlined" padding="lg">
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      </Surface>
    );
  }

  const gridClass = columns === 4 ? styles.productGridFour : styles.productGrid;
  const imageSizes =
    columns === 4
      ? '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'
      : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';

  return (
    <div className={gridClass}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} sizes={imageSizes} />
      ))}
    </div>
  );
}
