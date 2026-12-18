import type { ReactNode } from 'react';
import { cx } from '../../utils/class-names';
import { Heading, Text } from '../typography/Typography';
import styles from './Navigation.module.css';

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

export interface BreadcrumbsProps {
  readonly items: ReadonlyArray<BreadcrumbItem>;
  readonly ariaLabel?: string;
  readonly renderLink?: (item: BreadcrumbItem, className: string) => ReactNode;
}

export function Breadcrumbs({ items, ariaLabel = 'Breadcrumb', renderLink }: BreadcrumbsProps) {
  return (
    <nav aria-label={ariaLabel}>
      <ol className={styles.breadcrumbsList}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.breadcrumbItem}>
              {index > 0 ? (
                <span className={styles.breadcrumbSeparator} aria-hidden="true">
                  /
                </span>
              ) : null}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? styles.breadcrumbCurrent : styles.breadcrumbLink}
                >
                  {item.label}
                </span>
              ) : renderLink ? (
                renderLink(item, styles.breadcrumbLink ?? '')
              ) : (
                <a href={item.href} className={styles.breadcrumbLink}>
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface PageTitleBarProps {
  readonly title: string;
  readonly description?: string;
  readonly eyebrow?: ReactNode;
  readonly breadcrumbs?: ReadonlyArray<BreadcrumbItem>;
  readonly breadcrumbAriaLabel?: string;
  readonly renderBreadcrumbLink?: (item: BreadcrumbItem, className: string) => ReactNode;
  readonly actions?: ReactNode;
  readonly compact?: boolean;
  readonly headingId?: string;
}

export function PageTitleBar({
  title,
  description,
  eyebrow,
  breadcrumbs,
  breadcrumbAriaLabel,
  renderBreadcrumbLink,
  actions,
  compact = false,
  headingId,
}: PageTitleBarProps) {
  return (
    <header className={cx(styles.pageTitleBar, compact && styles.pageTitleBarCompact)}>
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <Breadcrumbs
          items={breadcrumbs}
          ariaLabel={breadcrumbAriaLabel}
          renderLink={renderBreadcrumbLink}
        />
      ) : null}
      <div className={styles.pageTitleRow}>
        <div className={styles.pageTitleMain}>
          {eyebrow ? <div className={styles.pageTitleEyebrow}>{eyebrow}</div> : null}
          <Heading level={1} size={compact ? 'h1' : 'h2'} id={headingId}>
            {title}
          </Heading>
          {description ? <Text variant="muted">{description}</Text> : null}
        </div>
        {actions ? <div className={styles.pageTitleActions}>{actions}</div> : null}
      </div>
    </header>
  );
}
