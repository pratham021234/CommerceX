import { Text } from '@commercex/ui';

export interface ProductResultsSummaryProps {
  readonly totalItems: number;
  readonly query?: string;
}

export function ProductResultsSummary({ totalItems, query }: ProductResultsSummaryProps) {
  const noun = totalItems === 1 ? 'illustrative item' : 'illustrative items';
  const suffix = query ? ` matching "${query}"` : '';

  return (
    <div aria-live="polite" aria-atomic="true">
      <Text variant="sm">
        Showing <strong>{String(totalItems)}</strong> {noun}
        {suffix} (local demo data)
      </Text>
    </div>
  );
}
