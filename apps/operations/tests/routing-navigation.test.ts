import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  isRouteActive,
  normalizeRoutePath,
  resolveBreadcrumbs,
  toggleExpandedGroup,
} from '@commercex/ui';
import {
  OPERATIONS_BREADCRUMB_RULES,
  OPERATIONS_NAV_GROUPS,
  OPERATIONS_ROUTES,
  findOperationsGroupForPath,
  getInitialOperationsExpandedGroups,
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
  return routePatterns.includes(target);
}

void describe('@commercex/operations route & navigation architecture', () => {
  const appRoot = path.resolve(process.cwd(), 'src', 'app');
  const diskRoutes = collectAppRoutes(appRoot);

  void it('maps every centralized operations route definition to an App Router page without conflicts', () => {
    const uniqueDiskRoutes = new Set(diskRoutes);
    assert.equal(uniqueDiskRoutes.size, diskRoutes.length);

    for (const route of Object.values(OPERATIONS_ROUTES)) {
      assert.ok(
        diskRoutes.includes(route.pattern),
        `Missing page.tsx implementation for route ${route.pattern}`,
      );
    }

    assert.equal(Object.keys(OPERATIONS_ROUTES).length, 34);
  });

  void it('ensures every sidebar group item resolves to a real route without duplicate destinations', () => {
    const allItems = OPERATIONS_NAV_GROUPS.flatMap((group) => group.items);
    const allHrefs = allItems.map((item) => item.href);

    assert.equal(new Set(allHrefs).size, allHrefs.length, 'Duplicate href across Operations nav');

    for (const item of allItems) {
      assert.ok(
        matchesAppRoutePattern(item.href, diskRoutes),
        `Operations nav item "${item.label}" points to missing route "${item.href}"`,
      );
    }
  });

  void it('supports nested active route matching and expandable/collapsible group state', () => {
    assert.equal(
      isRouteActive('/catalogue/products/prod-101', '/catalogue/products', 'prefix'),
      true,
    );
    assert.equal(isRouteActive('/catalogue/products/prod-101', '/catalogue', 'exact'), false);
    assert.equal(isRouteActive('/orders/ord-55', '/orders', 'prefix'), true);
    assert.equal(isRouteActive('/customers/cust-9', '/customers', 'prefix'), true);

    assert.equal(findOperationsGroupForPath('/inventory/reservations'), 'inventory');
    assert.equal(findOperationsGroupForPath('/administration/audit-logs'), 'administration');

    const initial = getInitialOperationsExpandedGroups('/inventory/reservations');
    assert.ok(initial.includes('inventory'));

    const collapsed = toggleExpandedGroup(initial, 'inventory');
    assert.equal(collapsed.includes('inventory'), false);
  });

  void it('resolves nested and dynamic operations breadcrumbs without exposing raw entity IDs', () => {
    const productTrail = resolveBreadcrumbs(
      '/catalogue/products/prod-internal-id',
      OPERATIONS_BREADCRUMB_RULES,
      { rootLabel: 'Workspace', rootHref: '/' },
    );
    assert.deepEqual(productTrail, [
      { label: 'Workspace', href: '/' },
      { label: 'Catalogue', href: '/catalogue' },
      { label: 'Products', href: '/catalogue/products' },
      { label: 'Product Details', href: undefined },
    ]);
    assert.equal(
      productTrail.some((item) => item.label.includes('prod-internal-id')),
      false,
    );

    const adminTrail = resolveBreadcrumbs('/administration/users', OPERATIONS_BREADCRUMB_RULES, {
      rootLabel: 'Workspace',
      rootHref: '/',
    });
    assert.deepEqual(adminTrail, [
      { label: 'Workspace', href: '/' },
      { label: 'Administration', href: undefined },
      { label: 'Users', href: undefined },
    ]);
  });
});
