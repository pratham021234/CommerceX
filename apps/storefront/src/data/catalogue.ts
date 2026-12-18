export type DemoCategorySlug = 'new-arrivals' | 'apparel' | 'accessories' | 'homeware';

export type DemoPrimaryCategorySlug = 'apparel' | 'accessories' | 'homeware';

export type DemoProductType =
  | 'Outerwear'
  | 'Tops & Knitwear'
  | 'Bags & Carry'
  | 'Small Leather Goods'
  | 'Ceramics'
  | 'Table Textiles';

export type DemoProductBadge = 'Featured' | 'New Arrival' | 'Material Study';

export interface DemoCategory {
  readonly id: string;
  readonly slug: DemoCategorySlug;
  readonly name: string;
  readonly description: string;
  readonly bannerSummary: string;
  readonly href: `/categories/${DemoCategorySlug}`;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly isIllustrativeDemo: true;
}

export interface DemoProductImage {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
}

export interface DemoColorVariant {
  readonly id: string;
  readonly name: string;
  readonly swatchHex: string;
}

export interface DemoProductAttribute {
  readonly label: string;
  readonly value: string;
}

export interface DemoSizeGuideRow {
  readonly size: string;
  readonly chest: string;
  readonly shoulder: string;
  readonly sleeve: string;
  readonly length: string;
}

export interface DemoProduct {
  readonly id: string;
  readonly slug: string;
  readonly skuReference?: string;
  readonly name: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly categorySlug: DemoPrimaryCategorySlug;
  readonly productType: DemoProductType;
  readonly images: ReadonlyArray<DemoProductImage>;
  readonly samplePriceMinorUnits: number;
  readonly sampleCompareAtMinorUnits?: number;
  readonly colors: ReadonlyArray<DemoColorVariant>;
  readonly unavailableColorIds?: ReadonlyArray<string>;
  readonly sizes: ReadonlyArray<string>;
  readonly unavailableSizes?: ReadonlyArray<string>;
  readonly materialsAndCare?: ReadonlyArray<string>;
  readonly attributes: ReadonlyArray<DemoProductAttribute>;
  readonly badge?: DemoProductBadge;
  readonly featured: boolean;
  readonly isNewArrival: boolean;
  readonly releaseOrder: number;
  readonly relatedProductIds: ReadonlyArray<string>;
  readonly isIllustrativeDemo: true;
}

export const DEMO_APPAREL_SIZE_GUIDE: ReadonlyArray<DemoSizeGuideRow> = [
  {
    size: 'S',
    chest: '38–40 in (97–102 cm)',
    shoulder: '17.5 in (44.5 cm)',
    sleeve: '24.5 in (62 cm)',
    length: '27.5 in (70 cm)',
  },
  {
    size: 'M',
    chest: '40–42 in (102–107 cm)',
    shoulder: '18.2 in (46.5 cm)',
    sleeve: '25.2 in (64 cm)',
    length: '28.5 in (72.5 cm)',
  },
  {
    size: 'L',
    chest: '42–44 in (107–112 cm)',
    shoulder: '19.0 in (48.5 cm)',
    sleeve: '25.8 in (65.5 cm)',
    length: '29.2 in (74 cm)',
  },
  {
    size: 'XL',
    chest: '44–46 in (112–117 cm)',
    shoulder: '19.8 in (50.5 cm)',
    sleeve: '26.4 in (67 cm)',
    length: '30.0 in (76 cm)',
  },
];

