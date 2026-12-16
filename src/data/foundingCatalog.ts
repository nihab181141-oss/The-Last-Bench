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
  announcementText:
    'Free professional design service on confirmed hoodie orders over 150 pieces.',
  announcementEnabled: false,
  heroHeadline: 'Custom Merchandise for Every Institution.',
  heroSubheadline:
    'Helping schools, colleges, universities, medical colleges, engineering institutions, student communities, and organizations turn their ideas into high-quality custom apparel.',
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
    id: 'cat-custom-hoodies',
    name: 'Custom Hoodies',
    slug: 'custom-hoodies',
    description:
      'Heavyweight brushed fleece hoodies with custom embroidery, prints, and free design on 150+ confirmed pieces.',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'cat-oversized-tshirts',
    name: 'Oversized T-Shirts',
    slug: 'oversized-t-shirts',
    description: 'Boxy dropped-shoulder tees crafted with breathable, comfortable cotton.',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'cat-regular-tshirts',
    name: 'Regular T-Shirts',
    slug: 'regular-t-shirts',
    description: 'Classic-fit combed cotton tees for campuses, clubs, and daily institutional wear.',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'cat-varsity-jackets',
    name: 'Varsity Jackets',
    slug: 'varsity-jackets',
    description: 'Custom varsity jackets with contrast sleeves, chenille patches, and institutional crests.',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'cat-sweatshirts',
    name: 'Sweatshirts',
    slug: 'sweatshirts',
    description: 'Clean crewneck sweatshirts with durable stitching and crisp printing or embroidery.',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'cat-batch-merch',
    name: 'Batch Merchandise',
    slug: 'batch-merchandise',
    description: 'Tailored batch drops built around your class identity, year, and custom artwork.',
    sortOrder: 6,
    active: true,
  },
  {
    id: 'cat-farewell-tshirts',
    name: 'Farewell T-Shirts',
    slug: 'farewell-t-shirts',
    description: 'Batch-numbered farewell tees featuring custom signatures and commemorative graphics.',
    sortOrder: 7,
    active: true,
  },
  {
    id: 'cat-graduation-merch',
    name: 'Graduation Merchandise',
    slug: 'graduation-merchandise',
    description: 'Commemorative Class-of keepsakes, sashes, apparel, and milestone bundles.',
    sortOrder: 8,
    active: true,
  },
  {
    id: 'cat-departmental-hoodies',
    name: 'Departmental Hoodies',
    slug: 'departmental-hoodies',
    description: 'Custom hoodies for university, medical, and engineering departments.',
    sortOrder: 9,
    active: true,
  },
  {
    id: 'cat-club-event-merch',
    name: 'Club & Event Merchandise',
    slug: 'club-and-event-merchandise',
    description: 'Merchandise for student clubs, fests, tournaments, conferences, and organizations.',
    sortOrder: 10,
    active: true,
  },
  {
    id: 'cat-institutional-apparel',
    name: 'Custom Institutional Apparel',
    slug: 'custom-institutional-apparel',
    description: 'Bespoke apparel tailored to your institution’s colors, branding, and sizing.',
    sortOrder: 11,
    active: true,
  },
];
