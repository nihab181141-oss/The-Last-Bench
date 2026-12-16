export type UserRole = 'customer' | 'ambassador' | 'admin';

export type OrderStage =
  | 'New Inquiry'
  | 'Quotation'
  | 'Design Approval'
  | 'Order Confirmation'
  | 'Production'
  | 'Quality Check'
  | 'Packaging'
  | 'Dispatch'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STAGES: OrderStage[] = [
  'New Inquiry',
  'Quotation',
  'Design Approval',
  'Order Confirmation',
  'Production',
  'Quality Check',
  'Packaging',
  'Dispatch',
  'Delivered',
];

export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded';
export type PaymentMethod = 'bkash_ready' | 'nagad_ready' | 'bank_transfer' | 'cod';
export type DeliveryStatus = 'pending' | 'packed' | 'dispatched' | 'delivered';

export type AmbassadorTier = 'Starter' | 'Active' | 'Top Performer';
export type AmbassadorStatus = 'pending' | 'approved' | 'suspended' | 'rejected';

export type ProductCategoryName =
  | 'Custom Hoodies'
  | 'Oversized T-Shirts'
  | 'Regular T-Shirts'
  | 'Varsity Jackets'
  | 'Sweatshirts'
  | 'Batch Merchandise'
  | 'Farewell T-Shirts'
  | 'Graduation Merchandise'
  | 'Departmental Hoodies'
  | 'Club & Event Merchandise'
  | 'Custom Institutional Apparel';

export const PRODUCT_CATEGORIES: ProductCategoryName[] = [
  'Custom Hoodies',
  'Oversized T-Shirts',
  'Regular T-Shirts',
  'Varsity Jackets',
  'Sweatshirts',
  'Batch Merchandise',
  'Farewell T-Shirts',
  'Graduation Merchandise',
  'Departmental Hoodies',
  'Club & Event Merchandise',
  'Custom Institutional Apparel',
];

export interface BulkTier {
  minQty: number;
  discountPercent: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategoryName | string;
  description: string;
  basePriceBdt: number;
  moq: number;
  stockCount: number;
  imageUrl: string;
  sizes: string[];
  colors: string[];
  bulkTiers: BulkTier[];
  customizationFields: string[];
  featured: boolean;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductCost {
  productId: string;
  manufacturingCostBdt: number;
  packagingCostBdt: number;
  deliveryCostBdt: number;
  designCostBdt: number;
  updatedAt?: unknown;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  role: UserRole;
  schoolId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface School {
  id: string;
  name: string;
  district: string;
  city: string;
  institutionType: 'School' | 'College' | 'University' | 'Club';
  partnerStatus: 'prospect' | 'active' | 'inactive';
  assignedAmbassadorId?: string;
  totalOrders: number;
  totalRevenueBdt: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SchoolInquiry {
  id: string;
  schoolName: string;
  location: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  roleTitle: string;
  estimatedStudents: number;
  message: string;
  status: 'new' | 'reviewing' | 'partnered' | 'archived';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Ambassador {
  uid: string;
  ambassadorCode: string;
  referralCode: string;
  fullName: string;
  email: string;
  phone: string;
  schoolId?: string;
  schoolName: string;
  classBatch: string;
  motivation?: string;
  tier: AmbassadorTier;
  status: AmbassadorStatus;
  commissionRate: number;
  verifiedSalesBdt: number;
  commissionBalanceBdt: number;
  paidCommissionBdt: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AmbassadorLeaderboardEntry {
  uid: string;
  displayName: string;
  schoolName: string;
  tier: AmbassadorTier;
  verifiedSalesBdt: number;
  verifiedOrdersCount: number;
  updatedAt?: unknown;
}

export interface Quotation {
  id: string;
  referenceCode: string;
  userId: string;
  schoolName: string;
  schoolLocation: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  productCategory: string;
  estimatedQuantity: number;
  preferredDesign: string;
  sizeDistribution: string;
  customizationSummary: string;
  artworkFileName?: string;
  expectedDeliveryDate: string;
  referralCode?: string;
  notes?: string;
  quotedAmountBdt: number;
  status: 'new' | 'quoted' | 'approved' | 'converted' | 'archived';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Order {
  id: string;
  referenceCode: string;
  trackingKey: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  schoolId?: string;
  schoolName: string;
  productSummary: string;
  category: string;
  quantity: number;
  sizeBreakdown: string;
  customizationDetails: string;
  subtotalBdt: number;
  discountBdt: number;
  deliveryChargeBdt: number;
  totalBdt: number;
  eligibleNetBdt: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  stage: OrderStage;
  deliveryStatus: DeliveryStatus;
  assignedAmbassadorId?: string;
  referralCode?: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTracking {
  trackingKey: string;
  referenceCode: string;
  schoolName: string;
  productSummary: string;
  quantity: number;
  stage: string;
  paymentStatus: string;
  deliveryStatus: string;
  updatedAt?: unknown;
}

export interface Referral {
  id: string;
  ambassadorId: string;
  ambassadorName: string;
  referralCode: string;
  schoolName: string;
  contactName: string;
  contactPhone: string;
  productCategory: string;
  estimatedQuantity: number;
  notes?: string;
  linkedOrderId?: string;
  orderValueBdt: number;
  status: 'submitted' | 'contacted' | 'verified_sale' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Commission {
  id: string;
  ambassadorId: string;
  orderId: string;
  orderReference: string;
  eligibleAmountBdt: number;
  ratePercent: number;
  commissionAmountBdt: number;
  status: 'pending_verification' | 'approved' | 'paid' | 'voided';
  paymentReference?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Coupon {
  code: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minOrderBdt: number;
  active: boolean;
  description: string;
  updatedAt?: unknown;
}

export interface Campaign {
  id: string;
  title: string;
  season: string;
  description: string;
  discountNote?: string;
  active: boolean;
  updatedAt?: unknown;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  priority: 'normal' | 'important';
  createdAt?: unknown;
}

export interface Review {
  id: string;
  authorName: string;
  roleSchool: string;
  rating: number;
  quote: string;
  published: boolean;
  createdAt?: unknown;
}

export interface Expense {
  id: string;
  title: string;
  category: 'Manufacturing' | 'Packaging' | 'Delivery' | 'Marketing' | 'Operations';
  amountBdt: number;
  recordedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'archived';
  createdAt?: unknown;
}

export interface SiteSettings {
  announcementText: string;
  announcementEnabled: boolean;
  heroHeadline: string;
  heroSubheadline: string;
  whatsappNumber: string;
  contactEmail: string;
  starterCommissionRate: number;
  activeCommissionRate: number;
  topPerformerCommissionRate: number;
  personalizationFeeBdt: number;
  customDesignFeeBdt: number;
  preLaunchMode: boolean;
  enableDirectCheckout: boolean;
  enableAmbassadorApplications: boolean;
  updatedAt?: unknown;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  category: string;
  imageUrl: string;
  unitPriceBdt: number;
  quantity: number;
  size: string;
  color: string;
  customization: {
    schoolName: string;
    batchName: string;
    batchYear: string;
    studentName: string;
    rollNumber: string;
    customText: string;
    printMethod: 'Embroidery' | 'Screen Print' | 'DTF Print' | 'Chenille Patch';
    artworkFileName: string;
  };
}

export const FIELD_LIMITS = {
  id: 128,
  name: 140,
  schoolName: 160,
  email: 160,
  phone: 32,
  notes: 1200,
  message: 2000,
  address: 400,
};

export function clampStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function sanitizeId(value: string): string {
  return value
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120) || `id-${Date.now()}`;
}