export const DEMO_CATEGORIES: ReadonlyArray<DemoCategory> = [
  {
    id: 'cat-new-arrivals',
    slug: 'new-arrivals',
    name: 'New Arrivals',
    description: 'Seasonal textiles, stoneware, and travel essentials in balanced warm tones.',
    bannerSummary:
      'A cross-department lookbook of illustrative new-season garments, canvas carry pieces, and kiln-fired stoneware.',
    href: '/categories/new-arrivals',
    imageSrc: '/images/homepage/cat-new-arrivals.jpg',
    imageAlt:
      'Minimalist seasonal wardrobe arrangement with cream knitwear, cognac leather pouch, and stoneware cup',
    isIllustrativeDemo: true,
  },
  {
    id: 'cat-apparel',
    slug: 'apparel',
    name: 'Apparel',
    description: 'Breathable linen and organic-weave silhouettes tailored for daily layering.',
    bannerSummary:
      'Structured overshirts, linen chore coats, and midweight knitwear styled as illustrative catalogue examples.',
    href: '/categories/apparel',
    imageSrc: '/images/homepage/cat-apparel.jpg',
    imageAlt:
      'Draped natural linen jacket and olive woven shirt hanging on a wooden rail against warm plaster',
    isIllustrativeDemo: true,
  },
  {
    id: 'cat-accessories',
    slug: 'accessories',
    name: 'Accessories',
    description: 'Vegetable-tanned leather goods, solid hardware, and heavyweight canvas bags.',
    bannerSummary:
      'Everyday carry essentials crafted with duck canvas, vegetable-tanned hides, and solid brass fittings.',
    href: '/categories/accessories',
    imageSrc: '/images/homepage/cat-accessories.jpg',
    imageAlt:
      'Cognac leather bag strap detail paired with brass hardware and woven canvas pouch on travertine stone',
    isIllustrativeDemo: true,
  },
  {
    id: 'cat-homeware',
    slug: 'homeware',
    name: 'Homeware',
    description: 'Kiln-fired ceramic vessels and woven table textiles for understated spaces.',
    bannerSummary:
      'Tactile matte ceramics and washed flax textiles designed around calm dining and studio rituals.',
    href: '/categories/homeware',
    imageSrc: '/images/homepage/cat-homeware.jpg',
    imageAlt:
      'Matte terracotta ceramic pitcher, folded linen napkin, and stoneware cups arranged on an oak sideboard',
    isIllustrativeDemo: true,
  },
];

