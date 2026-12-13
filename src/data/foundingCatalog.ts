import { CategoryRecord, Product, ProductCost, SiteSettings } from '../types/domain';

export const BRAND_IMAGES = {
  heroCampus: '/src/assets/images/hero_varsity_campus_1797152587181.jpg',
  varsityJacket: '/src/assets/images/product_varsity_jacket_1797152586123.jpg',
  batchHoodie: '/src/assets/images/product_batch_hoodie_1797152586668.jpg',
  farewellTee: '/src/assets/images/product_farewell_tee_1797152587944.jpg',
  giftBox: '/src/assets/images/product_gift_box_1797152588030.jpg',
  atelierCraft: '/src/assets/images/custom_craftsmanship_studio_1797152588259.jpg',
};

export interface CollectionLine {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  categoryFilter: string;
  imageUrl: string;
}

export const TLB_COLLECTIONS: CollectionLine[] = [
  {
    id: 'tlb-essentials',
    code: '01',
    name: 'TLB ESSENTIALS',
    subtitle: '420 GSM Heavy Fleece & Everyday Silhouettes',
    description: 'Drop-shoulder oversized hoodies and heavyweight combed tees engineered for daily campus wear.',
    categoryFilter: 'Custom Hoodies',
    imageUrl: BRAND_IMAGES.batchHoodie,
  },
  {
    id: 'tlb-varsity',
    code: '02',
    name: 'TLB VARSITY',
    subtitle: 'Heritage Melton Wool & Chenille Craft',
    description: 'Structured varsity outerwear featuring custom chenille crests, striped ribbing, and batch numbering.',
    categoryFilter: 'Varsity Jackets',
    imageUrl: BRAND_IMAGES.varsityJacket,
  },
  {
    id: 'tlb-batch',
    code: '03',
    name: 'TLB BATCH',
    subtitle: 'Class-Of Editions & Farewell Apparel',
    description: 'Commemorative batch hoodies, rag-day jerseys, and signature back-roster t-shirts.',
    categoryFilter: 'Farewell Merchandise',
    imageUrl: BRAND_IMAGES.heroCampus,
  },
  {
    id: 'tlb-moments',
    code: '04',
    name: 'TLB MOMENTS',
    subtitle: 'Graduation Keepsake Boxes & Artifacts',
    description: 'Rigid foil-stamped presentation boxes, brass crest pins, woven lanyards, and memory journals.',
    categoryFilter: 'Gift Boxes',
    imageUrl: BRAND_IMAGES.giftBox,
  },
  {
    id: 'tlb-custom',
    code: '05',
    name: 'TLB CUSTOM',
    subtitle: 'Bespoke School, Club & Event Runs',
    description: 'End-to-end bulk fabrication for school councils, science fests, MUNs, and sports houses.',
    categoryFilter: 'Event Merchandise',
    imageUrl: BRAND_IMAGES.atelierCraft,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  announcementText: 'Custom school & batch merchandise orders open — request a free mockup.',
  announcementEnabled: false,
  heroHeadline: 'School Days. Forever.',
  heroSubheadline:
    'From the last bench to lifelong memories. Discover premium merchandise made for your batch, your crew, and every unforgettable moment.',
  whatsappNumber: '',
  contactEmail: 'hello@thelastbench.bd',
  starterCommissionRate: 3,
  activeCommissionRate: 4,
  topPerformerCommissionRate: 5,
  personalizationFeeBdt: 120,
  customDesignFeeBdt: 1500,
  preLaunchMode: true,
  enableDirectCheckout: true,
  enableAmbassadorApplications: true,
};

export const DEFAULT_CATEGORIES: CategoryRecord[] = [
  {
    id: 'cat-varsity-jackets',
    name: 'Varsity Jackets',
    slug: 'varsity-jackets',
    description: 'Melton wool-blend body with cream sleeves and chenille batch crests.',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'cat-custom-hoodies',
    name: 'Custom Hoodies',
    slug: 'custom-hoodies',
    description: '420 GSM brushed fleece hoodies engineered for winter batch drops.',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'cat-school-tshirts',
    name: 'School T-Shirts',
    slug: 'school-tshirts',
    description: '240 GSM combed cotton boxy tees for clubs, houses, and sports.',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'cat-graduation-merch',
    name: 'Graduation Merchandise',
    slug: 'graduation-merchandise',
    description: 'Commemorative sashes, caps, pins, and Class-of keepsakes.',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'cat-farewell-merch',
    name: 'Farewell Merchandise',
    slug: 'farewell-merchandise',
    description: 'Batch-numbered farewell kits with signature back prints.',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'cat-custom-accessories',
    name: 'Custom Accessories',
    slug: 'custom-accessories',
    description: 'Structured caps, woven lanyards, enamel crests, and canvas totes.',
    sortOrder: 6,
    active: true,
  },
  {
    id: 'cat-gift-boxes',
    name: 'Gift Boxes',
    slug: 'gift-boxes',
    description: 'Rigid matte presentation boxes curated for senior farewells.',
    sortOrder: 7,
    active: true,
  },
  {
    id: 'cat-event-merch',
    name: 'Event Merchandise',
    slug: 'event-merchandise',
    description: 'Science fairs, MUNs, debate tournaments, and rag day apparel.',
    sortOrder: 8,
    active: true,
  },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-dhaka-varsity-jacket',
    name: 'TLB Heritage Varsity Jacket',
    slug: 'tlb-heritage-varsity-jacket',
    category: 'Varsity Jackets',
    description:
      'Heavyweight 460 GSM Melton-fleece body paired with bone-cream sleeves, striped rib-knit cuffs, and dense chenille school crest embroidery.',
    basePriceBdt: 2450,
    moq: 20,
    stockCount: 250,
    imageUrl: BRAND_IMAGES.varsityJacket,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Forest Green / Cream', 'Ink Black / Bone', 'Vintage Tan / Black'],
    bulkTiers: [
      { minQty: 20, discountPercent: 5 },
      { minQty: 50, discountPercent: 12 },
      { minQty: 100, discountPercent: 18 },
    ],
    customizationFields: ['School Name', 'Batch Year', 'Student Name', 'Roll Number', 'Chenille Crest'],
    featured: true,
    published: true,
  },
  {
    id: 'prod-atelier-batch-hoodie',
    name: 'TLB Oversized Batch Hoodie (420 GSM)',
    slug: 'tlb-oversized-batch-hoodie',
    category: 'Custom Hoodies',
    description:
      'Drop-shoulder 420 GSM compact brushed cotton fleece with double-lined hood, metal aglets, and high-density chest embroidery plus full back batch roster print.',
    basePriceBdt: 1350,
    moq: 15,
    stockCount: 400,
    imageUrl: BRAND_IMAGES.batchHoodie,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Washed Black', 'Forest Green', 'Vintage Cream'],
    bulkTiers: [
      { minQty: 15, discountPercent: 5 },
      { minQty: 40, discountPercent: 10 },
      { minQty: 100, discountPercent: 16 },
    ],
    customizationFields: ['School Name', 'Batch Name', 'Batch Year', 'Student Name', 'Embroidery'],
    featured: true,
    published: true,
  },
  {
    id: 'prod-boxy-farewell-tee',
    name: 'TLB Heavyweight Graphic & Batch T-Shirt',
    slug: 'tlb-heavyweight-graphic-batch-tee',
    category: 'School T-Shirts',
    description:
      'Pre-shrunk 240 GSM ring-spun combed cotton with thick ribbed collar, woven hem label, and breathable puff or plastisol batch artwork.',
    basePriceBdt: 580,
    moq: 25,
    stockCount: 800,
    imageUrl: BRAND_IMAGES.farewellTee,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Vintage Cream', 'Ink Black', 'Forest Green'],
    bulkTiers: [
      { minQty: 25, discountPercent: 6 },
      { minQty: 60, discountPercent: 12 },
      { minQty: 150, discountPercent: 20 },
    ],
    customizationFields: ['School Name', 'Batch Name', 'Custom Text', 'Printing'],
    featured: true,
    published: true,
  },
  {
    id: 'prod-graduation-keepsake-box',
    name: 'TLB Keepsake Presentation Box',
    slug: 'tlb-keepsake-presentation-box',
    category: 'Gift Boxes',
    description:
      'Matte rigid keepsake box foil-stamped with your batch crest, housing a 240 GSM farewell tee, brass enamel lapel pin, woven ID lanyard, and linen memory journal.',
    basePriceBdt: 1650,
    moq: 20,
    stockCount: 180,
    imageUrl: BRAND_IMAGES.giftBox,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Ink Black / Brass', 'Forest Green / Gold'],
    bulkTiers: [
      { minQty: 20, discountPercent: 5 },
      { minQty: 50, discountPercent: 10 },
      { minQty: 120, discountPercent: 15 },
    ],
    customizationFields: ['School Name', 'Batch Year', 'Student Name', 'Logo / Artwork'],
    featured: true,
    published: true,
  },
  {
    id: 'prod-farewell-raglan-jersey',
    name: 'TLB Farewell Batch Jersey & Tee',
    slug: 'tlb-farewell-batch-jersey',
    category: 'Farewell Merchandise',
    description:
      'Cut-and-sew farewell shirt featuring custom collar tipping, batch crest embroidery, and individual sleeve numbering.',
    basePriceBdt: 790,
    moq: 20,
    stockCount: 350,
    imageUrl: BRAND_IMAGES.farewellTee,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Cream / Forest', 'Ink Black / Tan'],
    bulkTiers: [
      { minQty: 20, discountPercent: 5 },
      { minQty: 50, discountPercent: 11 },
    ],
    customizationFields: ['School Name', 'Batch Year', 'Roll Number', 'Embroidery'],
    featured: true,
    published: true,
  },
  {
    id: 'prod-club-accessories-bundle',
    name: 'TLB Vintage Twill Cap & Accessories Pack',
    slug: 'tlb-vintage-twill-cap-accessories',
    category: 'Custom Accessories',
    description:
      '6-panel brushed cotton twill cap with 3D chain-stitch crest, jacquard woven lanyard, and heavy 12oz canvas campus tote.',
    basePriceBdt: 490,
    moq: 30,
    stockCount: 600,
    imageUrl: BRAND_IMAGES.giftBox,
    sizes: ['Standard'],
    colors: ['Forest Green', 'Vintage Tan', 'Ink Black'],
    bulkTiers: [
      { minQty: 30, discountPercent: 7 },
      { minQty: 100, discountPercent: 15 },
    ],
    customizationFields: ['School Name', 'Custom Text', 'Logo / Artwork'],
    featured: true,
    published: true,
  },
  {
    id: 'prod-grad-stole-pin-pack',
    name: 'TLB Commencement Stole & Pin Set',
    slug: 'tlb-commencement-stole-pin-set',
    category: 'Graduation Merchandise',
    description:
      'Double-layered satin graduation stole with woven school emblem paired with a die-struck antique brass lapel badge.',
    basePriceBdt: 640,
    moq: 30,
    stockCount: 500,
    imageUrl: BRAND_IMAGES.giftBox,
    sizes: ['Standard'],
    colors: ['Forest / Gold', 'Black / Tan'],
    bulkTiers: [
      { minQty: 30, discountPercent: 8 },
      { minQty: 100, discountPercent: 15 },
    ],
    customizationFields: ['School Name', 'Batch Year', 'Logo / Artwork'],
    featured: false,
    published: true,
  },
  {
    id: 'prod-event-volunteer-pack',
    name: 'TLB Inter-School Fest & MUN Pack',
    slug: 'tlb-inter-school-fest-pack',
    category: 'Event Merchandise',
    description:
      'Complete delegate and organizer kit: 220 GSM event tee, woven lanyard with laminate pass, and canvas drawstring pack.',
    basePriceBdt: 720,
    moq: 40,
    stockCount: 700,
    imageUrl: BRAND_IMAGES.batchHoodie,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Ink Black', 'Vintage Cream'],
    bulkTiers: [
      { minQty: 40, discountPercent: 8 },
      { minQty: 120, discountPercent: 16 },
    ],
    customizationFields: ['School Name', 'Custom Text', 'Printing', 'Logo / Artwork'],
    featured: false,
    published: true,
  },
];

