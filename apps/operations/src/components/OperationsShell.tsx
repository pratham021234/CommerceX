import { Badge, Heading, Inline, Stack, Text } from '@commercex/ui';
import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './OperationsShell.module.css';

const PLANNED_SECTIONS = [
  'Overview',
  'Catalogue & Categories',
  'Pricing & Promotions',
  'Inventory',
  'Orders & Returns',
  'Customers',
  'Users, RBAC & Audit',
] as const;

export function OperationsSidebar() {
  return (
    <aside className={styles.sidebar} aria-label="Operations navigation">
      <div className={styles.sidebarBrand}>
        <Link href="/" className={styles.brandLink}>
          <span className={styles.brandName}>CommerceX</span>
          <span className={styles.brandRole}>Operations Console</span>
        </Link>
      </div>
      <nav aria-label="Planned operations modules">
        <ul className={styles.navList}>
          {PLANNED_SECTIONS.map((label, index) => (
            <li key={label} className={styles.navItem}>
              {index === 0 ? (
                <Link href="/" className={styles.navLinkActive}>
                  {label}
                </Link>
              ) : (
                <span className={styles.navPlaceholder} aria-disabled="true">
                  {label} (Planned)
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export function OperationsTopbar() {
  return (
    <header className={styles.topbar}>
      <span className={styles.topbarTitle}>CommerceX — Operations Console</span>
      <Inline gap="sm">
        <Badge tone="info" size="sm">
          Independent Console (Not SFCC BM)
        </Badge>
      </Inline>
    </header>
  );
}

export interface OperationsPageHeaderProps {
  readonly title: string;
  readonly description?: string;
  readonly actions?: ReactNode;
}

export function OperationsPageHeader({ title, description, actions }: OperationsPageHeaderProps) {
  return (
    <div className={styles.pageHeader}>
      <Inline justify="between" align="start" gap="md">
        <Stack gap="xs">
          <Heading level={1} size="h1">
            {title}
          </Heading>
          {description ? <Text variant="muted">{description}</Text> : null}
        </Stack>
        {actions ? <div>{actions}</div> : null}
      </Inline>
    </div>
  );
}

export interface OperationsToolbarProps {
  readonly filters?: ReactNode;
  readonly actions?: ReactNode;
}

export function OperationsToolbar({ filters, actions }: OperationsToolbarProps) {
  return (
    <div className={styles.toolbar} role="region" aria-label="Workspace controls">
      <div className={styles.filterBar}>{filters}</div>
      {actions ? (
        <Inline gap="sm" justify="end">
          {actions}
        </Inline>
      ) : null}
    </div>
  );
}

export interface OperationsDataWorkspaceProps {
  readonly children: ReactNode;
}

export function OperationsDataWorkspace({ children }: OperationsDataWorkspaceProps) {
  return <div className={styles.dataWorkspace}>{children}</div>;
}

export interface OperationsShellProps {
  readonly children: ReactNode;
}

export function OperationsShell({ children }: OperationsShellProps) {
  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href="#ops-main">
        Skip to workspace
      </a>
      <OperationsSidebar />
      <div className={styles.contentColumn}>
        <OperationsTopbar />
        <main id="ops-main" className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}
