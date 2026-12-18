# CommerceX Storefront Homepage Architecture

This document records the information architecture, reusable component composition, illustrative demo content rules, image asset provenance, responsive grid strategy, accessibility baseline, and performance choices for the **CommerceX Customer Storefront Homepage** (`apps/storefront/src/app/page.tsx`).

> **Platform Boundary:** CommerceX is an independent B2C commerce engineering project. No real inventory, pricing engine, cart mutations, mailing list persistence, or Salesforce B2C Commerce (`SFCC`) integration exists at Phase 1, Step 1.4.

---

## 1. Homepage Section Hierarchy

The homepage follows an editorial retail sequence inside `StorefrontShell`:

1. **Announcement Bar (`AnnouncementBar`):** Compact high-contrast banner positioned above the primary navigation header communicating the illustrative storefront preview status, linking to `/shop`, and providing an accessible dismiss toggle.
2. **Hero Section (`HeroSection`):** Asymmetric two-column layout pairing an editorial lookbook headline (`h1`), concise copy, primary CTA (`/shop`), and secondary CTA (`/editorial`) with a prioritized hero photograph (`hero-collection.jpg`).
3. **Category Discovery (`CategoryGrid` & `CategoryCard`):** Four illustrative category cards (`New Arrivals`, `Apparel`, `Accessories`, `Homeware`) linking directly to `/categories/[slug]`.
4. **Featured Collection (`FeaturedCollection` & `ProductCard`):** Four clearly labeled demonstration product cards displaying studio imagery, category/material context, and sample prices (`Sample: $...`) linking to `/products/[slug]` without purchase or cart/wishlist controls.
5. **Editorial Story (`EditorialFeature`):** Visual material-craft storytelling band on warm elevated surface linking to `/editorial`.
6. **Experience Principles (`BrandValues`):** Restrained three-column grid presenting design and accessibility principles without unverified delivery guarantees or fabricated metrics.
7. **Newsletter Presentation (`NewsletterSection`):** Client-side validated email input (`@commercex/ui` `Input` + `Button`) providing local format validation feedback while explicitly stating no addresses are stored or transmitted.
8. **Footer (`StorefrontFooter`):** Preserves brand identity, all four navigation groups (Shopping, Customer Care, Explore, Account & Legal), and storefront copyright notice.

---

## 2. Reusable Components (`apps/storefront/src/components/homepage/`)

| Component                            | Rendering Mode          | Responsibility                                                                                              |
| :----------------------------------- | :---------------------- | :---------------------------------------------------------------------------------------------------------- |
| `AnnouncementBar`                    | Client (`'use client'`) | Accessible dismissible storefront notice placed above the primary header.                                   |
| `HeroSection`                        | Server                  | Primary visual centerpiece with prioritized hero media and dual CTAs.                                       |
| `CategoryGrid` / `CategoryCard`      | Server                  | Uniform `4 -> 2 -> 1` responsive card grid linking to `/categories/[slug]`.                                 |
| `FeaturedCollection` / `ProductCard` | Server                  | Uniform `4 -> 2 -> 1` illustrative product showcase linking to `/products/[slug]`.                          |
| `EditorialFeature`                   | Server                  | Asymmetric split media/narrative block linking to `/editorial`.                                             |
| `BrandValues`                        | Server                  | Three-column experience principles row with terracotta accent dividers.                                     |
| `NewsletterSection`                  | Client (`'use client'`) | Local email format validation demo with accessible error (`role="alert"`) and honest demo status (`Alert`). |

Page-level orchestration resides exclusively in `apps/storefront/src/app/page.tsx`, sourcing all typed copy and links from `apps/storefront/src/data/homepage.ts`.

---

## 3. Demo Content & Asset Provenance

- **Typed Content Module:** `apps/storefront/src/data/homepage.ts` centralizes hero copy, illustrative categories (`isIllustrativeDemo: true`), sample products (`Sample: $...`), editorial text, brand principles, and newsletter demo messages.
- **Image Assets (`apps/storefront/public/images/homepage/`):** All storefront homepage images are original assets generated locally via the project's image-generation tool and stored in the repository under `public/images/homepage/`. No external hotlinks, third-party CDN URLs, or copyrighted retail campaign photos are referenced.
- **Honest Boundaries:** Zero fake reviews, sales counts, stock figures, delivery promises, or functional checkout buttons appear on the homepage.

---

## 4. Responsive Design Strategy

Homepage layout styles (`Homepage.module.css` and `StorefrontShell.module.css`) target `360px`, `390px`, `768px`, `1024px`, and `1440px` viewports using two clean breakpoints (`1024px` and `640px`):

- **Desktop (`> 1024px`):** Side-by-side Hero, Editorial, Newsletter panels; 4-column category/product grids; 3-column brand values.
- **Tablet (`<= 1024px`):** Single-column Hero/Editorial/Newsletter stacks; 2-column category/product grids; adaptive vertical rhythm.
- **Mobile (`<= 640px`):** Single-column card grids, full-width responsive newsletter submit row, constrained hero media height, and collapsed topbar navigation menu (`<= 900px`).

---

## 5. Accessibility & Performance Decisions

- **Accessibility (WCAG 2.2 AA Target):** Single `h1` in `HeroSection` followed cleanly by `h2`/`h3` section hierarchies; high-contrast terracotta accent tokens (`--cx-color-accent: #9a3412` on light surfaces, `--cx-color-primary-contrast: #fafaf9` focus outlines inside dark announcement bar); visible focus states; descriptive `alt` text on photography and `aria-hidden="true"` on decorative bars; hover zoom disabled cleanly under `@media (prefers-reduced-motion: reduce)`. Formal assistive-technology/Playwright browser testing is not yet configured and is not claimed as complete.
- **Performance:** Only `AnnouncementBar` and `NewsletterSection` run client JavaScript; hero, category, product, editorial, and value sections are React Server Components. Next.js `<Image>` prevents Cumulative Layout Shift via explicit intrinsic dimensions and aspect-ratio frames, uses `preload` on the above-the-fold hero image, and lazy-loads below-the-fold imagery by default.

---

## 6. Future Integration Points

In Phase 2+, `apps/storefront/src/app/page.tsx` will replace static imports from `src/data/homepage.ts` with typed API requests targeting `/api/v1` endpoints (`@commercex/contracts`) for published categories, featured merchandising collections, live server-authoritative pricing, and newsletter subscriptions while retaining the exact reusable card/section components established here.
