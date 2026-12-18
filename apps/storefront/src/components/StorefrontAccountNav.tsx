'use client';

import { isRouteActive } from '@commercex/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { STOREFRONT_ACCOUNT_NAV } from '../navigation/routes';
import styles from './StorefrontShell.module.css';

export function StorefrontAccountNav() {
  const pathname = usePathname() ?? '/account';

  return (
    <aside className={styles.accountSidebar} aria-label="Customer account sections">
      <nav aria-label="Customer account navigation">
        <ul className={styles.accountNavList}>
          {STOREFRONT_ACCOUNT_NAV.map((item) => {
            const active = isRouteActive(pathname, item.href, item.matchMode);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={active ? styles.accountNavLinkActive : styles.accountNavLink}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
