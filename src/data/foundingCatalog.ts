import { CategoryRecord, SiteSettings } from '../types/domain';

/**
 * Authentic, non-AI-generated visual assets for THE LAST BENCH.
 * Sources:
 * - Official THE LAST BENCH brand photography (/assets/tlb-hero-models.png)
 * - Verified real photography from Unsplash (free commercial-use license)
 */
const AUTHENTIC_PHOTOS = {
  tlbModels: '/assets/tlb-hero-models.png',
  hoodieEditorial:
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85',
  foldedSweatshirts:
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=85',
  teeRack:
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=85',
  friendsHorizon:
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85',
  campusCommunity:
    'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1400&q=85',
  outerwearJacket:
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=85',
  classicTee:
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85',
  streetwearPortrait:
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85',
  cottonTee:
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85',
  campusFriends:
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=85',
  editorialPortrait:
    'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1200&q=85',
  apparelStudio:
    'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1400&q=85',
  garmentLine:
    'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1400&q=85',
  styledShirts:
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1200&q=85',
  studentsStudy:
    'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1400&q=85',
  teamCollab:
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=85',
  notebookDesk:
    'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1200&q=85',
  clothingBoutique:
    'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1400&q=85',
  denimTexture:
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=85',
};

export const BRAND_IMAGES = {
  heroCampus: AUTHENTIC_PHOTOS.tlbModels,
  varsityJacket: AUTHENTIC_PHOTOS.outerwearJacket,
  batchHoodie: AUTHENTIC_PHOTOS.hoodieEditorial,
  farewellTee: AUTHENTIC_PHOTOS.classicTee,
  giftBox: AUTHENTIC_PHOTOS.foldedSweatshirts,
  atelierCraft: AUTHENTIC_PHOTOS.teeRack,
  spotlightLifestyle: AUTHENTIC_PHOTOS.friendsHorizon,
  campusStudents: AUTHENTIC_PHOTOS.campusFriends,
  communityLife: AUTHENTIC_PHOTOS.campusCommunity,
  streetwearLook: AUTHENTIC_PHOTOS.streetwearPortrait,
  editorialLook: AUTHENTIC_PHOTOS.editorialPortrait,
  cottonTees: AUTHENTIC_PHOTOS.cottonTee,
  apparelStudio: AUTHENTIC_PHOTOS.apparelStudio,
  garmentLine: AUTHENTIC_PHOTOS.garmentLine,
  styledShirts: AUTHENTIC_PHOTOS.styledShirts,
  studentsStudy: AUTHENTIC_PHOTOS.studentsStudy,
  teamCollab: AUTHENTIC_PHOTOS.teamCollab,
  notebookDesk: AUTHENTIC_PHOTOS.notebookDesk,
  clothingBoutique: AUTHENTIC_PHOTOS.clothingBoutique,
  denimTexture: AUTHENTIC_PHOTOS.denimTexture,
};

export const CATEGORY_IMAGES: Record<string, string> = {
  'Custom Hoodies': AUTHENTIC_PHOTOS.hoodieEditorial,
  'Oversized T-Shirts': AUTHENTIC_PHOTOS.streetwearPortrait,
  'Regular T-Shirts': AUTHENTIC_PHOTOS.classicTee,
  'Varsity Jackets': AUTHENTIC_PHOTOS.outerwearJacket,
  Sweatshirts: AUTHENTIC_PHOTOS.foldedSweatshirts,
  'Batch Merchandise': AUTHENTIC_PHOTOS.tlbModels,
  'Farewell T-Shirts': AUTHENTIC_PHOTOS.friendsHorizon,
  'Graduation Merchandise': AUTHENTIC_PHOTOS.campusCommunity,
  'Departmental Hoodies': AUTHENTIC_PHOTOS.studentsStudy,
  'Club & Event Merchandise': AUTHENTIC_PHOTOS.teamCollab,
  'Custom Institutional Apparel': AUTHENTIC_PHOTOS.garmentLine,
};

