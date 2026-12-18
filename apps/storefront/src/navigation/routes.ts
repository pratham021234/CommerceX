import type { BreadcrumbRouteRule, RouteMatchMode } from '@commercex/ui';
import type { Metadata } from 'next';

export type StorefrontLayoutWidth = 'narrow' | 'standard' | 'wide';

export type StorefrontAuthBoundary = 'public' | 'guest-only' | 'customer-authenticated';

export type StorefrontRouteKey =
  | 'home'
  | 'shop'
  | 'categoryDetail'
  | 'search'
  | 'productDetail'
  | 'wishlist'
  | 'cart'
  | 'checkout'
  | 'checkoutConfirmation'
  | 'login'
  | 'register'
  | 'forgotPassword'
  | 'resetPassword'
  | 'accountOverview'
  | 'accountProfile'
  | 'accountAddresses'
  | 'accountOrders'
  | 'accountOrderDetail'
  | 'accountReturns'
  | 'contact'
  | 'faq'
  | 'about'
  | 'reviews'
  | 'contentPage'
  | 'editorial'
  | 'privacyPolicy'
  | 'termsAndConditions'
  | 'shippingPolicy'
  | 'returnsPolicy';

export interface StorefrontRouteDefinition {
  readonly key: StorefrontRouteKey;
  readonly pattern: string;
  readonly title: string;
  readonly description: string;
  readonly breadcrumbLabel: string;
  readonly plannedScope: string;
  readonly layoutWidth: StorefrontLayoutWidth;
  readonly authBoundary: StorefrontAuthBoundary;
  readonly isDynamic?: boolean;
}

export interface StorefrontNavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly matchMode?: RouteMatchMode;
}

export interface StorefrontFooterGroup {
  readonly id: string;
  readonly title: string;
  readonly items: ReadonlyArray<StorefrontNavItem>;
}

