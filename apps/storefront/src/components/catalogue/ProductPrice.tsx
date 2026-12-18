import { Text } from '@commercex/ui';
import { formatMinorUnitsUsd, formatSamplePrice } from '../../lib/catalogue';
import styles from './Catalogue.module.css';

export interface ProductPriceProps {
  readonly samplePriceMinorUnits: number;
  readonly sampleCompareAtMinorUnits?: number;
}

export function ProductPrice({
  samplePriceMinorUnits,
  sampleCompareAtMinorUnits,
}: ProductPriceProps) {
  const showCompare =
    sampleCompareAtMinorUnits !== undefined && sampleCompareAtMinorUnits > samplePriceMinorUnits;

  return (
    <div className={styles.priceRow}>
      <span className={styles.samplePriceValue}>{formatSamplePrice(samplePriceMinorUnits)}</span>
      {showCompare ? (
        <span className={styles.sampleComparePrice}>
          <span aria-hidden="true">{formatMinorUnitsUsd(sampleCompareAtMinorUnits)}</span>
          <Text variant="muted" as="span">
            {' '}
            (Illustrative compare-at)
          </Text>
        </span>
      ) : null}
    </div>
  );
}