export const LOOKBOOK_GALLERY = [
  {
    src: AUTHENTIC_PHOTOS.tlbModels,
    alt: 'The Last Bench signature hoodie and oversized tee models',
    label: 'Signature Silhouette',
    caption: 'Heavyweight fleece & dropped-shoulder cotton',
  },
  {
    src: AUTHENTIC_PHOTOS.friendsHorizon,
    alt: 'Students sharing batch memories outdoors at sunset',
    label: 'Last Day Memories',
    caption: 'Built for farewell evenings & rag days',
  },
  {
    src: AUTHENTIC_PHOTOS.garmentLine,
    alt: 'Curated rows of cotton apparel ready for batch printing',
    label: 'Colorway Library',
    caption: 'Tailored tones for every department',
  },
  {
    src: AUTHENTIC_PHOTOS.foldedSweatshirts,
    alt: 'Folded heavyweight sweatshirts stacked neatly',
    label: 'Fabric & Fleece',
    caption: 'Brushed cotton crafted to outlast graduation',
  },
  {
    src: AUTHENTIC_PHOTOS.teamCollab,
    alt: 'Student committee reviewing batch apparel plans together',
    label: 'Committee Workflow',
    caption: 'Mockups, sizing, and tracking in one place',
  },
  {
    src: AUTHENTIC_PHOTOS.clothingBoutique,
    alt: 'Minimal fashion apparel rack in warm light',
    label: 'Editorial Finishes',
    caption: 'Thoughtful detailing from collar to hem',
  },
  {
    src: AUTHENTIC_PHOTOS.campusFriends,
    alt: 'College friends laughing together between classes',
    label: 'Campus Culture',
    caption: 'Worn together across schools and universities',
  },
  {
    src: AUTHENTIC_PHOTOS.styledShirts,
    alt: 'Folded and pressed cotton tees in clean studio light',
    label: 'Daily Essentials',
    caption: 'Breathable cotton for Bangladesh weather',
  },
];

export const HERO_MOSAIC_IMAGES = [
  { src: AUTHENTIC_PHOTOS.tlbModels, alt: 'The Last Bench hoodie and oversized tee models' },
  { src: AUTHENTIC_PHOTOS.friendsHorizon, alt: 'Batch friends sharing golden hour memories' },
  { src: AUTHENTIC_PHOTOS.hoodieEditorial, alt: 'Heavyweight cotton hoodie silhouette' },
  { src: AUTHENTIC_PHOTOS.campusFriends, alt: 'Students gathered together on campus' },
  { src: AUTHENTIC_PHOTOS.foldedSweatshirts, alt: 'Folded heavyweight fleece sweatshirts' },
  { src: AUTHENTIC_PHOTOS.streetwearPortrait, alt: 'Contemporary youth streetwear portrait' },
  { src: AUTHENTIC_PHOTOS.outerwearJacket, alt: 'Structured custom outerwear jacket' },
  { src: AUTHENTIC_PHOTOS.teeRack, alt: 'Curated cotton t-shirt collection rack' },
  { src: AUTHENTIC_PHOTOS.campusCommunity, alt: 'University students smiling together' },
  { src: AUTHENTIC_PHOTOS.cottonTee, alt: 'Minimal everyday cotton t-shirt' },
  { src: AUTHENTIC_PHOTOS.editorialPortrait, alt: 'Modern student lifestyle portrait' },
  { src: AUTHENTIC_PHOTOS.classicTee, alt: 'Classic combed cotton tee silhouette' },
  { src: AUTHENTIC_PHOTOS.garmentLine, alt: 'Rows of curated apparel garments' },
  { src: AUTHENTIC_PHOTOS.studentsStudy, alt: 'Students collaborating together on campus' },
];

export interface ApparelWheelSlice {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  image: string;
  eyebrow: string;
  headline: string;
  description: string;
  spec: string;
  route: 'shop' | 'custom-order' | 'collections';
  categoryQuery: string;
}

