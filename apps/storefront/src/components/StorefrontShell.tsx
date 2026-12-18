import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './StorefrontShell.module.css';

export interface StorefrontShellProps {
  readonly children: ReactNode;
}

export function StorefrontShell({ children }: StorefrontShellProps) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">
        Skip to main content
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand}>
            <span className={styles.brandTitle}>CommerceX</span>
            <span className={styles.brandSubtitle}>Customer Storefront</span>
          </Link>
          <span className={styles.envBadge}>Application Shell (Phase 1, Step 1.1)</span>
        </div>
      </header>
      <main id="main-content" className={styles.main}>
        {children}
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.footerText}>
            CommerceX — Independently developed B2C commerce engineering platform. Not an official
            Salesforce B2C Commerce product.
          </p>
        </div>
      </footer>
    </div>
  );
}
