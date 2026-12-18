import { isRouteActive, type BreadcrumbRouteRule, type RouteMatchMode } from '@commercex/ui';
import type { Metadata } from 'next';

export type OperationsRouteKey =
  | 'home'
  | 'overview'
  | 'catalogue'
  | 'catalogueProducts'
  | 'catalogueProductDetail'
  | 'catalogueCategories'
  | 'catalogueVariants'
  | 'catalogueAttributes'
  | 'catalogueImages'
  | 'merchandising'
  | 'merchandisingSearch'
  | 'merchandisingSynonyms'
  | 'merchandisingRedirects'
  | 'pricing'
  | 'pricingPriceBooks'
  | 'promotions'
  | 'promotionsCoupons'
  | 'inventory'
  | 'inventoryLocations'
  | 'inventoryStock'
  | 'inventoryReservations'
  | 'inventoryMovements'
  | 'orders'
  | 'orderDetail'
  | 'customers'
  | 'customerDetail'
  | 'content'
  | 'contentPages'
  | 'contentEditorial'
  | 'administrationUsers'
  | 'administrationRoles'
  | 'administrationPermissions'
  | 'administrationAuditLogs'
  | 'administrationSystemLogs';

export interface OperationsRouteDefinition {
  readonly key: OperationsRouteKey;
  readonly pattern: string;
  readonly title: string;
  readonly description: string;
  readonly breadcrumbLabel: string;
  readonly plannedScope: string;
  readonly futurePermission: string;
  readonly isDynamic?: boolean;
}

export interface OperationsNavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly matchMode: RouteMatchMode;
}

export interface OperationsNavGroup {
  readonly id: string;
  readonly label: string;
  readonly defaultExpanded?: boolean;
  readonly items: ReadonlyArray<OperationsNavItem>;
}

