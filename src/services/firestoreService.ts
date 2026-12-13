import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCT_COSTS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
} from '../data/foundingCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Ambassador,
  AmbassadorLeaderboardEntry,
  Announcement,
  Campaign,
  CategoryRecord,
  clampStr,
  Commission,
  ContactMessage,
  Coupon,
  Expense,
  Order,
  OrderStage,
  OrderTracking,
  Product,
  ProductCost,
  Quotation,
  Referral,
  Review,
  sanitizeId,
  School,
  SchoolInquiry,
  SiteSettings,
  UserProfile,
} from '../types/domain';

function makeRandomCode(prefix: string, len = 4): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${out}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}-${Date.now().toString(36)}-${rand}`);
}

export function toDateLabel(ts: unknown): string {
  if (!ts) return 'Just now';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleDateString('en-BD', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  if (ts instanceof Date) {
    return ts.toLocaleDateString('en-BD', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return 'Recent';
}

// ---------------------------------------------------------------------------
// Public Storefront Reads
// ---------------------------------------------------------------------------
export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'siteSettings/main';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    return snap.data() as SiteSettings;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublishedProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Product);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchActiveCategories(): Promise<CategoryRecord[]> {
  const path = 'categories';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(30));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => d.data() as CategoryRecord);
    return items.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedReviews(): Promise<Review[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Review);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchActiveCampaigns(): Promise<Campaign[]> {
  const path = 'campaigns';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(12));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Campaign);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchActiveSchools(): Promise<School[]> {
  const path = 'schools';
  try {
    const q = query(collection(db, path), where('partnerStatus', '==', 'active'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as School);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function validateCoupon(codeInput: string): Promise<Coupon | null> {
  const code = codeInput.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!code) return null;
  const path = `coupons/${code}`;
  try {
    const snap = await getDoc(doc(db, 'coupons', code));
    if (!snap.exists()) return null;
    const data = snap.data() as Coupon;
    return data.active ? data : null;
  } catch {
    return null;
  }
}

export async function lookupOrderTracking(referenceCode: string, phoneLast4: string): Promise<OrderTracking | null> {
  const cleanRef = referenceCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const cleanPin = phoneLast4.trim().replace(/[^0-9]/g, '').slice(-4);
  if (!cleanRef || cleanPin.length < 4) return null;
  const trackingKey = `${cleanRef}_${cleanPin}`;
  const path = `orderTrackings/${trackingKey}`;
  try {
    const snap = await getDoc(doc(db, 'orderTrackings', trackingKey));
    return snap.exists() ? (snap.data() as OrderTracking) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// ---------------------------------------------------------------------------
// Public & Customer Submissions
// ---------------------------------------------------------------------------
export async function submitQuotation(input: {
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
}): Promise<Quotation> {
  const id = generateDocId('qt');
  const referenceCode = makeRandomCode('QT-26', 4);
  const path = `quotations/${id}`;
  const payload = {
    id,
    referenceCode,
    userId: clampStr(input.userId || 'guest', 128),
    schoolName: clampStr(input.schoolName, 160),
    schoolLocation: clampStr(input.schoolLocation, 160),
    contactName: clampStr(input.contactName, 120),
    contactEmail: clampStr(input.contactEmail, 160),
    contactPhone: clampStr(input.contactPhone, 32),
    productCategory: clampStr(input.productCategory, 80),
    estimatedQuantity: Math.max(1, Math.round(Number(input.estimatedQuantity) || 1)),
    preferredDesign: clampStr(input.preferredDesign, 400),
    sizeDistribution: clampStr(input.sizeDistribution, 400),
    customizationSummary: clampStr(input.customizationSummary, 1200),
    artworkFileName: clampStr(input.artworkFileName || '', 200),
    expectedDeliveryDate: clampStr(input.expectedDeliveryDate, 40),
    referralCode: clampStr((input.referralCode || '').toUpperCase(), 40),
    notes: clampStr(input.notes || '', 1500),
    quotedAmountBdt: 0,
    status: 'new' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'quotations', id), payload);
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitOrder(input: {
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  schoolName: string;
  productSummary: string;
  category: string;
  quantity: number;
  sizeBreakdown: string;
  customizationDetails: string;
  subtotalBdt: number;
  discountBdt: number;
  deliveryChargeBdt: number;
  couponCode?: string;
  paymentMethod: Order['paymentMethod'];
  referralCode?: string;
  notes?: string;
}): Promise<{ order: Order; trackingPin: string }> {
  const id = generateDocId('ord');
  const referenceCode = makeRandomCode('ORD-26', 4);
  const digits = input.customerPhone.replace(/[^0-9]/g, '');
  const trackingPin = (digits.length >= 4 ? digits.slice(-4) : '0000').toUpperCase();
  const trackingKey = `${referenceCode}_${trackingPin}`;

  const subtotalBdt = Math.max(0, Math.round(input.subtotalBdt));
  const discountBdt = Math.max(0, Math.min(subtotalBdt, Math.round(input.discountBdt)));
  const deliveryChargeBdt = Math.max(0, Math.round(input.deliveryChargeBdt));
  const eligibleNetBdt = Math.max(0, subtotalBdt - discountBdt);
  const totalBdt = eligibleNetBdt + deliveryChargeBdt;

  const orderPayload = {
    id,
    referenceCode,
    trackingKey,
    userId: clampStr(input.userId || 'guest', 128),
    customerName: clampStr(input.customerName, 120),
    customerEmail: clampStr(input.customerEmail, 160),
    customerPhone: clampStr(input.customerPhone, 32),
    shippingAddress: clampStr(input.shippingAddress, 400),
    schoolId: '',
    schoolName: clampStr(input.schoolName, 160),
    productSummary: clampStr(input.productSummary, 400),
    category: clampStr(input.category, 80),
    quantity: Math.max(1, Math.round(input.quantity)),
    sizeBreakdown: clampStr(input.sizeBreakdown, 300),
    customizationDetails: clampStr(input.customizationDetails, 1200),
    subtotalBdt,
    discountBdt,
    deliveryChargeBdt,
    totalBdt,
    eligibleNetBdt,
    couponCode: clampStr((input.couponCode || '').toUpperCase(), 40),
    paymentMethod: input.paymentMethod,
    paymentStatus: 'pending' as const,
    stage: 'New Inquiry' as const,
    deliveryStatus: 'pending' as const,
    assignedAmbassadorId: '',
    referralCode: clampStr((input.referralCode || '').toUpperCase(), 40),
    notes: clampStr(input.notes || '', 1200),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const trackingPayload = {
    trackingKey,
    referenceCode,
    schoolName: orderPayload.schoolName,
    productSummary: orderPayload.productSummary,
    quantity: orderPayload.quantity,
    stage: orderPayload.stage,
    paymentStatus: orderPayload.paymentStatus,
    deliveryStatus: orderPayload.deliveryStatus,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', id), orderPayload);
    batch.set(doc(db, 'orderTrackings', trackingKey), trackingPayload);
    await batch.commit();
    return {
      order: { ...orderPayload, createdAt: new Date(), updatedAt: new Date() },
      trackingPin,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${id}`);
  }
}

