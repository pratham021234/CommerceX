import { formatSamplePrice } from '../lib/catalogue';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from './catalogue';

export interface HomepageAnnouncement {
  readonly id: string;
  readonly badge: string;
  readonly message: string;
  readonly linkLabel: string;
  readonly linkHref: string;
}

export interface HomepageCtaLink {
  readonly label: string;
  readonly href: string;
}

export interface HomepageHeroContent {
  readonly eyebrow: string;
  readonly headline: string;
  readonly description: string;
  readonly primaryCta: HomepageCtaLink;
  readonly secondaryCta: HomepageCtaLink;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
}

export interface DemoCategoryItem {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly href: `/categories/${string}`;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly isIllustrativeDemo: true;
}

export interface DemoProductItem {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly categoryLabel: string;
  readonly materialNote: string;
  readonly samplePriceDisplay: string;
  readonly href: `/products/${string}`;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly isIllustrativeDemo: true;
}

export interface HomepageEditorialContent {
  readonly eyebrow: string;
  readonly headline: string;
  readonly description: string;
  readonly cta: HomepageCtaLink;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

export interface BrandValueItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

export interface HomepageNewsletterContent {
  readonly eyebrow: string;
  readonly headline: string;
  readonly description: string;
  readonly emailLabel: string;
  readonly emailPlaceholder: string;
  readonly hint: string;
  readonly submitLabel: string;
  readonly demoSuccessTitle: string;
  readonly demoSuccessMessage: string;
  readonly invalidEmailMessage: string;
  readonly isDemoOnly: true;
}

export const HOMEPAGE_ANNOUNCEMENT: HomepageAnnouncement = {
  id: 'seasonal-preview-2026',
  badge: 'Illustrative Preview',
  message:
    'CommerceX storefront preview — curated categories and sample merchandising with no active checkout.',
  linkLabel: 'Explore route map via Shop',
  linkHref: '/shop',
};

export const HOMEPAGE_HERO: HomepageHeroContent = {
  eyebrow: 'Seasonal Lookbook Preview',
  headline: 'Measured essentials crafted for quiet everyday rituals',
  description:
    'Explore the CommerceX retail experience: tactile garments, honest tableware, and considered carry essentials presented in an independently engineered storefront showcase.',
  primaryCta: {
    label: 'Browse Shop',
    href: '/shop',
  },
  secondaryCta: {
    label: 'Read the Editorial',
    href: '/editorial',
  },
  imageSrc: '/images/homepage/hero-collection.jpg',
  imageAlt:
    'Folded linen overshirts beside a matte terracotta ceramic vessel on a sunlit oak table against warm plaster walls',
  imageWidth: 1200,
  imageHeight: 900,
};

export const HOMEPAGE_CATEGORIES: ReadonlyArray<DemoCategoryItem> = DEMO_CATEGORIES.map(
  (category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description,
    href: category.href,
    imageSrc: category.imageSrc,
    imageAlt: category.imageAlt,
    isIllustrativeDemo: category.isIllustrativeDemo,
  }),
);

export const HOMEPAGE_FEATURED_PRODUCTS: ReadonlyArray<DemoProductItem> = DEMO_PRODUCTS.filter(
  (product) => product.featured,
).map((product) => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  categoryLabel: `${DEMO_CATEGORIES.find((c) => c.slug === product.categorySlug)?.name ?? product.categorySlug} · Illustrative Item`,
  materialNote: product.shortDescription,
  samplePriceDisplay: formatSamplePrice(product.samplePriceMinorUnits),
  href: `/products/${product.slug}`,
  imageSrc: product.images[0]?.src ?? '/images/homepage/prod-merino-overshirt.jpg',
  imageAlt: product.images[0]?.alt ?? product.name,
  isIllustrativeDemo: product.isIllustrativeDemo,
}));

export const HOMEPAGE_EDITORIAL: HomepageEditorialContent = {
  eyebrow: 'CommerceX Journal',
  headline: 'Material discipline paired with transparent digital engineering',
  description:
    'CommerceX pairs a calm, tactile retail point of view with modular software architecture. Every layout pattern shown here—from category discovery to product detail links—mirrors how customer-facing experiences cleanly separate visual merchandising from server-authoritative commerce services.',
  cta: {
    label: 'Explore Editorial Stories',
    href: '/editorial',
  },
  imageSrc: '/images/homepage/editorial-atelier.jpg',
  imageAlt:
    'Retail studio workbench displaying linen textile swatches, an unglazed terracotta ceramic bowl, and timber blocks in natural light',
};

export const HOMEPAGE_BRAND_VALUES: ReadonlyArray<BrandValueItem> = [
  {
    id: 'val-curation',
    title: 'Focused Material Selection',
    description:
      'Organized around concise, durable collections rather than cluttered endless-scroll catalogues.',
  },
  {
    id: 'val-clarity',
    title: 'Transparent Experience Architecture',
    description:
      'Demo items and sample prices are explicitly marked until live catalogue and pricing APIs are connected.',
  },
  {
    id: 'val-accessibility',
    title: 'Inclusive & Keyboard-Ready Interface',
    description:
      'Built on semantic HTML, logical headings, high-contrast color tokens, and reduced-motion respect.',
  },
];

export const HOMEPAGE_NEWSLETTER: HomepageNewsletterContent = {
  eyebrow: 'Editorial Dispatch (Demo)',
  headline: 'Preview storefront release notes & seasonal lookbooks',
  description:
    'This interactive form demonstrates local client validation and accessible error feedback. No backend mailing service is connected.',
  emailLabel: 'Email address',
  emailPlaceholder: 'reader@example.com',
  hint: 'Demo preview only — entered email addresses are checked locally and never stored or transmitted.',
  submitLabel: 'Validate Demo Signup',
  demoSuccessTitle: 'Demo Validation Passed — Not Saved',
  demoSuccessMessage:
    'Your email format passed local client validation. Because no mailing integration exists in Step 1.4, no subscription was recorded or sent.',
  invalidEmailMessage: 'Please enter a valid email address format (for example, name@example.com).',
  isDemoOnly: true,
};
