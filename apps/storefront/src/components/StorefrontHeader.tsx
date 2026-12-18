'use client';

import { Container, Divider, Inline, isRouteActive, shouldCloseOnEscape } from '@commercex/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  STOREFRONT_CATEGORY_NAV,
  STOREFRONT_PRIMARY_NAV,
  STOREFRONT_UTILITY_NAV,
} from '../navigation/routes';
import { useCart } from './cart/CartProvider';
import styles from './StorefrontShell.module.css';
import { useWishlist } from './wishlist/WishlistProvider';

export function StorefrontHeader() {
  const pathname = usePathname() ?? '/';
  const { count: wishlistCount, isHydrated: isWishlistHydrated } = useWishlist();
  const { totalQuantity: cartTotalQuantity, isHydrated: isCartHydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const categoriesToggleRef = useRef<HTMLButtonElement>(null);

  const closeAllMenus = () => {
    setMobileOpen(false);
    setCategoriesOpen(false);
  };

  useEffect(() => {
    if (!mobileOpen && !categoriesOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!shouldCloseOnEscape(event.key)) {
        return;
      }
      if (categoriesOpen) {
        setCategoriesOpen(false);
        categoriesToggleRef.current?.focus();
      }
      if (mobileOpen) {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, categoriesOpen]);

  const isCategoryRouteActive = pathname.startsWith('/categories');

  return (
    <header className={styles.header}>
      <Container size="lg" className={styles.headerInner}>
        <Inline gap="md" align="center">
          <Link href="/" className={styles.brand} onClick={closeAllMenus}>
            <span className={styles.brandTitle}>CommerceX</span>
            <span className={styles.brandSubtitle}>Customer Storefront</span>
          </Link>
        </Inline>

        <nav className={styles.desktopNav} aria-label="Primary storefront navigation">
          <ul className={styles.navList}>
            {STOREFRONT_PRIMARY_NAV.map((item) => {
              const active = isRouteActive(pathname, item.href, item.matchMode);
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={active ? styles.navLinkActive : styles.navLink}
                    onClick={closeAllMenus}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                ref={categoriesToggleRef}
                type="button"
                aria-expanded={categoriesOpen}
                aria-controls="storefront-categories-panel"
                className={isCategoryRouteActive ? styles.navButtonActive : styles.navButton}
                onClick={() => setCategoriesOpen((open) => !open)}
              >
                <span>Categories</span>
                <span aria-hidden="true">{categoriesOpen ? '▴' : '▾'}</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className={styles.headerRight}>
          <nav className={styles.desktopUtilityNav} aria-label="Storefront shopping utilities">
            <ul className={styles.navList}>
              {STOREFRONT_UTILITY_NAV.map((item) => {
                const active = isRouteActive(pathname, item.href, item.matchMode);
                const showWishlistCount =
                  item.id === 'wishlist' && isWishlistHydrated && wishlistCount > 0;
                const showCartCount = item.id === 'cart' && isCartHydrated && cartTotalQuantity > 0;
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={active ? styles.navLinkActive : styles.navLink}
                      onClick={closeAllMenus}
                    >
                      <span>{item.label}</span>
                      {showWishlistCount ? (
                        <>
                          <span className={styles.navCountPill} aria-hidden="true">
                            {wishlistCount}
                          </span>
                          <span className={styles.srOnly}>
                            {' '}
                            ({wishlistCount} {wishlistCount === 1 ? 'saved item' : 'saved items'})
                          </span>
                        </>
                      ) : null}
                      {showCartCount ? (
                        <>
                          <span className={styles.navCountPill} aria-hidden="true">
                            {cartTotalQuantity}
                          </span>
                          <span className={styles.srOnly}>
                            {' '}
                            ({cartTotalQuantity}{' '}
                            {cartTotalQuantity === 1 ? 'item in cart' : 'items in cart'})
                          </span>
                        </>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            ref={mobileToggleRef}
            type="button"
            className={styles.mobileMenuToggle}
            aria-expanded={mobileOpen}
            aria-controls="storefront-mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </Container>

      {categoriesOpen ? (
        <div
          id="storefront-categories-panel"
          className={styles.categoryDrawer}
          role="region"
          aria-label="Storefront categories"
        >
          <Container size="lg">
            <ul className={styles.categoryList}>
              {STOREFRONT_CATEGORY_NAV.map((category) => {
                const active = isRouteActive(pathname, category.href, category.matchMode);
                return (
                  <li key={category.id}>
                    <Link
                      href={category.href}
                      aria-current={active ? 'page' : undefined}
                      className={active ? styles.navLinkActive : styles.navLink}
                      onClick={closeAllMenus}
                    >
                      {category.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </div>
      ) : null}

      {mobileOpen ? (
        <nav
          id="storefront-mobile-nav"
          className={styles.mobileNavPanel}
          aria-label="Mobile storefront navigation"
        >
          <Container size="lg" className={styles.mobileNavContent}>
            <div className={styles.mobileNavSection}>
              <span className={styles.mobileNavHeading}>Browse</span>
              <ul className={styles.mobileNavList}>
                {STOREFRONT_PRIMARY_NAV.map((item) => {
                  const active = isRouteActive(pathname, item.href, item.matchMode);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={active ? styles.mobileNavLinkActive : styles.mobileNavLink}
                        onClick={closeAllMenus}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <Divider />

            <div className={styles.mobileNavSection}>
              <span className={styles.mobileNavHeading}>Categories</span>
              <ul className={styles.mobileNavList}>
                {STOREFRONT_CATEGORY_NAV.map((category) => {
                  const active = isRouteActive(pathname, category.href, category.matchMode);
                  return (
                    <li key={category.id}>
                      <Link
                        href={category.href}
                        aria-current={active ? 'page' : undefined}
                        className={active ? styles.mobileNavLinkActive : styles.mobileNavLink}
                        onClick={closeAllMenus}
                      >
                        {category.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <Divider />

            <div className={styles.mobileNavSection}>
              <span className={styles.mobileNavHeading}>Customer &amp; Shopping</span>
              <ul className={styles.mobileNavList}>
                {STOREFRONT_UTILITY_NAV.map((item) => {
                  const active = isRouteActive(pathname, item.href, item.matchMode);
                  const showWishlistCount =
                    item.id === 'wishlist' && isWishlistHydrated && wishlistCount > 0;
                  const showCartCount =
                    item.id === 'cart' && isCartHydrated && cartTotalQuantity > 0;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={active ? styles.mobileNavLinkActive : styles.mobileNavLink}
                        onClick={closeAllMenus}
                      >
                        <span>{item.label}</span>
                        {showWishlistCount ? (
                          <>
                            <span className={styles.navCountPill} aria-hidden="true">
                              {wishlistCount}
                            </span>
                            <span className={styles.srOnly}>
                              {' '}
                              ({wishlistCount} {wishlistCount === 1 ? 'saved item' : 'saved items'})
                            </span>
                          </>
                        ) : null}
                        {showCartCount ? (
                          <>
                            <span className={styles.navCountPill} aria-hidden="true">
                              {cartTotalQuantity}
                            </span>
                            <span className={styles.srOnly}>
                              {' '}
                              ({cartTotalQuantity}{' '}
                              {cartTotalQuantity === 1 ? 'item in cart' : 'items in cart'})
                            </span>
                          </>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Container>
        </nav>
      ) : null}
    </header>
  );
}
