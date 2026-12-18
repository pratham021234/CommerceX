import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { isRouteActive, normalizeRoutePath, resolveBreadcrumbs } from '@commercex/ui';
import {
  STOREFRONT_ACCOUNT_NAV,
  STOREFRONT_BREADCRUMB_RULES,
  STOREFRONT_CATEGORY_NAV,
  STOREFRONT_FOOTER_GROUPS,
  STOREFRONT_PRIMARY_NAV,
  STOREFRONT_ROUTES,
  STOREFRONT_UTILITY_NAV,
} from '../src/navigation/routes';

function collectAppRoutes(appRoot: string): ReadonlyArray<string> {
  const discovered: string[] = [];

  function walk(dir: string, segments: string[]) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        const isRouteGroup = entry.name.startsWith('(') && entry.name.endsWith(')');
        walk(path.join(dir, entry.name), isRouteGroup ? segments : [...segments, entry.name]);
      } else if (entry.name === 'page.tsx') {
        discovered.push(segments.length === 0 ? '/' : `/${segments.join('/')}`);
      }
    }
  }

  walk(appRoot, []);
  return discovered;
}

function matchesAppRoutePattern(href: string, routePatterns: ReadonlyArray<string>): boolean {
  const target = normalizeRoutePath(href);
  if (routePatterns.includes(target)) {
    return true;
  }

  const targetSegments = target === '/' ? [] : target.slice(1).split('/');
  return routePatterns.some((pattern) => {
    const patternSegments = pattern === '/' ? [] : pattern.slice(1).split('/');
    if (targetSegments.length !== patternSegments.length) {
      return false;
    }
    return patternSegments.every(
      (seg, idx) => (seg.startsWith('[') && seg.endsWith(']')) || seg === targetSegments[idx],
    );
  });
}

void describe('@commercex/storefront route & navigation architecture', () => {
  const appRoot = path.resolve(process.cwd(), 'src', 'app');
  const diskRoutes = collectAppRoutes(appRoot);

  void it('maps every centralized storefront route definition to an App Router page without duplicates', () => {
    const uniqueDiskRoutes = new Set(diskRoutes);
    assert.equal(uniqueDiskRoutes.size, diskRoutes.length, 'Conflicting route URLs on disk');

    for (const route of Object.values(STOREFRONT_ROUTES)) {
      assert.ok(
        diskRoutes.includes(route.pattern),
        `Missing page.tsx implementation for route ${route.pattern}`,
      );
    }

    assert.equal(Object.keys(STOREFRONT_ROUTES).length, 29);
  });

  void it('ensures all storefront navigation links resolve to implemented routes with no unintentional duplicates', () => {
    const assertUniqueHrefs = (items: ReadonlyArray<{ href: string }>, groupName: string) => {
      const hrefs = items.map((item) => item.href);
      assert.equal(new Set(hrefs).size, hrefs.length, `Duplicate href found in ${groupName}`);
    };

    assertUniqueHrefs(STOREFRONT_PRIMARY_NAV, 'primary nav');
    assertUniqueHrefs(STOREFRONT_CATEGORY_NAV, 'category nav');
    assertUniqueHrefs(STOREFRONT_UTILITY_NAV, 'utility nav');
    assertUniqueHrefs(STOREFRONT_ACCOUNT_NAV, 'account nav');

    for (const group of STOREFRONT_FOOTER_GROUPS) {
      assertUniqueHrefs(group.items, `footer group ${group.id}`);
    }

    const allNavLinks = [
      ...STOREFRONT_PRIMARY_NAV,
      ...STOREFRONT_CATEGORY_NAV,
      ...STOREFRONT_UTILITY_NAV,
      ...STOREFRONT_ACCOUNT_NAV,
      ...STOREFRONT_FOOTER_GROUPS.flatMap((group) => group.items),
    ];

    for (const item of allNavLinks) {
      assert.ok(
        matchesAppRoutePattern(item.href, diskRoutes),
        `Storefront navigation item "${item.label}" points to missing route "${item.href}"`,
      );
    }
  });

  void it('highlights active routes cleanly across exact, prefix, and account sub-routes', () => {
    assert.equal(isRouteActive('/shop', '/shop', 'prefix'), true);
    assert.equal(isRouteActive('/account/orders/ord-9876', '/account', 'prefix'), true);
    assert.equal(isRouteActive('/account/orders/ord-9876', '/account', 'exact'), false);
    assert.equal(isRouteActive('/account/orders/ord-9876', '/account/orders', 'prefix'), true);
    assert.equal(isRouteActive('/account/profile', '/account/orders', 'prefix'), false);
  });

  void it('generates breadcrumbs for nested and dynamic storefront routes without exposing raw IDs', () => {
    const categoryTrail = resolveBreadcrumbs('/categories/apparel', STOREFRONT_BREADCRUMB_RULES, {
      rootLabel: 'Home',
      rootHref: '/',
    });
    assert.deepEqual(categoryTrail, [
      { label: 'Home', href: '/' },
      { label: 'Categories', href: undefined },
      { label: 'Category', href: undefined },
    ]);

    const orderTrail = resolveBreadcrumbs(
      '/account/orders/raw-order-42',
      STOREFRONT_BREADCRUMB_RULES,
      { rootLabel: 'Home', rootHref: '/' },
    );
    assert.deepEqual(orderTrail, [
      { label: 'Home', href: '/' },
      { label: 'Account', href: '/account' },
      { label: 'Orders', href: '/account/orders' },
      { label: 'Order Details', href: undefined },
    ]);
    assert.equal(
      orderTrail.some((item) => item.label.includes('raw-order-42')),
      false,
    );
  });
});