export async function submitSchoolInquiry(input: {
  schoolName: string;
  location: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  roleTitle: string;
  estimatedStudents: number;
  message: string;
}): Promise<SchoolInquiry> {
  const id = generateDocId('siq');
  const payload = {
    id,
    schoolName: clampStr(input.schoolName, 160),
    location: clampStr(input.location, 160),
    contactName: clampStr(input.contactName, 120),
    contactEmail: clampStr(input.contactEmail, 160),
    contactPhone: clampStr(input.contactPhone, 32),
    roleTitle: clampStr(input.roleTitle, 80),
    estimatedStudents: Math.max(0, Math.round(Number(input.estimatedStudents) || 0)),
    message: clampStr(input.message, 2000),
    status: 'new' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'schoolInquiries', id), payload);
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `schoolInquiries/${id}`);
  }
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = generateDocId('msg');
  const payload = {
    id,
    name: clampStr(input.name, 120),
    email: clampStr(input.email, 160),
    phone: clampStr(input.phone, 32),
    subject: clampStr(input.subject, 160),
    message: clampStr(input.message, 2000),
    status: 'new' as const,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'contactMessages', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
  }
}

export async function submitReviewForModeration(input: {
  authorName: string;
  roleSchool: string;
  rating: number;
  quote: string;
}): Promise<void> {
  const id = generateDocId('rev');
  const payload = {
    id,
    authorName: clampStr(input.authorName, 120),
    roleSchool: clampStr(input.roleSchool, 160),
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    quote: clampStr(input.quote, 600),
    published: false,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'reviews', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Customer Account Queries
// ---------------------------------------------------------------------------
export async function fetchUserOrders(uid: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserQuotations(uid: string): Promise<Quotation[]> {
  const path = 'quotations';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Quotation);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------------------------------------------------------------------
// Ambassador Portal Actions
// ---------------------------------------------------------------------------
export async function applyAsAmbassador(input: {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  schoolName: string;
  classBatch: string;
  motivation: string;
}): Promise<Ambassador> {
  const uid = sanitizeId(input.uid);
  const ambassadorCode = makeRandomCode('AMB-BD', 4);
  const referralCode = makeRandomCode('CREST', 5);
  const payload = {
    uid,
    ambassadorCode,
    referralCode,
    fullName: clampStr(input.fullName, 120),
    email: clampStr(input.email, 160),
    phone: clampStr(input.phone, 32),
    schoolId: '',
    schoolName: clampStr(input.schoolName, 160),
    classBatch: clampStr(input.classBatch, 80),
    motivation: clampStr(input.motivation, 1000),
    tier: 'Starter' as const,
    status: 'pending' as const,
    commissionRate: 3,
    verifiedSalesBdt: 0,
    commissionBalanceBdt: 0,
    paidCommissionBdt: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'ambassadors', uid), payload);
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `ambassadors/${uid}`);
  }
}

