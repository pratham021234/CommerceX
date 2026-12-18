import { Container, Stack, Text } from '@commercex/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { STOREFRONT_FOOTER_GROUPS } from '../navigation/routes';
import { CartProvider } from './cart/CartProvider';
import { AnnouncementBar } from './homepage/AnnouncementBar';
import { StorefrontHeader } from './StorefrontHeader';
import styles from './StorefrontShell.module.css';
import { WishlistProvider } from './wishlist/WishlistProvider';

export function StorefrontFooter() {
  return (
    <footer className={styles.footer}>
      <Container size="lg" className={styles.footerInner}>
        <Stack gap="lg">
          <div className={styles.footerGrid}>
            <Stack gap="xs" className={styles.footerBrandCol}>
              <Text variant="sm" className={styles.footerBrandTitle}>
                CommerceX — Customer Storefront
              </Text>
              <Text variant="muted">
                Independently developed B2C commerce engineering platform. Not an official
                Salesforce B2C Commerce product.
              </Text>
            </Stack>

            {STOREFRONT_FOOTER_GROUPS.map((group) => (
              <nav key={group.id} aria-label={group.title} className={styles.footerGroup}>
                <h2 className={styles.footerHeading}>{group.title}</h2>
                <ul className={styles.footerList}>
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <Link href={item.href} className={styles.footerLink}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className={styles.footerBottomBar}>
            <Text variant="muted">
              &copy; {new Date().getFullYear()} CommerceX. Independent retail engineering showcase —
              all products and sample prices are illustrative only.
            </Text>
          </div>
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
    <WishlistProvider>
      <CartProvider>
        <div className={styles.shell}>
          <a className={styles.skipLink} href="#main-content">
            Skip to main content
          </a>
          <AnnouncementBar />
          <StorefrontHeader />
          <main id="main-content" className={styles.main}>
            <Container size="lg">{children}</Container>
          </main>
          <StorefrontFooter />
        </div>
      </CartProvider>
    </WishlistProvider>
  );
}
