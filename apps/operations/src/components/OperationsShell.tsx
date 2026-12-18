import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './OperationsShell.module.css';

export interface OperationsShellProps {
  readonly children: ReactNode;
}

const PLANNED_SECTIONS = [
  'Overview',
  'Catalogue & Categories',
  'Pricing & Promotions',
  'Inventory',
  'Orders & Returns',
  'Customers',
  'Users, RBAC & Audit',
] as const;

export function OperationsShell({ children }: OperationsShellProps) {
  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href="#ops-main">
        Skip to workspace
      </a>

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

      <div className={styles.contentColumn}>
        <header className={styles.topHeader}>
          <span className={styles.headerTitle}>CommerceX — Operations Console</span>
          <span className={styles.headerBadge}>Shell Only (Independent — Not SFCC BM)</span>
        </header>
        <main id="ops-main" className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}