export async function submitAmbassadorReferral(input: {
  ambassador: Ambassador;
  schoolName: string;
  contactName: string;
  contactPhone: string;
  productCategory: string;
  estimatedQuantity: number;
  notes?: string;
}): Promise<Referral> {
  const id = generateDocId('ref');
  const payload = {
    id,
    ambassadorId: input.ambassador.uid,
    ambassadorName: clampStr(input.ambassador.fullName, 120),
    referralCode: input.ambassador.referralCode,
    schoolName: clampStr(input.schoolName, 160),
    contactName: clampStr(input.contactName, 120),
    contactPhone: clampStr(input.contactPhone, 32),
    productCategory: clampStr(input.productCategory, 80),
    estimatedQuantity: Math.max(1, Math.round(input.estimatedQuantity)),
    notes: clampStr(input.notes || '', 1000),
    linkedOrderId: '',
    orderValueBdt: 0,
    status: 'submitted' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'referrals', id), payload);
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `referrals/${id}`);
  }
}

export async function fetchAmbassadorReferrals(uid: string): Promise<Referral[]> {
  const path = 'referrals';
  try {
    const q = query(collection(db, path), where('ambassadorId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Referral);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAmbassadorCommissions(uid: string): Promise<Commission[]> {
  const path = 'commissions';
  try {
    const q = query(collection(db, path), where('ambassadorId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Commission);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAmbassadorAnnouncements(): Promise<Announcement[]> {
  const path = 'announcements';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Announcement);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAmbassadorLeaderboard(): Promise<AmbassadorLeaderboardEntry[]> {
  const path = 'ambassadorLeaderboard';
  try {
    const q = query(collection(db, path), orderBy('verifiedSalesBdt', 'desc'), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AmbassadorLeaderboardEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------------------------------------------------------------------
// Admin Dashboard Operations
// ---------------------------------------------------------------------------
export async function initializeFoundingCatalog(): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'siteSettings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        ...cat,
        updatedAt: serverTimestamp(),
      });
    }
    for (const prod of DEFAULT_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), {
        ...prod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const cost of DEFAULT_PRODUCT_COSTS) {
      batch.set(doc(db, 'productCosts', cost.productId), {
        ...cost,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function adminFetchAllCollections() {
  try {
    const [
      productsSnap,
      productCostsSnap,
      categoriesSnap,
      schoolsSnap,
      schoolInquiriesSnap,
      ambassadorsSnap,
      referralsSnap,
      commissionsSnap,
      quotationsSnap,
      ordersSnap,
      couponsSnap,
      campaignsSnap,
      announcementsSnap,
      reviewsSnap,
      expensesSnap,
      messagesSnap,
      usersSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'products'), limit(150))),
      getDocs(query(collection(db, 'productCosts'), limit(150))),
      getDocs(query(collection(db, 'categories'), limit(50))),
      getDocs(query(collection(db, 'schools'), limit(200))),
      getDocs(query(collection(db, 'schoolInquiries'), limit(100))),
      getDocs(query(collection(db, 'ambassadors'), limit(200))),
      getDocs(query(collection(db, 'referrals'), limit(200))),
      getDocs(query(collection(db, 'commissions'), limit(200))),
      getDocs(query(collection(db, 'quotations'), limit(200))),
      getDocs(query(collection(db, 'orders'), limit(200))),
      getDocs(query(collection(db, 'coupons'), limit(100))),
      getDocs(query(collection(db, 'campaigns'), limit(50))),
      getDocs(query(collection(db, 'announcements'), limit(50))),
      getDocs(query(collection(db, 'reviews'), limit(100))),
      getDocs(query(collection(db, 'expenses'), limit(150))),
      getDocs(query(collection(db, 'contactMessages'), limit(150))),
      getDocs(query(collection(db, 'users'), limit(200))),
    ]);

    return {
      products: productsSnap.docs.map((d) => d.data() as Product),
      productCosts: productCostsSnap.docs.map((d) => d.data() as ProductCost),
      categories: categoriesSnap.docs.map((d) => d.data() as CategoryRecord),
      schools: schoolsSnap.docs.map((d) => d.data() as School),
      schoolInquiries: schoolInquiriesSnap.docs.map((d) => d.data() as SchoolInquiry),
      ambassadors: ambassadorsSnap.docs.map((d) => d.data() as Ambassador),
      referrals: referralsSnap.docs.map((d) => d.data() as Referral),
      commissions: commissionsSnap.docs.map((d) => d.data() as Commission),
      quotations: quotationsSnap.docs.map((d) => d.data() as Quotation),
      orders: ordersSnap.docs.map((d) => d.data() as Order),
      coupons: couponsSnap.docs.map((d) => d.data() as Coupon),
      campaigns: campaignsSnap.docs.map((d) => d.data() as Campaign),
      announcements: announcementsSnap.docs.map((d) => d.data() as Announcement),
      reviews: reviewsSnap.docs.map((d) => d.data() as Review),
      expenses: expensesSnap.docs.map((d) => d.data() as Expense),
      messages: messagesSnap.docs.map((d) => d.data() as ContactMessage),
      users: usersSnap.docs.map((d) => d.data() as UserProfile),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
  }
}

export async function adminSaveProduct(product: Product, cost?: ProductCost, isNew?: boolean): Promise<void> {
  const id = sanitizeId(product.id || generateDocId('prod'));
  const slug = product.slug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '') || id.toLowerCase();

  const payload = {
    id,
    name: clampStr(product.name, 140),
    slug: clampStr(slug, 140),
    category: clampStr(product.category, 80),
    description: clampStr(product.description, 2000),
    basePriceBdt: Math.max(0, Number(product.basePriceBdt) || 0),
    moq: Math.max(1, Math.round(Number(product.moq) || 1)),
    stockCount: Math.max(0, Math.round(Number(product.stockCount) || 0)),
    imageUrl: clampStr(product.imageUrl, 500),
    sizes: product.sizes.slice(0, 10),
    colors: product.colors.slice(0, 10),
    bulkTiers: product.bulkTiers.slice(0, 6),
    customizationFields: product.customizationFields.slice(0, 12),
    featured: Boolean(product.featured),
    published: Boolean(product.published),
    createdAt: isNew ? serverTimestamp() : product.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    if (isNew) {
      batch.set(doc(db, 'products', id), payload);
    } else {
      batch.set(doc(db, 'products', id), payload, { merge: false });
    }
    if (cost) {
      batch.set(doc(db, 'productCosts', id), {
        productId: id,
        manufacturingCostBdt: Math.max(0, Number(cost.manufacturingCostBdt) || 0),
        packagingCostBdt: Math.max(0, Number(cost.packagingCostBdt) || 0),
        deliveryCostBdt: Math.max(0, Number(cost.deliveryCostBdt) || 0),
        designCostBdt: Math.max(0, Number(cost.designCostBdt) || 0),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
  }
}

export async function adminDeleteProduct(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function adminSaveCategory(cat: CategoryRecord): Promise<void> {
  const id = sanitizeId(cat.id || generateDocId('cat'));
  const slug = cat.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || id.toLowerCase();
  try {
    await setDoc(doc(db, 'categories', id), {
      id,
      name: clampStr(cat.name, 80),
      slug: clampStr(slug, 80),
      description: clampStr(cat.description, 400),
      sortOrder: Math.max(0, Math.round(cat.sortOrder)),
      active: Boolean(cat.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${id}`);
  }
}

export async function adminSaveSchool(school: School, isNew?: boolean): Promise<void> {
  const id = sanitizeId(school.id || generateDocId('sch'));
  try {
    await setDoc(doc(db, 'schools', id), {
      id,
      name: clampStr(school.name, 160),
      district: clampStr(school.district, 80),
      city: clampStr(school.city, 80),
      institutionType: school.institutionType,
      partnerStatus: school.partnerStatus,
      assignedAmbassadorId: clampStr(school.assignedAmbassadorId || '', 128),
      totalOrders: Math.max(0, Math.round(school.totalOrders || 0)),
      totalRevenueBdt: Math.max(0, Math.round(school.totalRevenueBdt || 0)),
      createdAt: isNew ? serverTimestamp() : school.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `schools/${id}`);
  }
}

export async function adminUpdateAmbassador(
  ambassador: Ambassador,
  updates: Partial<Pick<Ambassador, 'status' | 'tier' | 'commissionRate' | 'schoolId' | 'schoolName'>>,
): Promise<void> {
  const next = {
    ...ambassador,
    ...updates,
    updatedAt: serverTimestamp(),
  };
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'ambassadors', ambassador.uid), next);
    if (next.status === 'approved') {
      batch.set(doc(db, 'ambassadorLeaderboard', ambassador.uid), {
        uid: ambassador.uid,
        displayName: clampStr(ambassador.fullName, 120),
        schoolName: clampStr(next.schoolName, 160),
        tier: next.tier,
        verifiedSalesBdt: ambassador.verifiedSalesBdt,
        verifiedOrdersCount: 0,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      batch.update(doc(db, 'users', ambassador.uid), {
        role: 'ambassador',
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `ambassadors/${ambassador.uid}`);
  }
}

export async function adminUpdateOrder(
  order: Order,
  updates: Partial<Pick<Order, 'stage' | 'paymentStatus' | 'deliveryStatus' | 'assignedAmbassadorId' | 'notes'>>,
): Promise<void> {
  const nextOrder: Order = {
    ...order,
    ...updates,
  };
  const trackingUpdate = {
    trackingKey: order.trackingKey,
    referenceCode: order.referenceCode,
    schoolName: order.schoolName,
    productSummary: order.productSummary,
    quantity: order.quantity,
    stage: nextOrder.stage,
    paymentStatus: nextOrder.paymentStatus,
    deliveryStatus: nextOrder.deliveryStatus,
    updatedAt: serverTimestamp(),
  };
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', order.id), {
      ...nextOrder,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'orderTrackings', order.trackingKey), trackingUpdate);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
  }
}

export async function adminVerifyAndIssueCommission(order: Order, ambassador: Ambassador): Promise<Commission> {
  if (order.paymentStatus !== 'paid' || order.stage === 'Cancelled') {
    throw new Error('Commissions can only be issued on paid, non-cancelled, non-refunded orders.');
  }
  const eligibleAmountBdt = Math.max(0, order.eligibleNetBdt);
  const ratePercent = ambassador.commissionRate;
  const commissionAmountBdt = Math.round(eligibleAmountBdt * (ratePercent / 100));
  const id = generateDocId('com');

  const commissionPayload = {
    id,
    ambassadorId: ambassador.uid,
    orderId: order.id,
    orderReference: order.referenceCode,
    eligibleAmountBdt,
    ratePercent,
    commissionAmountBdt,
    status: 'approved' as const,
    paymentReference: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const nextVerifiedSales = ambassador.verifiedSalesBdt + eligibleAmountBdt;
  const nextBalance = ambassador.commissionBalanceBdt + commissionAmountBdt;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'commissions', id), commissionPayload);
    batch.set(doc(db, 'ambassadors', ambassador.uid), {
      ...ambassador,
      verifiedSalesBdt: nextVerifiedSales,
      commissionBalanceBdt: nextBalance,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'ambassadorLeaderboard', ambassador.uid), {
      uid: ambassador.uid,
      displayName: clampStr(ambassador.fullName, 120),
      schoolName: clampStr(ambassador.schoolName, 160),
      tier: ambassador.tier,
      verifiedSalesBdt: nextVerifiedSales,
      verifiedOrdersCount: 1,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { ...commissionPayload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `commissions/${id}`);
  }
}

export async function adminMarkCommissionPaid(
  commission: Commission,
  ambassador: Ambassador,
  paymentReference: string,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'commissions', commission.id), {
      ...commission,
      status: 'paid',
      paymentReference: clampStr(paymentReference || 'BKASH-PAYOUT', 120),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'ambassadors', ambassador.uid), {
      ...ambassador,
      commissionBalanceBdt: Math.max(0, ambassador.commissionBalanceBdt - commission.commissionAmountBdt),
      paidCommissionBdt: ambassador.paidCommissionBdt + commission.commissionAmountBdt,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `commissions/${commission.id}`);
  }
}

export async function adminUpdateQuotation(
  q: Quotation,
  updates: Partial<Pick<Quotation, 'quotedAmountBdt' | 'status' | 'notes'>>,
): Promise<void> {
  try {
    await setDoc(doc(db, 'quotations', q.id), {
      ...q,
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `quotations/${q.id}`);
  }
}

export async function adminUpdateReferral(
  referral: Referral,
  updates: Partial<Pick<Referral, 'status' | 'orderValueBdt' | 'linkedOrderId'>>,
): Promise<void> {
  try {
    await setDoc(doc(db, 'referrals', referral.id), {
      ...referral,
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `referrals/${referral.id}`);
  }
}

export async function adminSaveCoupon(coupon: Coupon): Promise<void> {
  const code = coupon.code.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
  try {
    await setDoc(doc(db, 'coupons', code), {
      code,
      discountType: coupon.discountType,
      value: Math.max(0, Number(coupon.value) || 0),
      minOrderBdt: Math.max(0, Number(coupon.minOrderBdt) || 0),
      active: Boolean(coupon.active),
      description: clampStr(coupon.description, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `coupons/${code}`);
  }
}

export async function adminSaveCampaign(campaign: Campaign): Promise<void> {
  const id = sanitizeId(campaign.id || generateDocId('cmp'));
  try {
    await setDoc(doc(db, 'campaigns', id), {
      id,
      title: clampStr(campaign.title, 140),
      season: clampStr(campaign.season, 80),
      description: clampStr(campaign.description, 500),
      discountNote: clampStr(campaign.discountNote || '', 120),
      active: Boolean(campaign.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `campaigns/${id}`);
  }
}

export async function adminPublishAnnouncement(input: {
  title: string;
  body: string;
  priority: 'normal' | 'important';
}): Promise<void> {
  const id = generateDocId('ann');
  try {
    await setDoc(doc(db, 'announcements', id), {
      id,
      title: clampStr(input.title, 140),
      body: clampStr(input.body, 1500),
      priority: input.priority,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `announcements/${id}`);
  }
}

export async function adminSaveExpense(input: {
  title: string;
  category: Expense['category'];
  amountBdt: number;
}): Promise<void> {
  const id = generateDocId('exp');
  try {
    await setDoc(doc(db, 'expenses', id), {
      id,
      title: clampStr(input.title, 160),
      category: input.category,
      amountBdt: Math.max(0, Number(input.amountBdt) || 0),
      recordedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `expenses/${id}`);
  }
}

export async function adminUpdateReviewPublish(review: Review, published: boolean): Promise<void> {
  try {
    await setDoc(doc(db, 'reviews', review.id), {
      ...review,
      published,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${review.id}`);
  }
}

export async function adminUpdateSchoolInquiryStatus(
  inquiry: SchoolInquiry,
  status: SchoolInquiry['status'],
): Promise<void> {
  try {
    await setDoc(doc(db, 'schoolInquiries', inquiry.id), {
      ...inquiry,
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `schoolInquiries/${inquiry.id}`);
  }
}

export async function adminSaveSiteSettings(settings: SiteSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      announcementText: clampStr(settings.announcementText, 160),
      announcementEnabled: Boolean(settings.announcementEnabled),
      heroHeadline: clampStr(settings.heroHeadline, 160),
      heroSubheadline: clampStr(settings.heroSubheadline, 400),
      whatsappNumber: clampStr(settings.whatsappNumber, 32),
      contactEmail: clampStr(settings.contactEmail, 160),
      starterCommissionRate: Math.min(20, Math.max(0, Number(settings.starterCommissionRate) || 3)),
      activeCommissionRate: Math.min(20, Math.max(0, Number(settings.activeCommissionRate) || 4)),
      topPerformerCommissionRate: Math.min(20, Math.max(0, Number(settings.topPerformerCommissionRate) || 5)),
      personalizationFeeBdt: Math.max(0, Number(settings.personalizationFeeBdt) || 0),
      customDesignFeeBdt: Math.max(0, Number(settings.customDesignFeeBdt) || 0),
      preLaunchMode: Boolean(settings.preLaunchMode),
      enableDirectCheckout: Boolean(settings.enableDirectCheckout),
      enableAmbassadorApplications: Boolean(settings.enableAmbassadorApplications),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
  }
}

export async function adminUpdateContactMessageStatus(
  msg: ContactMessage,
  status: ContactMessage['status'],
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', msg.id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${msg.id}`);
  }
}

export function exportRowsToCsv(filename: string, rows: Record<string, string | number | boolean>[]): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(','),
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