export const APPAREL_WHEEL_SLICES: ApparelWheelSlice[] = [
  {
    id: 'custom-hoodies',
    label: 'Batch Hoodies',
    shortLabel: 'HOODIES',
    color: '#A83F4B',
    image: AUTHENTIC_PHOTOS.hoodieEditorial,
    eyebrow: 'Signature Fleece Drop',
    headline: 'Heavyweight fleece built for late-night campuses.',
    description:
      'Brushed cotton fleece with crisp embroidery or print. Confirmed hoodie orders exceeding 150 pieces include professional design service free of charge.',
    spec: 'XS–XXL · Bulk tiers · Free design at 150+',
    route: 'custom-order',
    categoryQuery: 'Custom Hoodies',
  },
  {
    id: 'varsity-jackets',
    label: 'Custom Jackets',
    shortLabel: 'JACKETS',
    color: '#196F43',
    image: AUTHENTIC_PHOTOS.outerwearJacket,
    eyebrow: 'Institutional Outerwear',
    headline: 'Structured silhouettes shaped around your batch.',
    description:
      'Custom outerwear tailored to institutional colors, department emblems, student names, and roll numbers with careful quality inspection.',
    spec: 'Custom colorways · Emblem embroidery · QC inspected',
    route: 'custom-order',
    categoryQuery: 'Varsity Jackets',
  },
  {
    id: 'oversized-tees',
    label: 'Student T-Shirts',
    shortLabel: 'T-SHIRTS',
    color: '#5C4496',
    image: AUTHENTIC_PHOTOS.classicTee,
    eyebrow: 'Everyday Campus Wear',
    headline: 'Relaxed combed cotton tees for clubs and fests.',
    description:
      'Breathable cotton tees built for Bangladesh campus weather—ideal for orientation drops, rag day crews, student clubs, and everyday style.',
    spec: 'DTF & screen print · Pre-shrunk cotton · All sizes',
    route: 'shop',
    categoryQuery: 'Oversized T-Shirts',
  },
  {
    id: 'batch-farewell',
    label: 'Personalised Merch',
    shortLabel: 'PERSONALISED',
    color: '#26598F',
    image: AUTHENTIC_PHOTOS.foldedSweatshirts,
    eyebrow: 'Commemorative Keepsakes',
    headline: 'Keepsake pieces crafted to outlast graduation.',
    description:
      'Coordinated batch hoodies, farewell tees, and department collections with clear tracking from mockup approval to final campus handover.',
    spec: 'Custom names & rolls · Coordinated sets · Tracked delivery',
    route: 'collections',
    categoryQuery: 'Batch Merchandise',
  },
];

export const INSTITUTION_SEGMENTS = [
  { name: 'SCHOOLS', subtitle: 'Batch & House Wear' },
  { name: 'COLLEGES', subtitle: 'HSC & Rag Day Drops' },
  { name: 'UNIVERSITIES', subtitle: 'Departmental Apparel' },
  { name: 'MEDICAL COLLEGES', subtitle: 'Batch Hoodies & Kits' },
  { name: 'ENGINEERING', subtitle: 'Lab & Fest Merch' },
  { name: 'STUDENT CLUBS', subtitle: 'Debate, Sports & Media' },
  { name: 'EVENT FESTS', subtitle: 'Crew & Volunteer Tees' },
  { name: 'ORGANIZATIONS', subtitle: 'Custom Uniform Drops' },
];

export const CURATED_SPOTLIGHT_SLIDES = [
  {
    id: 'memories',
    eyebrow: 'Built Around Your Memories',
    quote:
      'School ends, timetables change, and corridors empty out — but the hoodie you wore on the last day still carries every laugh, song, and inside joke of your batch.',
    author: 'The Last Bench Editorial',
    meta: 'Batch Identities & Farewell Drops · Dhaka',
    image: AUTHENTIC_PHOTOS.friendsHorizon,
    tag: 'STUDENT LIFESTYLE',
  },
  {
    id: 'craft',
    eyebrow: 'Zero Design Bottleneck',
    quote:
      'Bring a rough sketch on notebook paper, ready-made artwork, or customize an existing silhouette. Orders exceeding 150 confirmed hoodies unlock full design support free.',
    author: 'Design Desk · TLB',
    meta: 'Mockups & Colorway Approval',
    image: AUTHENTIC_PHOTOS.campusFriends,
    tag: '150+ HOODIE PERK',
  },
  {
    id: 'quality',
    eyebrow: 'Thoughtful Production',
    quote:
      'Every institutional crest is reviewed, sampled, and quality-inspected before final handover — turning your batch budget into pieces students genuinely love to wear.',
    author: 'Production Studio',
    meta: 'Nationwide Bangladesh Delivery',
    image: AUTHENTIC_PHOTOS.campusCommunity,
    tag: 'QUALITY INSPECTED',
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  announcementText:
    'Free professional design service on confirmed hoodie orders over 150 pieces.',
  announcementEnabled: false,
  heroHeadline: 'More than a school memory.',
  heroSubheadline:
    'Wear the moments that last forever — custom batch hoodies, varsity jackets, oversized tees, and student lifestyle merchandise across Bangladesh.',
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
    slug: 'oversized-tshirts',
    description: 'Boxy dropped-shoulder tees crafted with breathable, comfortable cotton.',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'cat-regular-tshirts',
    name: 'Regular T-Shirts',
    slug: 'regular-tshirts',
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
    slug: 'farewell-tshirts',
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