export const STOREFRONT_ROUTES: Readonly<Record<StorefrontRouteKey, StorefrontRouteDefinition>> = {
  home: {
    key: 'home',
    pattern: '/',
    title: 'CommerceX — Customer Storefront',
    description:
      'Editorial B2C retail storefront foundation built with Next.js App Router and @commercex/ui.',
    breadcrumbLabel: 'Home',
    plannedScope: 'Featured editorial blocks and storefront discovery entry points.',
    layoutWidth: 'wide',
    authBoundary: 'public',
  },
  shop: {
    key: 'shop',
    pattern: '/shop',
    title: 'Shop Catalogue',
    description: 'Central browsing directory for storefront product discovery.',
    breadcrumbLabel: 'Shop',
    plannedScope: 'Browseable category taxonomy, merchandising shelves, and filterable listings.',
    layoutWidth: 'wide',
    authBoundary: 'public',
  },
  categoryDetail: {
    key: 'categoryDetail',
    pattern: '/categories/[slug]',
    title: 'Category',
    description: 'Dynamic category listing route for curated product collections.',
    breadcrumbLabel: 'Category',
    plannedScope: 'Category-scoped catalogue listing, facet filters, and sorting.',
    layoutWidth: 'wide',
    authBoundary: 'public',
    isDynamic: true,
  },
  search: {
    key: 'search',
    pattern: '/search',
    title: 'Search',
    description: 'Storefront product search and discovery route.',
    breadcrumbLabel: 'Search',
    plannedScope: 'Keyword query input, SearchPort-backed results, and zero-result suggestions.',
    layoutWidth: 'wide',
    authBoundary: 'public',
  },
  productDetail: {
    key: 'productDetail',
    pattern: '/products/[slug]',
    title: 'Product Details',
    description: 'Dynamic product detail route for variants, pricing, and availability.',
    breadcrumbLabel: 'Product Details',
    plannedScope:
      'Variant selection, server-authoritative pricing display, stock status, and reviews.',
    layoutWidth: 'wide',
    authBoundary: 'public',
    isDynamic: true,
  },
  wishlist: {
    key: 'wishlist',
    pattern: '/wishlist',
    title: 'Wishlist',
    description: 'Saved products list for returning customer shoppers.',
    breadcrumbLabel: 'Wishlist',
    plannedScope: 'Saved product references and move-to-cart actions once catalogue APIs are live.',
    layoutWidth: 'standard',
    authBoundary: 'public',
  },
  cart: {
    key: 'cart',
    pattern: '/cart',
    title: 'Shopping Cart',
    description: 'Server-validated basket review before checkout.',
    breadcrumbLabel: 'Cart',
    plannedScope:
      'Line items, quantity updates, promotion code entry, and server-calculated totals.',
    layoutWidth: 'wide',
    authBoundary: 'public',
  },
  checkout: {
    key: 'checkout',
    pattern: '/checkout',
    title: 'Checkout',
    description: 'Isolated multi-step checkout flow foundation.',
    breadcrumbLabel: 'Checkout',
    plannedScope:
      'Address capture, shipping method selection, tax calculation, and idempotent payment.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
  },
  checkoutConfirmation: {
    key: 'checkoutConfirmation',
    pattern: '/checkout/confirmation/[orderNumber]',
    title: 'Order Confirmation',
    description: 'Post-checkout confirmation summary route.',
    breadcrumbLabel: 'Confirmation',
    plannedScope: 'Immutable order snapshot summary and next steps after order placement.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
    isDynamic: true,
  },
  login: {
    key: 'login',
    pattern: '/login',
    title: 'Sign In',
    description: 'Customer authentication entry route.',
    breadcrumbLabel: 'Sign In',
    plannedScope: 'HTTP-only cookie customer sign-in backed by /api/v1 identity endpoints.',
    layoutWidth: 'narrow',
    authBoundary: 'guest-only',
  },
  register: {
    key: 'register',
    pattern: '/register',
    title: 'Create Account',
    description: 'Customer account registration route.',
    breadcrumbLabel: 'Register',
    plannedScope: 'Customer registration with password validation and guest-cart merge trigger.',
    layoutWidth: 'narrow',
    authBoundary: 'guest-only',
  },
  forgotPassword: {
    key: 'forgotPassword',
    pattern: '/forgot-password',
    title: 'Forgot Password',
    description: 'Password recovery request route.',
    breadcrumbLabel: 'Forgot Password',
    plannedScope: 'Tokenized reset request workflow without leaking account existence.',
    layoutWidth: 'narrow',
    authBoundary: 'guest-only',
  },
  resetPassword: {
    key: 'resetPassword',
    pattern: '/reset-password',
    title: 'Reset Password',
    description: 'Password reset completion route.',
    breadcrumbLabel: 'Reset Password',
    plannedScope: 'Single-use password reset token verification and credential update.',
    layoutWidth: 'narrow',
    authBoundary: 'guest-only',
  },
  accountOverview: {
    key: 'accountOverview',
    pattern: '/account',
    title: 'Customer Account',
    description: 'Authenticated customer account hub route.',
    breadcrumbLabel: 'Account',
    plannedScope: 'Account summary linking profile, saved addresses, orders, and returns.',
    layoutWidth: 'standard',
    authBoundary: 'customer-authenticated',
  },
  accountProfile: {
    key: 'accountProfile',
    pattern: '/account/profile',
    title: 'Account Profile',
    description: 'Customer contact details and communication preferences.',
    breadcrumbLabel: 'Profile',
    plannedScope: 'Customer profile inspection and update workflows.',
    layoutWidth: 'standard',
    authBoundary: 'customer-authenticated',
  },
  accountAddresses: {
    key: 'accountAddresses',
    pattern: '/account/addresses',
    title: 'Saved Addresses',
    description: 'Customer shipping and billing address book.',
    breadcrumbLabel: 'Addresses',
    plannedScope: 'Saved address book entries and default shipping/billing designation.',
    layoutWidth: 'standard',
    authBoundary: 'customer-authenticated',
  },
  accountOrders: {
    key: 'accountOrders',
    pattern: '/account/orders',
    title: 'Order History',
    description: 'Customer order history overview.',
    breadcrumbLabel: 'Orders',
    plannedScope: 'Paginated order history owned by the authenticated customer.',
    layoutWidth: 'standard',
    authBoundary: 'customer-authenticated',
  },
  accountOrderDetail: {
    key: 'accountOrderDetail',
    pattern: '/account/orders/[orderNumber]',
    title: 'Order Details',
    description: 'Customer order detail and fulfillment status route.',
    breadcrumbLabel: 'Order Details',
    plannedScope: 'Immutable line-item price snapshots, shipment state, and return eligibility.',
    layoutWidth: 'standard',
    authBoundary: 'customer-authenticated',
    isDynamic: true,
  },
  accountReturns: {
    key: 'accountReturns',
    pattern: '/account/returns',
    title: 'Returns',
    description: 'Customer return requests and RMA status history.',
    breadcrumbLabel: 'Returns',
    plannedScope: 'Return eligibility inspection and customer return initiation.',
    layoutWidth: 'standard',
    authBoundary: 'customer-authenticated',
  },
  contact: {
    key: 'contact',
    pattern: '/contact',
    title: 'Contact Us',
    description: 'Storefront customer support and contact information.',
    breadcrumbLabel: 'Contact',
    plannedScope: 'Customer service channels and validated support inquiry submission.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
  },
  faq: {
    key: 'faq',
    pattern: '/faq',
    title: 'Frequently Asked Questions',
    description: 'Answers regarding ordering, shipping, returns, and account security.',
    breadcrumbLabel: 'FAQ',
    plannedScope: 'Structured customer help topics and policy cross-links.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
  },
  about: {
    key: 'about',
    pattern: '/about',
    title: 'About CommerceX',
    description: 'Overview of the CommerceX retail engineering storefront.',
    breadcrumbLabel: 'About',
    plannedScope: 'Brand story and engineering context clearly distinguishing CommerceX from SFCC.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
  },
  reviews: {
    key: 'reviews',
    pattern: '/reviews',
    title: 'Customer Reviews',
    description: 'Verified product review aggregation showcase route.',
    breadcrumbLabel: 'Reviews',
    plannedScope: 'Moderated product feedback highlights linked back to product detail pages.',
    layoutWidth: 'standard',
    authBoundary: 'public',
  },
  contentPage: {
    key: 'contentPage',
    pattern: '/pages/[slug]',
    title: 'Content Page',
    description: 'Dynamic CMS-driven storefront informational page route.',
    breadcrumbLabel: 'Page',
    plannedScope:
      'Structured content pages authored through the Operations Console content module.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
    isDynamic: true,
  },
  editorial: {
    key: 'editorial',
    pattern: '/editorial',
    title: 'Editorial',
    description: 'Storefront editorial stories and seasonal lookbooks.',
    breadcrumbLabel: 'Editorial',
    plannedScope: 'Long-form merchandising articles and curated collection links.',
    layoutWidth: 'standard',
    authBoundary: 'public',
  },
  privacyPolicy: {
    key: 'privacyPolicy',
    pattern: '/privacy-policy',
    title: 'Privacy Policy',
    description: 'Customer privacy notice and data handling policy route.',
    breadcrumbLabel: 'Privacy Policy',
    plannedScope: 'Data handling transparency and cookie/session disclosures.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
  },
  termsAndConditions: {
    key: 'termsAndConditions',
    pattern: '/terms-and-conditions',
    title: 'Terms and Conditions',
    description: 'Storefront terms of service and purchasing conditions.',
    breadcrumbLabel: 'Terms and Conditions',
    plannedScope: 'Standard order, pricing, and usage terms documentation.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
  },
  shippingPolicy: {
    key: 'shippingPolicy',
    pattern: '/shipping-policy',
    title: 'Shipping Policy',
    description: 'Delivery methods, dispatch timelines, and shipping coverage policy.',
    breadcrumbLabel: 'Shipping Policy',
    plannedScope: 'Shipping tier documentation and regional fulfillment notes.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
  },
  returnsPolicy: {
    key: 'returnsPolicy',
    pattern: '/returns-policy',
    title: 'Returns Policy',
    description: 'Return eligibility windows, inspection rules, and refund timelines.',
    breadcrumbLabel: 'Returns Policy',
    plannedScope: 'Customer return policy reference aligned with order return workflows.',
    layoutWidth: 'narrow',
    authBoundary: 'public',
  },
};

