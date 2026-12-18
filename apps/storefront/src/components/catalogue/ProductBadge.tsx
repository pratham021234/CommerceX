import { Badge, type BadgeProps } from '@commercex/ui';
import type { DemoProductBadge } from '../../data/catalogue';

const BADGE_TONE_MAP: Readonly<Record<DemoProductBadge, NonNullable<BadgeProps['tone']>>> = {
  Featured: 'info',
  'New Arrival': 'success',
  'Material Study': 'neutral',
};

export interface ProductBadgeProps {
  readonly label?: DemoProductBadge | 'Illustrative Item';
}

export function ProductBadge({ label }: ProductBadgeProps) {
  if (!label) {
    return null;
  }
  const tone = label === 'Illustrative Item' ? 'neutral' : BADGE_TONE_MAP[label];
  return (
    <Badge tone={tone} size="sm">
      {label}
    </Badge>
  );
}