export const DEFAULT_PRODUCT_COSTS: ProductCost[] = [
  { productId: 'prod-dhaka-varsity-jacket', manufacturingCostBdt: 1420, packagingCostBdt: 90, deliveryCostBdt: 80, designCostBdt: 40 },
  { productId: 'prod-atelier-batch-hoodie', manufacturingCostBdt: 740, packagingCostBdt: 55, deliveryCostBdt: 65, designCostBdt: 30 },
  { productId: 'prod-boxy-farewell-tee', manufacturingCostBdt: 310, packagingCostBdt: 30, deliveryCostBdt: 50, designCostBdt: 20 },
  { productId: 'prod-graduation-keepsake-box', manufacturingCostBdt: 920, packagingCostBdt: 130, deliveryCostBdt: 80, designCostBdt: 40 },
  { productId: 'prod-farewell-raglan-jersey', manufacturingCostBdt: 430, packagingCostBdt: 35, deliveryCostBdt: 50, designCostBdt: 25 },
  { productId: 'prod-grad-stole-pin-pack', manufacturingCostBdt: 320, packagingCostBdt: 40, deliveryCostBdt: 45, designCostBdt: 25 },
  { productId: 'prod-club-accessories-bundle', manufacturingCostBdt: 240, packagingCostBdt: 30, deliveryCostBdt: 40, designCostBdt: 20 },
  { productId: 'prod-event-volunteer-pack', manufacturingCostBdt: 380, packagingCostBdt: 35, deliveryCostBdt: 50, designCostBdt: 25 },
];
