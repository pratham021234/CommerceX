import { Inline, PageTitleBar, type BreadcrumbItem } from '@commercex/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { OperationsWorkspaceFrame } from './OperationsWorkspaceFrame';
import styles from './OperationsShell.module.css';

export interface OperationsPageHeaderProps {
  readonly title: string;
  readonly description?: string;
  readonly breadcrumbs?: ReadonlyArray<BreadcrumbItem>;
  readonly eyebrow?: ReactNode;
  readonly actions?: ReactNode;
}

export function OperationsPageHeader({
  title,
  description,
  breadcrumbs,
  eyebrow,
  actions,
}: OperationsPageHeaderProps) {
  return (
    <PageTitleBar
      compact
      title={title}
      description={description}
      breadcrumbs={breadcrumbs}
      breadcrumbAriaLabel="Operations breadcrumb"
      renderBreadcrumbLink={(item, className) => (
        <Link href={item.href ?? '/'} className={className}>
          {item.label}
        </Link>
      )}
      eyebrow={eyebrow}
      actions={actions}
    />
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
  readonly secondaryPanel?: ReactNode;
}

export function OperationsDataWorkspace({
  children,
  secondaryPanel,
}: OperationsDataWorkspaceProps) {
  if (!secondaryPanel) {
    return <div className={styles.dataWorkspace}>{children}</div>;
  }

  return (
    <div className={styles.splitWorkspace}>
      <div className={styles.dataWorkspace}>{children}</div>
      <aside className={styles.secondaryPanel} aria-label="Secondary details panel">
        {secondaryPanel}
      </aside>
    </div>
  );
}

export interface OperationsShellProps {
  readonly children: ReactNode;
}

export function OperationsShell({ children }: OperationsShellProps) {
  return <OperationsWorkspaceFrame>{children}</OperationsWorkspaceFrame>;
}