export const STOREFRONT_PRIMARY_NAV: ReadonlyArray<StorefrontNavItem> = [
  { id: 'shop', label: 'Shop', href: '/shop', matchMode: 'prefix' },
  { id: 'editorial', label: 'Editorial', href: '/editorial', matchMode: 'exact' },
  { id: 'about', label: 'About', href: '/about', matchMode: 'exact' },
  { id: 'contact', label: 'Contact', href: '/contact', matchMode: 'exact' },
];

export const STOREFRONT_CATEGORY_NAV: ReadonlyArray<StorefrontNavItem> = [
  {
    id: 'cat-new-arrivals',
    label: 'New Arrivals',
    href: '/categories/new-arrivals',
    matchMode: 'exact',
  },
  { id: 'cat-apparel', label: 'Apparel', href: '/categories/apparel', matchMode: 'exact' },
  {
    id: 'cat-accessories',
    label: 'Accessories',
    href: '/categories/accessories',
    matchMode: 'exact',
  },
  { id: 'cat-homeware', label: 'Homeware', href: '/categories/homeware', matchMode: 'exact' },
];

export const STOREFRONT_UTILITY_NAV: ReadonlyArray<StorefrontNavItem> = [
  { id: 'search', label: 'Search', href: '/search', matchMode: 'exact' },
  { id: 'account', label: 'Account', href: '/account', matchMode: 'prefix' },
  { id: 'wishlist', label: 'Wishlist', href: '/wishlist', matchMode: 'exact' },
  { id: 'cart', label: 'Cart', href: '/cart', matchMode: 'exact' },
];