export const OPERATIONS_ROUTES: Readonly<Record<OperationsRouteKey, OperationsRouteDefinition>> = {
  home: {
    key: 'home',
    pattern: '/',
    title: 'Workspace Overview',
    description: 'CommerceX Operations Console root workspace and route foundation summary.',
    breadcrumbLabel: 'Workspace',
    plannedScope: 'Operational foundation status and quick navigation into module areas.',
    futurePermission: 'operations:workspace:read',
  },
  overview: {
    key: 'overview',
    pattern: '/overview',
    title: 'Operations Overview',
    description: 'Cross-module operational health and daily workflow entry overview.',
    breadcrumbLabel: 'Overview',
    plannedScope: 'Cross-domain order, inventory reservation, and job queue operational summaries.',
    futurePermission: 'operations:overview:read',
  },
  catalogue: {
    key: 'catalogue',
    pattern: '/catalogue',
    title: 'Catalogue',
    description: 'Master product catalogue and merchandising structure overview.',
    breadcrumbLabel: 'Catalogue',
    plannedScope: 'Catalogue governance, readiness checks, and product taxonomy summaries.',
    futurePermission: 'catalogue:read',
  },
  catalogueProducts: {
    key: 'catalogueProducts',
    pattern: '/catalogue/products',
    title: 'Products',
    description: 'Manage master products, publication status, and catalogue assignments.',
    breadcrumbLabel: 'Products',
    plannedScope: 'Searchable product directory, draft/publish lifecycle, and detail navigation.',
    futurePermission: 'catalogue:products:read',
  },
  catalogueProductDetail: {
    key: 'catalogueProductDetail',
    pattern: '/catalogue/products/[productId]',
    title: 'Product Details',
    description: 'Inspect and configure an individual product record.',
    breadcrumbLabel: 'Product Details',
    plannedScope: 'Product attributes, variants, category placement, and price-book visibility.',
    futurePermission: 'catalogue:products:write',
    isDynamic: true,
  },
  catalogueCategories: {
    key: 'catalogueCategories',
    pattern: '/catalogue/categories',
    title: 'Categories',
    description: 'Manage hierarchical storefront categories and display ordering.',
    breadcrumbLabel: 'Categories',
    plannedScope: 'Category tree maintenance, slug management, and merchandising placement.',
    futurePermission: 'catalogue:categories:read',
  },
  catalogueVariants: {
    key: 'catalogueVariants',
    pattern: '/catalogue/variants',
    title: 'Variants & SKUs',
    description: 'Manage product variant combinations and SKU identifiers.',
    breadcrumbLabel: 'Variants',
    plannedScope: 'Variant matrix management, SKU uniqueness, and option definitions.',
    futurePermission: 'catalogue:variants:read',
  },
  catalogueAttributes: {
    key: 'catalogueAttributes',
    pattern: '/catalogue/attributes',
    title: 'Product Attributes',
    description: 'Define structured attribute schemas for products and variants.',
    breadcrumbLabel: 'Attributes',
    plannedScope: 'Reusable attribute definitions, value constraints, and searchability flags.',
    futurePermission: 'catalogue:attributes:read',
  },
  catalogueImages: {
    key: 'catalogueImages',
    pattern: '/catalogue/images',
    title: 'Catalogue Images',
    description: 'Manage product media asset metadata and display roles.',
    breadcrumbLabel: 'Images',
    plannedScope: 'Media ordering, accessible alt-text governance, and variant image assignments.',
    futurePermission: 'catalogue:media:read',
  },
  merchandising: {
    key: 'merchandising',
    pattern: '/merchandising',
    title: 'Search & Merchandising',
    description: 'Coordinate discovery rules, synonyms, and search redirects.',
    breadcrumbLabel: 'Merchandising',
    plannedScope: 'Discovery rule overview decoupled behind the domain SearchPort.',
    futurePermission: 'merchandising:read',
  },
  merchandisingSearch: {
    key: 'merchandisingSearch',
    pattern: '/merchandising/search',
    title: 'Search Configuration',
    description: 'Inspect and tune storefront full-text search ranking and facets.',
    breadcrumbLabel: 'Search',
    plannedScope: 'Searchable field weights, stop words, and query diagnostics.',
    futurePermission: 'merchandising:search:write',
  },
  merchandisingSynonyms: {
    key: 'merchandisingSynonyms',
    pattern: '/merchandising/synonyms',
    title: 'Search Synonyms',
    description: 'Manage bidirectional and directional query synonym groups.',
    breadcrumbLabel: 'Synonyms',
    plannedScope: 'Synonym rule curation for improved customer product discovery.',
    futurePermission: 'merchandising:synonyms:write',
  },
  merchandisingRedirects: {
    key: 'merchandisingRedirects',
    pattern: '/merchandising/redirects',
    title: 'Search Redirects',
    description: 'Configure search term redirects to curated landing destinations.',
    breadcrumbLabel: 'Redirects',
    plannedScope: 'Exact query redirect rules targeting approved storefront routes.',
    futurePermission: 'merchandising:redirects:write',
  },
  pricing: {
    key: 'pricing',
    pattern: '/pricing',
    title: 'Pricing',
    description: 'Server-authoritative pricing overview in minor currency units.',
    breadcrumbLabel: 'Pricing',
    plannedScope: 'Price evaluation rules, currency governance, and minor-unit validation.',
    futurePermission: 'pricing:read',
  },
  pricingPriceBooks: {
    key: 'pricingPriceBooks',
    pattern: '/pricing/price-books',
    title: 'Price Books',
    description: 'Manage scheduled list, sale, and customer-group price books.',
    breadcrumbLabel: 'Price Books',
    plannedScope: 'Effective date windows, currency rules, and price-book priority.',
    futurePermission: 'pricing:price-books:write',
  },
  promotions: {
    key: 'promotions',
    pattern: '/promotions',
    title: 'Promotions',
    description: 'Configure promotional rules, stackability, and eligibility.',
    breadcrumbLabel: 'Promotions',
    plannedScope: 'Deterministic promotion evaluation rules, priority ordering, and audit trails.',
    futurePermission: 'promotions:read',
  },
  promotionsCoupons: {
    key: 'promotionsCoupons',
    pattern: '/promotions/coupons',
    title: 'Coupons',
    description: 'Manage coupon codes, usage caps, and redemption windows.',
    breadcrumbLabel: 'Coupons',
    plannedScope: 'Concurrency-safe coupon issuance and usage limit inspection.',
    futurePermission: 'promotions:coupons:write',
  },
  inventory: {
    key: 'inventory',
    pattern: '/inventory',
    title: 'Inventory',
    description: 'Monitor stock availability across fulfillment locations.',
    breadcrumbLabel: 'Inventory',
    plannedScope: 'PostgreSQL-authoritative AvailableToSell summaries and threshold alerts.',
    futurePermission: 'inventory:read',
  },
  inventoryLocations: {
    key: 'inventoryLocations',
    pattern: '/inventory/locations',
    title: 'Inventory Locations',
    description: 'Manage fulfillment warehouses and stock allocation locations.',
    breadcrumbLabel: 'Locations',
    plannedScope: 'Warehouse definitions, allocation priority, and active fulfillment status.',
    futurePermission: 'inventory:locations:write',
  },
  inventoryStock: {
    key: 'inventoryStock',
    pattern: '/inventory/stock',
    title: 'Stock Levels',
    description: 'Inspect on-hand, reserved, safety-stock, and available quantities.',
    breadcrumbLabel: 'Stock',
    plannedScope: 'SKU stock balances computed from PostgreSQL inventory records.',
    futurePermission: 'inventory:stock:read',
  },
  inventoryReservations: {
    key: 'inventoryReservations',
    pattern: '/inventory/reservations',
    title: 'Inventory Reservations',
    description: 'Track active checkout stock holds and reservation expiry sweeps.',
    breadcrumbLabel: 'Reservations',
    plannedScope: 'Atomic reservation holds, TTL expiry monitoring, and release diagnostics.',
    futurePermission: 'inventory:reservations:read',
  },
  inventoryMovements: {
    key: 'inventoryMovements',
    pattern: '/inventory/movements',
    title: 'Inventory Movements',
    description: 'Inspect the append-only inventory adjustment and reservation ledger.',
    breadcrumbLabel: 'Movements',
    plannedScope: 'Auditable ledger of receipts, reservations, deductions, and releases.',
    futurePermission: 'inventory:movements:read',
  },
  orders: {
    key: 'orders',
    pattern: '/orders',
    title: 'Orders',
    description: 'Manage submitted orders, payment reconciliation states, and fulfillment.',
    breadcrumbLabel: 'Orders',
    plannedScope: 'Order queue inspection, state transitions, and payment reconciliation flags.',
    futurePermission: 'orders:read',
  },
  orderDetail: {
    key: 'orderDetail',
    pattern: '/orders/[orderId]',
    title: 'Order Details',
    description: 'Inspect immutable order snapshots, payment state, and returns.',
    breadcrumbLabel: 'Order Details',
    plannedScope: 'Order line-item snapshots, state history, and operational actions.',
    futurePermission: 'orders:write',
    isDynamic: true,
  },
  customers: {
    key: 'customers',
    pattern: '/customers',
    title: 'Customers',
    description: 'View and support registered storefront customer accounts.',
    breadcrumbLabel: 'Customers',
    plannedScope: 'RBAC-scoped customer lookup without exposing sensitive authentication data.',
    futurePermission: 'customers:read',
  },
  customerDetail: {
    key: 'customerDetail',
    pattern: '/customers/[customerId]',
    title: 'Customer Details',
    description: 'Inspect an individual customer account profile and order references.',
    breadcrumbLabel: 'Customer Details',
    plannedScope: 'Customer profile summary, addresses, and recent order links.',
    futurePermission: 'customers:read',
    isDynamic: true,
  },
  content: {
    key: 'content',
    pattern: '/content',
    title: 'Content',
    description: 'Manage storefront informational pages and editorial publications.',
    breadcrumbLabel: 'Content',
    plannedScope: 'Structured storefront content slots and editorial publication status.',
    futurePermission: 'content:read',
  },
  contentPages: {
    key: 'contentPages',
    pattern: '/content/pages',
    title: 'Content Pages',
    description: 'Author and publish storefront informational and policy pages.',
    breadcrumbLabel: 'Pages',
    plannedScope: 'Slug-based page drafting, policy updates, and publication scheduling.',
    futurePermission: 'content:pages:write',
  },
  contentEditorial: {
    key: 'contentEditorial',
    pattern: '/content/editorial',
    title: 'Editorial Content',
    description: 'Manage storefront editorial articles and campaign slots.',
    breadcrumbLabel: 'Editorial',
    plannedScope: 'Editorial slot management cleanly separated from customer storefront layout.',
    futurePermission: 'content:editorial:write',
  },
  administrationUsers: {
    key: 'administrationUsers',
    pattern: '/administration/users',
    title: 'Operations Users',
    description: 'Manage internal Commerce Operations Console operator accounts.',
    breadcrumbLabel: 'Users',
    plannedScope: 'Operator provisioning isolated from customer identity accounts.',
    futurePermission: 'admin:users:write',
  },
  administrationRoles: {
    key: 'administrationRoles',
    pattern: '/administration/roles',
    title: 'Roles',
    description: 'Configure role definitions for Operations Console access control.',
    breadcrumbLabel: 'Roles',
    plannedScope: 'Least-privilege role definitions enforced server-side in apps/api.',
    futurePermission: 'admin:roles:write',
  },
  administrationPermissions: {
    key: 'administrationPermissions',
    pattern: '/administration/permissions',
    title: 'Permissions',
    description: 'Inspect granular capability permissions assigned to operator roles.',
    breadcrumbLabel: 'Permissions',
    plannedScope: 'Permission catalog mapping capabilities to API authorization policies.',
    futurePermission: 'admin:permissions:read',
  },
  administrationAuditLogs: {
    key: 'administrationAuditLogs',
    pattern: '/administration/audit-logs',
    title: 'Audit Logs',
    description: 'Inspect security-relevant and commercial change audit records.',
    breadcrumbLabel: 'Audit Logs',
    plannedScope: 'Append-only audit trail recording actor, action, target, and correlation ID.',
    futurePermission: 'admin:audit-logs:read',
  },
  administrationSystemLogs: {
    key: 'administrationSystemLogs',
    pattern: '/administration/system-logs',
    title: 'System Logs',
    description: 'Inspect operational background job runs and system diagnostics.',
    breadcrumbLabel: 'System Logs',
    plannedScope: 'Redacted operational job telemetry and correlation ID tracing.',
    futurePermission: 'admin:system-logs:read',
  },
};