export const DEMO_PRODUCTS: ReadonlyArray<DemoProduct> = [
  {
    id: 'cx-prod-01',
    slug: 'merino-wool-overshirt',
    skuReference: 'CX-APP-001',
    name: 'Brushed Wool Blend Overshirt',
    shortDescription: 'Warm oatmeal twill overshirt designed for midweight layering.',
    description:
      'Tailored from a brushed merino wool-cotton twill weave with dual bellows chest pockets, matte horn-tone buttons, and cleanly felled interior seams. Shown here strictly as an illustrative CommerceX catalogue entry.',
    categorySlug: 'apparel',
    productType: 'Outerwear',
    images: [
      {
        id: 'img-01-front',
        src: '/images/homepage/prod-merino-overshirt.jpg',
        alt: 'Oatmeal wool-blend overshirt folded neatly on an alabaster studio backdrop',
        caption: 'Front folded studio view',
      },
      {
        id: 'img-01-editorial',
        src: '/images/homepage/hero-collection.jpg',
        alt: 'Folded linen and wool overshirts beside terracotta stoneware in natural sunlight',
        caption: 'Editorial table styling',
      },
      {
        id: 'img-01-rail',
        src: '/images/homepage/cat-apparel.jpg',
        alt: 'Natural woven outerwear hanging alongside olive poplin shirt',
        caption: 'Studio garment rail view',
      },
    ],
    samplePriceMinorUnits: 16500,
    sampleCompareAtMinorUnits: 19500,
    colors: [
      { id: 'oatmeal', name: 'Oatmeal', swatchHex: '#d6cfc2' },
      { id: 'olive', name: 'Olive', swatchHex: '#5c664d' },
      { id: 'charcoal', name: 'Charcoal', swatchHex: '#2c2926' },
    ],
    unavailableColorIds: ['charcoal'],
    sizes: ['S', 'M', 'L', 'XL'],
    materialsAndCare: [
      '65% virgin wool and 35% organic cotton twill weave',
      'Spot clean minor marks or air dry thoroughly between wears',
      'Dry clean gently with cool pressing only; do not tumble dry',
    ],
    attributes: [
      { label: 'Material Study', value: '65% Virgin Wool / 35% Organic Cotton Twill' },
      { label: 'Construction', value: 'Double-needle felled seams, dual chest pockets' },
      { label: 'Fit Profile', value: 'Relaxed boxy layer silhouette' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'Featured',
    featured: true,
    isNewArrival: true,
    releaseOrder: 12,
    relatedProductIds: ['cx-prod-02', 'cx-prod-03', 'cx-prod-04', 'cx-prod-05'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-02',
    slug: 'relaxed-linen-chore-jacket',
    skuReference: 'CX-APP-002',
    name: 'Relaxed Linen Chore Jacket',
    shortDescription: 'Unlined European flax chore coat with deep patch pockets.',
    description:
      'Cut cleanly with dropped shoulders and breathable plain-weave flax fabric for transitional studio wear. Presented as a sample multi-variant apparel record with no checkout or stock claims.',
    categorySlug: 'apparel',
    productType: 'Outerwear',
    images: [
      {
        id: 'img-02-main',
        src: '/images/homepage/cat-apparel.jpg',
        alt: 'Natural linen chore jacket hanging on a timber rail against warm plaster',
        caption: 'Garment rail drape view',
      },
      {
        id: 'img-02-lookbook',
        src: '/images/homepage/hero-collection.jpg',
        alt: 'Folded natural textile layers arranged on warm oak table',
        caption: 'Seasonal lookbook grouping',
      },
    ],
    samplePriceMinorUnits: 18500,
    colors: [
      { id: 'oatmeal', name: 'Oatmeal', swatchHex: '#d6cfc2' },
      { id: 'stone-grey', name: 'Stone Grey', swatchHex: '#8d8980' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    unavailableSizes: ['XL'],
    materialsAndCare: [
      '100% washed long-staple flax linen',
      'Machine wash cold with mild detergent on gentle cycle',
      'Line dry in shade; steam lightly while damp',
    ],
    attributes: [
      { label: 'Material Study', value: '100% Heavyweight Washed Flax Linen' },
      { label: 'Construction', value: 'Unlined french seams, three front patch pockets' },
      { label: 'Fit Profile', value: 'Easy layer over knitwear' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'New Arrival',
    featured: false,
    isNewArrival: true,
    releaseOrder: 11,
    relatedProductIds: ['cx-prod-01', 'cx-prod-03', 'cx-prod-04'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-03',
    slug: 'organic-olive-poplin-shirt',
    name: 'Organic Olive Poplin Shirt',
    shortDescription: 'Crisp matte-finished everyday shirt in compact organic cotton.',
    description:
      'Woven at high thread density for a smooth matte handfeel with subtle corozo nut buttons and box-pleat back yoke. Listed solely to demonstrate CommerceX catalogue filtering and attribute presentation.',
    categorySlug: 'apparel',
    productType: 'Tops & Knitwear',
    images: [
      {
        id: 'img-03-main',
        src: '/images/homepage/cat-apparel.jpg',
        alt: 'Olive organic cotton poplin shirt hanging beside oatmeal linen jacket',
        caption: 'Studio garment hanger view',
      },
      {
        id: 'img-03-texture',
        src: '/images/homepage/editorial-atelier.jpg',
        alt: 'Woven textile swatches and natural material samples on studio workbench',
        caption: 'Fabric swatch context',
      },
    ],
    samplePriceMinorUnits: 12000,
    colors: [
      { id: 'olive', name: 'Olive', swatchHex: '#5c664d' },
      { id: 'natural-canvas', name: 'Undyed Ecru', swatchHex: '#ede9df' },
    ],
    sizes: ['S', 'M', 'L'],
    attributes: [
      { label: 'Material Study', value: '100% Long-Staple Organic Cotton Poplin' },
      { label: 'Closure', value: 'Corozo nut buttons' },
      { label: 'Care Note', value: 'Cold gentle wash, line dry' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    featured: false,
    isNewArrival: false,
    releaseOrder: 6,
    relatedProductIds: ['cx-prod-01', 'cx-prod-02', 'cx-prod-04'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-04',
    slug: 'ribbed-merino-crewneck',
    name: 'Ribbed Merino Knit Crewneck',
    shortDescription: 'Full-fashioned cream knit sweater with saddle-shoulder seams.',
    description:
      'Knitted in a balanced five-gauge fisherman rib with structured ribbed collar and cuffs that retain shape across seasons. All attributes and pricing are illustrative demo data.',
    categorySlug: 'apparel',
    productType: 'Tops & Knitwear',
    images: [
      {
        id: 'img-04-main',
        src: '/images/homepage/cat-new-arrivals.jpg',
        alt: 'Cream ribbed wool sweater styled beside cognac pouch and ceramic cup',
        caption: 'Flat-lay knitwear study',
      },
      {
        id: 'img-04-alt',
        src: '/images/homepage/prod-merino-overshirt.jpg',
        alt: 'Warm oatmeal wool garment texture in studio light',
        caption: 'Woven wool companion view',
      },
    ],
    samplePriceMinorUnits: 14500,
    colors: [
      { id: 'natural-canvas', name: 'Undyed Cream', swatchHex: '#ede9df' },
      { id: 'charcoal', name: 'Charcoal', swatchHex: '#2c2926' },
    ],
    unavailableColorIds: ['charcoal'],
    sizes: ['S', 'M', 'L', 'XL'],
    materialsAndCare: [
      '65% virgin wool and 35% organic cotton twill weave',
      'Spot clean minor marks or air dry thoroughly between wears',
      'Dry clean gently with cool pressing only; do not tumble dry',
    ],
    attributes: [
      { label: 'Material Study', value: '100% Combed Merino Yarn' },
      { label: 'Gauge', value: '5-gauge half-cardigan rib' },
      { label: 'Construction', value: 'Linked saddle shoulders' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'Material Study',
    featured: false,
    isNewArrival: false,
    releaseOrder: 8,
    relatedProductIds: ['cx-prod-01', 'cx-prod-02', 'cx-prod-03'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-05',
    slug: 'heavyweight-canvas-tote',
    name: 'Heavyweight Field Canvas Tote',
    shortDescription: 'Unbleached duck canvas carryall with vegetable-tanned bridle handles.',
    description:
      'Built from tightly woven unbleached 18oz cotton canvas reinforced with copper-toned rivets and full-grain terracotta leather handles. Illustrative showcase item only.',
    categorySlug: 'accessories',
    productType: 'Bags & Carry',
    images: [
      {
        id: 'img-05-main',
        src: '/images/homepage/prod-canvas-tote.jpg',
        alt: 'Structured unbleached canvas tote bag with terracotta-brown leather handles in studio light',
        caption: 'Primary upright studio view',
      },
      {
        id: 'img-05-detail',
        src: '/images/homepage/cat-accessories.jpg',
        alt: 'Cognac vegetable-tanned leather handle detail and brushed brass hardware',
        caption: 'Handle & brass buckle detail',
      },
    ],
    samplePriceMinorUnits: 11500,
    colors: [
      { id: 'natural-canvas', name: 'Natural Canvas', swatchHex: '#ede9df' },
      { id: 'saddle-cognac', name: 'Saddle Cognac', swatchHex: '#9a5833' },
    ],
    sizes: [],
    attributes: [
      { label: 'Body Material', value: '18oz Unbleached Cotton Duck Canvas' },
      { label: 'Handles', value: 'Full-grain vegetable-tanned leather straps' },
      { label: 'Hardware', value: 'Brushed brass rivets' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'Featured',
    featured: true,
    isNewArrival: true,
    releaseOrder: 10,
    relatedProductIds: ['cx-prod-06', 'cx-prod-07', 'cx-prod-08'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-06',
    slug: 'vegetable-tanned-cardholder',
    name: 'Vegetable-Tanned Cardholder',
    shortDescription: 'Minimalist stitched pocket cardholder cut from saddle-brown bridle hide.',
    description:
      'Three-slot slim wallet crafted from burnished full-grain leather with waxed linen lockstitching. Shown with sample pricing to demonstrate Accessories filtering and gallery behavior.',
    categorySlug: 'accessories',
    productType: 'Small Leather Goods',
    images: [
      {
        id: 'img-06-main',
        src: '/images/homepage/prod-leather-cardholder.jpg',
        alt: 'Minimalist stitched saddle-brown leather cardholder on warm stone backdrop',
        caption: 'Overhead studio profile',
      },
      {
        id: 'img-06-companion',
        src: '/images/homepage/cat-accessories.jpg',
        alt: 'Vegetable-tanned cognac leather accessories arranged on travertine',
        caption: 'Leather tone comparison',
      },
    ],
    samplePriceMinorUnits: 6800,
    colors: [
      { id: 'saddle-cognac', name: 'Saddle Cognac', swatchHex: '#9a5833' },
      { id: 'charcoal', name: 'Espresso Bark', swatchHex: '#3f2e25' },
    ],
    sizes: [],
    attributes: [
      { label: 'Leather Type', value: 'Full-grain vegetable-tanned cowhide' },
      { label: 'Stitching', value: 'Waxed heavy-gauge linen thread' },
      { label: 'Capacity', value: 'Three flat card slots + central note pocket' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'Featured',
    featured: true,
    isNewArrival: false,
    releaseOrder: 7,
    relatedProductIds: ['cx-prod-05', 'cx-prod-07', 'cx-prod-08'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-07',
    slug: 'zippered-bridle-travel-pouch',
    name: 'Zippered Bridle Travel Pouch',
    shortDescription: 'Compact structured organizer pouch in oiled cognac leather.',
    description:
      'Designed to stow cables, notebooks, or daily small goods with a smooth brass teeth zipper and soft unbleached cotton lining. Illustrative demo catalogue product.',
    categorySlug: 'accessories',
    productType: 'Small Leather Goods',
    images: [
      {
        id: 'img-07-main',
        src: '/images/homepage/cat-new-arrivals.jpg',
        alt: 'Oiled cognac zippered leather pouch beside stoneware cup and folded knitwear',
        caption: 'Flat-lay travel grouping',
      },
      {
        id: 'img-07-detail',
        src: '/images/homepage/prod-leather-cardholder.jpg',
        alt: 'Saddle leather stitching close-up on stone surface',
        caption: 'Saddle hide finish study',
      },
    ],
    samplePriceMinorUnits: 8400,
    sampleCompareAtMinorUnits: 9800,
    colors: [{ id: 'saddle-cognac', name: 'Saddle Cognac', swatchHex: '#9a5833' }],
    sizes: [],
    attributes: [
      { label: 'Exterior', value: 'Oiled bridle leather' },
      { label: 'Closure', value: 'Solid brass zip hardware' },
      { label: 'Lining', value: 'Natural herringbone cotton canvas' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'New Arrival',
    featured: false,
    isNewArrival: true,
    releaseOrder: 9,
    relatedProductIds: ['cx-prod-05', 'cx-prod-06', 'cx-prod-08'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-08',
    slug: 'brass-buckle-daypack-strap',
    name: 'Brass Buckle Crossbody Strap',
    shortDescription: 'Replaceable cognac leather shoulder strap with sand-cast hardware.',
    description:
      'Heavy-weight shoulder strap featuring punched sizing notches, beveled edges, and solid brass swivel clips compatible with canvas carry bags. Illustrative catalogue record only.',
    categorySlug: 'accessories',
    productType: 'Bags & Carry',
    images: [
      {
        id: 'img-08-main',
        src: '/images/homepage/cat-accessories.jpg',
        alt: 'Cognac leather strap with brushed brass buckle resting on travertine plinth',
        caption: 'Buckle & edge finish view',
      },
      {
        id: 'img-08-bag',
        src: '/images/homepage/prod-canvas-tote.jpg',
        alt: 'Canvas carryall paired with saddle leather straps',
        caption: 'Bag pairing context',
      },
    ],
    samplePriceMinorUnits: 5400,
    colors: [
      { id: 'saddle-cognac', name: 'Saddle Cognac', swatchHex: '#9a5833' },
      { id: 'oatmeal', name: 'Natural Undyed', swatchHex: '#d6cfc2' },
    ],
    sizes: [],
    attributes: [
      { label: 'Material', value: '4mm Bridle Strap Leather' },
      { label: 'Hardware', value: 'Sand-cast brushed solid brass buckle' },
      { label: 'Adjustability', value: 'Seven punched buckle settings' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    featured: false,
    isNewArrival: false,
    releaseOrder: 3,
    relatedProductIds: ['cx-prod-05', 'cx-prod-06', 'cx-prod-07'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-09',
    slug: 'kiln-stoneware-carafe-set',
    name: 'Kiln Terracotta Carafe Set',
    shortDescription: 'Matte terracotta stoneware carafe paired with two matching tumblers.',
    description:
      'Wheel-thrown terracotta clay vessel finished with an understated raw exterior slip and food-safe interior glaze. Demonstrates Homeware presentation using indicative sample pricing.',
    categorySlug: 'homeware',
    productType: 'Ceramics',
    images: [
      {
        id: 'img-09-main',
        src: '/images/homepage/prod-stoneware-carafe.jpg',
        alt: 'Matte terracotta stoneware carafe with two ceramic tumblers on alabaster plinth',
        caption: 'Carafe & tumbler trio view',
      },
      {
        id: 'img-09-sideboard',
        src: '/images/homepage/cat-homeware.jpg',
        alt: 'Terracotta ceramic pitcher and cups arranged on an oak sideboard',
        caption: 'Oak sideboard styling',
      },
      {
        id: 'img-09-atelier',
        src: '/images/homepage/editorial-atelier.jpg',
        alt: 'Unglazed stoneware ceramic piece resting on artisan timber bench',
        caption: 'Studio clay process context',
      },
    ],
    samplePriceMinorUnits: 9200,
    colors: [
      { id: 'terracotta', name: 'Warm Terracotta', swatchHex: '#9a3412' },
      { id: 'stone-grey', name: 'Chalk Stone', swatchHex: '#c7c1b8' },
    ],
    sizes: [],
    attributes: [
      { label: 'Clay Body', value: 'High-fired iron-rich stoneware' },
      { label: 'Finish', value: 'Raw satin exterior / clear glazed interior' },
      { label: 'Set Includes', value: 'One carafe and two matching tumblers' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'Featured',
    featured: true,
    isNewArrival: true,
    releaseOrder: 10,
    relatedProductIds: ['cx-prod-10', 'cx-prod-11', 'cx-prod-12'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-10',
    slug: 'terracotta-pouring-pitcher',
    name: 'Terracotta Studio Pitcher',
    shortDescription: 'Sculptural matte ceramic pitcher shaped for table water or stems.',
    description:
      'High-fired terracotta vessel with pulled handle geometry and gentle pouring lip for calm everyday table service. Illustrative demo product entry without active inventory.',
    categorySlug: 'homeware',
    productType: 'Ceramics',
    images: [
      {
        id: 'img-10-main',
        src: '/images/homepage/cat-homeware.jpg',
        alt: 'Matte terracotta ceramic pitcher beside linen napkin and cups on oak sideboard',
        caption: 'Tabletop pitcher study',
      },
      {
        id: 'img-10-set',
        src: '/images/homepage/prod-stoneware-carafe.jpg',
        alt: 'Kiln terracotta stoneware ceramic forms in studio light',
        caption: 'Glaze & clay tone detail',
      },
    ],
    samplePriceMinorUnits: 7800,
    colors: [{ id: 'terracotta', name: 'Warm Terracotta', swatchHex: '#9a3412' }],
    sizes: [],
    attributes: [
      { label: 'Clay Body', value: 'Red-iron terracotta stoneware' },
      { label: 'Care Note', value: 'Hand wash recommended' },
      { label: 'Finish', value: 'Unglazed matte exterior' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'New Arrival',
    featured: false,
    isNewArrival: true,
    releaseOrder: 9,
    relatedProductIds: ['cx-prod-09', 'cx-prod-11', 'cx-prod-12'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-11',
    slug: 'speckled-stoneware-espresso-pair',
    name: 'Speckled Stoneware Cup Pair',
    shortDescription: 'Two handleless speckled ceramic vessels sized for morning pour-overs.',
    description:
      'Thrown from speckled buff stoneware clay with delicate iron flecks surfacing through a silky chalk glaze. Illustrative sample data only.',
    categorySlug: 'homeware',
    productType: 'Ceramics',
    images: [
      {
        id: 'img-11-main',
        src: '/images/homepage/cat-homeware.jpg',
        alt: 'Two speckled warm white stoneware cups beside terracotta ceramic pitcher',
        caption: 'Sideboard ceramic pairing',
      },
      {
        id: 'img-11-flatlay',
        src: '/images/homepage/cat-new-arrivals.jpg',
        alt: 'Speckled ceramic cup styled on travertine stone',
        caption: 'Travertine stone flat-lay',
      },
    ],
    samplePriceMinorUnits: 4800,
    colors: [
      { id: 'stone-grey', name: 'Chalk Speckle', swatchHex: '#c7c1b8' },
      { id: 'terracotta', name: 'Warm Terracotta', swatchHex: '#9a3412' },
    ],
    sizes: [],
    attributes: [
      { label: 'Clay Body', value: 'Speckled stoneware' },
      { label: 'Set Count', value: 'Pair of two handleless cups' },
      { label: 'Finish', value: 'Satin chalk mineral glaze' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    featured: false,
    isNewArrival: false,
    releaseOrder: 4,
    relatedProductIds: ['cx-prod-09', 'cx-prod-10', 'cx-prod-12'],
    isIllustrativeDemo: true,
  },
  {
    id: 'cx-prod-12',
    slug: 'washed-flax-table-napkin-set',
    name: 'Washed Flax Table Napkin Set',
    shortDescription: 'Set of four mitered-hem linen napkins woven in natural warm grey.',
    description:
      'Softened washed linen table textiles finished with wide mitered corners for understated everyday meals. Illustrative demo product entry without cart functionality.',
    categorySlug: 'homeware',
    productType: 'Table Textiles',
    images: [
      {
        id: 'img-12-main',
        src: '/images/homepage/cat-homeware.jpg',
        alt: 'Folded natural linen table napkin styled alongside ceramic cups on oak table',
        caption: 'Oak table textile detail',
      },
      {
        id: 'img-12-swatches',
        src: '/images/homepage/editorial-atelier.jpg',
        alt: 'Unbleached linen fabric swatches paired with ceramic bowl in soft daylight',
        caption: 'Loom textile weave view',
      },
    ],
    samplePriceMinorUnits: 6200,
    colors: [
      { id: 'natural-canvas', name: 'Natural Flax', swatchHex: '#ede9df' },
      { id: 'stone-grey', name: 'Stone Grey', swatchHex: '#8d8980' },
    ],
    sizes: [],
    attributes: [
      { label: 'Material', value: '100% European Washed Linen' },
      { label: 'Edge Detail', value: '2cm mitered hems' },
      { label: 'Set Count', value: 'Set of four matching napkins' },
      { label: 'Data Status', value: 'Illustrative demo entry (no live stock)' },
    ],
    badge: 'Material Study',
    featured: false,
    isNewArrival: false,
    releaseOrder: 5,
    relatedProductIds: ['cx-prod-09', 'cx-prod-10', 'cx-prod-11'],
    isIllustrativeDemo: true,
  },
];