export const STOREFRONT_ACCOUNT_NAV: ReadonlyArray<StorefrontNavItem> = [
  { id: 'overview', label: 'Overview', href: '/account', matchMode: 'exact' },
  { id: 'profile', label: 'Profile', href: '/account/profile', matchMode: 'exact' },
  { id: 'addresses', label: 'Addresses', href: '/account/addresses', matchMode: 'exact' },
  { id: 'orders', label: 'Orders', href: '/account/orders', matchMode: 'prefix' },
  { id: 'returns', label: 'Returns', href: '/account/returns', matchMode: 'exact' },
];

export const STOREFRONT_FOOTER_GROUPS: ReadonlyArray<StorefrontFooterGroup> = [
  {
    id: 'footer-shop',
    title: 'Shopping',
    items: [
      { id: 'f-shop', label: 'Shop All', href: '/shop' },
      { id: 'f-search', label: 'Search', href: '/search' },
      { id: 'f-wishlist', label: 'Wishlist', href: '/wishlist' },
      { id: 'f-cart', label: 'Shopping Cart', href: '/cart' },
    ],
  },
  {
    id: 'footer-care',
    title: 'Customer Care',
    items: [
      { id: 'f-contact', label: 'Contact', href: '/contact' },
      { id: 'f-faq', label: 'FAQ', href: '/faq' },
      { id: 'f-shipping', label: 'Shipping Policy', href: '/shipping-policy' },
      { id: 'f-returns', label: 'Returns Policy', href: '/returns-policy' },
    ],
  },
  {
    id: 'footer-brand',
    title: 'Explore',
    items: [
      { id: 'f-about', label: 'About', href: '/about' },
      { id: 'f-editorial', label: 'Editorial', href: '/editorial' },
      { id: 'f-reviews', label: 'Reviews', href: '/reviews' },
      { id: 'f-guide', label: 'Storefront Guide', href: '/pages/storefront-guide' },
    ],
  },
  {
    id: 'footer-legal',
    title: 'Account & Legal',
    items: [
      { id: 'f-login', label: 'Sign In', href: '/login' },
      { id: 'f-account', label: 'My Account', href: '/account' },
      { id: 'f-privacy', label: 'Privacy Policy', href: '/privacy-policy' },
      { id: 'f-terms', label: 'Terms & Conditions', href: '/terms-and-conditions' },
    ],
  },
];

export const STOREFRONT_BREADCRUMB_RULES: ReadonlyArray<BreadcrumbRouteRule> = [
  ...Object.values(STOREFRONT_ROUTES).map((route) => ({
    pattern: route.pattern,
    label: route.breadcrumbLabel,
  })),
  { pattern: '/categories', label: 'Categories', routable: false },
  { pattern: '/products', label: 'Products', routable: false },
  { pattern: '/pages', label: 'Pages', routable: false },
  { pattern: '/checkout/confirmation', label: 'Confirmation', routable: false },
];

/**
 * Generates consistent Next.js Metadata from the centralized Storefront route registry.
 */
export function createStorefrontMetadata(key: StorefrontRouteKey): Metadata {
  const route = STOREFRONT_ROUTES[key];
  return {
    title: key === 'home' ? { absolute: route.title } : route.title,
    description: route.description,
  };
}