export const OPERATIONS_NAV_GROUPS: ReadonlyArray<OperationsNavGroup> = [
  {
    id: 'workspace',
    label: 'Workspace',
    defaultExpanded: true,
    items: [
      { id: 'ws-home', label: 'Workspace Home', href: '/', matchMode: 'exact' },
      { id: 'ws-overview', label: 'Overview', href: '/overview', matchMode: 'exact' },
    ],
  },
  {
    id: 'catalogue',
    label: 'Catalogue',
    defaultExpanded: true,
    items: [
      { id: 'cat-overview', label: 'Catalogue Overview', href: '/catalogue', matchMode: 'exact' },
      { id: 'cat-products', label: 'Products', href: '/catalogue/products', matchMode: 'prefix' },
      {
        id: 'cat-categories',
        label: 'Categories',
        href: '/catalogue/categories',
        matchMode: 'exact',
      },
      { id: 'cat-variants', label: 'Variants', href: '/catalogue/variants', matchMode: 'exact' },
      {
        id: 'cat-attributes',
        label: 'Attributes',
        href: '/catalogue/attributes',
        matchMode: 'exact',
      },
      { id: 'cat-images', label: 'Images', href: '/catalogue/images', matchMode: 'exact' },
    ],
  },
  {
    id: 'merchandising',
    label: 'Search & Merchandising',
    items: [
      {
        id: 'm-overview',
        label: 'Merchandising Overview',
        href: '/merchandising',
        matchMode: 'exact',
      },
      { id: 'm-search', label: 'Search Rules', href: '/merchandising/search', matchMode: 'exact' },
      {
        id: 'm-synonyms',
        label: 'Synonyms',
        href: '/merchandising/synonyms',
        matchMode: 'exact',
      },
      {
        id: 'm-redirects',
        label: 'Redirects',
        href: '/merchandising/redirects',
        matchMode: 'exact',
      },
    ],
  },
  {
    id: 'commercial',
    label: 'Commercial Management',
    items: [
      { id: 'c-pricing', label: 'Pricing', href: '/pricing', matchMode: 'exact' },
      {
        id: 'c-price-books',
        label: 'Price Books',
        href: '/pricing/price-books',
        matchMode: 'exact',
      },
      { id: 'c-promotions', label: 'Promotions', href: '/promotions', matchMode: 'exact' },
      { id: 'c-coupons', label: 'Coupons', href: '/promotions/coupons', matchMode: 'exact' },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory',
    items: [
      { id: 'inv-overview', label: 'Inventory Overview', href: '/inventory', matchMode: 'exact' },
      {
        id: 'inv-locations',
        label: 'Locations',
        href: '/inventory/locations',
        matchMode: 'exact',
      },
      { id: 'inv-stock', label: 'Stock Levels', href: '/inventory/stock', matchMode: 'exact' },
      {
        id: 'inv-reservations',
        label: 'Reservations',
        href: '/inventory/reservations',
        matchMode: 'exact',
      },
      {
        id: 'inv-movements',
        label: 'Movements',
        href: '/inventory/movements',
        matchMode: 'exact',
      },
    ],
  },
  {
    id: 'orders-customers',
    label: 'Orders & Customers',
    defaultExpanded: true,
    items: [
      { id: 'oc-orders', label: 'Orders', href: '/orders', matchMode: 'prefix' },
      { id: 'oc-customers', label: 'Customers', href: '/customers', matchMode: 'prefix' },
    ],
  },
  {
    id: 'content',
    label: 'Content',
    items: [
      { id: 'cnt-overview', label: 'Content Overview', href: '/content', matchMode: 'exact' },
      { id: 'cnt-pages', label: 'Content Pages', href: '/content/pages', matchMode: 'exact' },
      { id: 'cnt-editorial', label: 'Editorial', href: '/content/editorial', matchMode: 'exact' },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    items: [
      { id: 'adm-users', label: 'Users', href: '/administration/users', matchMode: 'exact' },
      { id: 'adm-roles', label: 'Roles', href: '/administration/roles', matchMode: 'exact' },
      {
        id: 'adm-permissions',
        label: 'Permissions',
        href: '/administration/permissions',
        matchMode: 'exact',
      },
      {
        id: 'adm-audit',
        label: 'Audit Logs',
        href: '/administration/audit-logs',
        matchMode: 'exact',
      },
      {
        id: 'adm-system',
        label: 'System Logs',
        href: '/administration/system-logs',
        matchMode: 'exact',
      },
    ],
  },
];

export const OPERATIONS_BREADCRUMB_RULES: ReadonlyArray<BreadcrumbRouteRule> = [
  ...Object.values(OPERATIONS_ROUTES).map((route) => ({
    pattern: route.pattern,
    label: route.breadcrumbLabel,
  })),
  { pattern: '/administration', label: 'Administration', routable: false },
];

/**
 * Finds the navigation group ID whose items match the given route pathname.
 */
export function findOperationsGroupForPath(pathname: string): string | undefined {
  for (const group of OPERATIONS_NAV_GROUPS) {
    if (group.items.some((item) => isRouteActive(pathname, item.href, item.matchMode))) {
      return group.id;
    }
  }
  return undefined;
}

/**
 * Computes default expanded sidebar group IDs plus the active route's owning group.
 */
export function getInitialOperationsExpandedGroups(pathname: string): ReadonlyArray<string> {
  const defaults = OPERATIONS_NAV_GROUPS.filter((group) => group.defaultExpanded).map(
    (group) => group.id,
  );
  const activeGroup = findOperationsGroupForPath(pathname);
  return activeGroup && !defaults.includes(activeGroup) ? [...defaults, activeGroup] : defaults;
}

/**
 * Generates consistent Next.js Metadata from the centralized Operations route registry.
 */
export function createOperationsMetadata(key: OperationsRouteKey): Metadata {
  const route = OPERATIONS_ROUTES[key];
  return {
    title: route.title,
    description: route.description,
  };
}
