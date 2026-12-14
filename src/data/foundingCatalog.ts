import { CategoryRecord, SiteSettings } from '../types/domain';

export const BRAND_IMAGES = {
  heroCampus: '',
  varsityJacket: '',
  batchHoodie: '',
  farewellTee: '',
  giftBox: '',
  atelierCraft: '',
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  announcementText: 'Custom school & batch merchandise orders open — request a free mockup.',
  announcementEnabled: false,
  heroHeadline: 'School Days. Forever.',
  heroSubheadline:
    'From the last bench to lifelong memories. Discover custom merchandise crafted for your batch, your crew, and every unforgettable moment.',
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
