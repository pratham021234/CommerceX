import { Badge, Container, Inline, Stack, Text } from '@commercex/ui';
import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './StorefrontShell.module.css';

const PLANNED_NAV_ITEMS = ['Categories', 'Search', 'Cart', 'Account'] as const;

export function StorefrontHeader() {
  return (
    <header className={styles.header}>
      <Container size="lg" className={styles.headerInner}>
        <Inline gap="md" align="center">
          <Link href="/" className={styles.brand}>
            <span className={styles.brandTitle}>CommerceX</span>
            <span className={styles.brandSubtitle}>Customer Storefront</span>
          </Link>
        </Inline>
        <nav aria-label="Storefront navigation">
          <ul className={styles.navList}>
            <li>
              <Link href="/" className={styles.navLink}>
                Home
              </Link>
            </li>
            {PLANNED_NAV_ITEMS.map((item) => (
              <li key={item}>
                <span className={styles.navPlaceholder} aria-disabled="true">
                  {item}
                </span>
              </li>
            ))}
            <li>
              <Badge tone="neutral" size="sm">
                Design Foundation
              </Badge>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}

export function StorefrontFooter() {
  return (
    <footer className={styles.footer}>
      <Container size="lg" className={styles.footerInner}>
        <Stack gap="xs">
          <Text variant="sm">CommerceX — Customer Storefront</Text>
          <Text variant="muted">
            Independently developed B2C commerce engineering platform. Not an official Salesforce
            B2C Commerce product.
          </Text>
        </Stack>
      </Container>
    </footer>
  );
}

export interface StorefrontSectionProps {
  readonly children: ReactNode;
  readonly ariaLabelledBy?: string;
}

export function StorefrontSection({ children, ariaLabelledBy }: StorefrontSectionProps) {
  return (
    <section aria-labelledby={ariaLabelledBy} className={styles.section}>
      {children}
    </section>
  );
}

export interface StorefrontShellProps {
  readonly children: ReactNode;
}

export function StorefrontShell({ children }: StorefrontShellProps) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">
        Skip to main content
      </a>
      <StorefrontHeader />
      <main id="main-content" className={styles.main}>
        <Container size="lg">{children}</Container>
      </main>
      <StorefrontFooter />
    </div>
  );
}
