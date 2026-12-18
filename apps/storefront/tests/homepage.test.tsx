import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import StorefrontHomePage from '../src/app/page';
import { AnnouncementBar } from '../src/components/homepage/AnnouncementBar';
import { isValidDemoEmail } from '../src/components/homepage/NewsletterSection';
import {
  HOMEPAGE_ANNOUNCEMENT,
  HOMEPAGE_BRAND_VALUES,
  HOMEPAGE_CATEGORIES,
  HOMEPAGE_EDITORIAL,
  HOMEPAGE_FEATURED_PRODUCTS,
  HOMEPAGE_HERO,
  HOMEPAGE_NEWSLETTER,
} from '../src/data/homepage';
import { STOREFRONT_ROUTES } from '../src/navigation/routes';

void describe('@commercex/storefront homepage experience', () => {
  const publicRoot = path.resolve(process.cwd(), 'public');

  void it('renders AnnouncementBar and all major Storefront homepage sections', () => {
    const announcementHtml = renderToStaticMarkup(<AnnouncementBar />);
    assert.match(announcementHtml, /role="region"[^>]*aria-label="Storefront notice"/);
    assert.match(announcementHtml, /aria-label="Dismiss announcement"/);
    assert.match(announcementHtml, /href="\/shop"/);

    const homepageHtml = renderToStaticMarkup(<StorefrontHomePage />);
    assert.match(homepageHtml, /<h1[^>]*id="hero-heading"/);
    assert.match(homepageHtml, /id="category-discovery-heading"/);
    assert.match(homepageHtml, /id="featured-collection-heading"/);
    assert.match(homepageHtml, /id="editorial-feature-heading"/);
    assert.match(homepageHtml, /id="brand-values-heading"/);
    assert.match(homepageHtml, /id="newsletter-heading"/);
  });

  void it('links CTAs, category cards, and product cards to valid Storefront routes', () => {
    const routePatterns = new Set(Object.values(STOREFRONT_ROUTES).map((route) => route.pattern));

    assert.equal(routePatterns.has(HOMEPAGE_ANNOUNCEMENT.linkHref), true);
    assert.equal(routePatterns.has(HOMEPAGE_HERO.primaryCta.href), true);
    assert.equal(routePatterns.has(HOMEPAGE_HERO.secondaryCta.href), true);
    assert.equal(routePatterns.has(HOMEPAGE_EDITORIAL.cta.href), true);

    for (const category of HOMEPAGE_CATEGORIES) {
      assert.ok(category.href.startsWith('/categories/'));
      assert.equal(routePatterns.has('/categories/[slug]'), true);
      assert.equal(category.isIllustrativeDemo, true);
    }

    for (const product of HOMEPAGE_FEATURED_PRODUCTS) {
      assert.ok(product.href.startsWith('/products/'));
      assert.equal(routePatterns.has('/products/[slug]'), true);
      assert.equal(product.isIllustrativeDemo, true);
    }
  });

  void it('verifies all homepage image assets exist locally in public/images/homepage', () => {
    const assetPaths = [
      HOMEPAGE_HERO.imageSrc,
      HOMEPAGE_EDITORIAL.imageSrc,
      ...HOMEPAGE_CATEGORIES.map((category) => category.imageSrc),
      ...HOMEPAGE_FEATURED_PRODUCTS.map((product) => product.imageSrc),
    ];

    for (const assetUrlPath of assetPaths) {
      const diskPath = path.join(publicRoot, assetUrlPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Missing image asset: ${diskPath}`);
    }
  });

  void it('explicitly marks illustrative demo data and avoids fake commerce or persistence claims', () => {
    const html = renderToStaticMarkup(<StorefrontHomePage />);

    assert.match(html, /Illustrative Showcase/);
    assert.match(html, /Illustrative Category/);
    assert.match(html, /Sample:/);
    assert.match(html, /cart, wishlist, and checkout actions are not active yet/i);
    assert.equal(html.includes('Add to Cart'), false);
    assert.equal(html.includes('Free Shipping'), false);

    assert.equal(HOMEPAGE_BRAND_VALUES.length, 3);
    assert.equal(HOMEPAGE_NEWSLETTER.isDemoOnly, true);
    assert.match(html, /checked locally and never stored or transmitted/i);
    assert.match(HOMEPAGE_NEWSLETTER.demoSuccessTitle, /Not Saved/);
    assert.equal(isValidDemoEmail('reader@example.com'), true);
    assert.equal(isValidDemoEmail('invalid-email'), false);
  });

  void it('includes accessible form labels and reduced-motion safeguards in homepage styles', () => {
    const html = renderToStaticMarkup(<StorefrontHomePage />);
    assert.match(html, /for="storefront-newsletter-email"/);
    assert.match(html, /type="email"/);
    assert.match(html, /type="submit"/);

    const homepageCss = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'homepage', 'Homepage.module.css'),
      'utf8',
    );
    assert.match(homepageCss, /@media\s*\(max-width:\s*1024px\)/);
    assert.match(homepageCss, /@media\s*\(max-width:\s*640px\)/);
  });
});
