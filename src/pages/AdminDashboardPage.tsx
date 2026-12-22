import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BadgePercent,
  BarChart3,
  Bell,
  Boxes,
  Building2,
  Calendar,
  CheckCircle2,
  Coins,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Filter,
  Flame,
  Globe,
  Hash,
  Layers,
  Lock,
  LogIn,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Package,
  Pencil,
  Percent,
  Phone,
  Plus,
  Printer,
  Radio,
  Receipt,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Type,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { AdminAnalyticsPanel } from '../components/admin/AdminAnalyticsPanel';
import {
  InvoicePrintModal,
  PrintDocumentTarget,
} from '../components/admin/InvoicePrintModal';
import { ProductEditModal } from '../components/admin/ProductEditModal';
import {
  AdminSkeletonWorkspace,
  HoldToConfirmButton,
  ProgressSubmitButton,
  SquashToggle,
} from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { useToast } from '../components/ToastProvider';
import { useFirebase } from '../contexts/FirebaseContext';
import { BRAND_IMAGES } from '../data/foundingCatalog';
import {
  adminDeleteProduct,
  adminFetchAllCollections,
  adminMarkCommissionPaid,
  adminPublishAnnouncement,
  adminSaveCampaign,
  adminSaveCategory,
  adminSaveCoupon,
  adminSaveExpense,
  adminSaveProduct,
  adminSaveSchool,
  adminSaveSiteSettings,
  adminUpdateAmbassador,
  adminUpdateContactMessageStatus,
  adminUpdateOrder,
  adminUpdateQuotation,
  adminUpdateReferral,
  adminUpdateReviewPublish,
  adminUpdateSchoolInquiryStatus,
  adminVerifyAndIssueCommission,
  exportRowsToCsv,
  generateDocId,
  initializeFoundingCatalog,
  toDateLabel,
} from '../services/firestoreService';
import {
  Ambassador,
  Announcement,
  Campaign,
  CategoryRecord,
  Commission,
  ContactMessage,
  Coupon,
  DeliveryStatus,
  Expense,
  Order,
  ORDER_STAGES,
  OrderStage,
  PaymentStatus,
  Product,
  PRODUCT_CATEGORIES,
  ProductCost,
  Quotation,
  Referral,
  Review,
  School,
  SchoolInquiry,
  SiteSettings,
  UserProfile,
} from '../types/domain';

type AdminTab =
  | 'overview'
  | 'catalog'
  | 'orders'
  | 'quotations'
  | 'ambassadors'
  | 'schools'
  | 'marketing'
  | 'settings';

interface AdminDashboardPageProps {
  settings: SiteSettings;
  onRefreshStorefront: () => Promise<void>;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  settings,
  onRefreshStorefront,
}) => {
  const { user, isAdmin, authReady, signInWithGoogle } = useFirebase();
  const { showToast } = useToast();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [busyMsg, setBusyMsg] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [printTarget, setPrintTarget] = useState<PrintDocumentTarget | null>(null);

  // Order search & filter state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStageFilter, setOrderStageFilter] = useState<string>('all');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState<string>('all');
  const [orderDeliveryFilter, setOrderDeliveryFilter] = useState<string>('all');

  const [products, setProducts] = useState<Product[]>([]);
  const [productCosts, setProductCosts] = useState<ProductCost[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [schoolInquiries, setSchoolInquiries] = useState<SchoolInquiry[]>([]);
  const [ambassadors, setAmbassadors] = useState<Ambassador[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  // Form states
  const [cmsDraft, setCmsDraft] = useState<SiteSettings>(settings);
  useEffect(() => setCmsDraft(settings), [settings]);

  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState<string>('Custom Hoodies');
  const [newProdPrice, setNewProdPrice] = useState(1200);
  const [newProdMoq, setNewProdMoq] = useState(20);
  const [newProdStock, setNewProdStock] = useState(200);
  const [newProdMfgCost, setNewProdMfgCost] = useState(650);
  const [newProdDesc, setNewProdDesc] = useState('');

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolCity, setNewSchoolCity] = useState('Dhaka');
  const [newSchoolDist, setNewSchoolDist] = useState('Dhaka');
  const [newSchoolType, setNewSchoolType] = useState<School['institutionType']>('School');

  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'fixed'>('percent');
  const [newCouponVal, setNewCouponVal] = useState(10);
  const [newCouponMin, setNewCouponMin] = useState(3000);
  const [newCouponDesc, setNewCouponDesc] = useState('');

  const [newCampTitle, setNewCampTitle] = useState('');
  const [newCampSeason, setNewCampSeason] = useState('Batch 2026');
  const [newCampDesc, setNewCampDesc] = useState('');
  const [newCampNote, setNewCampNote] = useState('');

  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnBody, setNewAnnBody] = useState('');

  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpCat, setNewExpCat] = useState<Expense['category']>('Operations');
  const [newExpAmt, setNewExpAmt] = useState(0);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const data = await adminFetchAllCollections();
      setProducts(data.products);
      setProductCosts(data.productCosts);
      setCategories(data.categories);
      setSchools(data.schools);
      setSchoolInquiries(data.schoolInquiries);
      setAmbassadors(data.ambassadors);
      setReferrals(data.referrals);
      setCommissions(data.commissions);
      setQuotations(data.quotations);
      setOrders(data.orders);
      setCoupons(data.coupons);
      setCampaigns(data.campaigns);
      setAnnouncements(data.announcements);
      setReviews(data.reviews);
      setExpenses(data.expenses);
      setMessages(data.messages);
      setUsers(data.users);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAll();
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, isAdmin, loadAll]);

  if (!authReady) {
    return (
      <div className="w-full min-h-[60vh] bg-[#001F19] tlb-bg-grid-dark flex flex-col items-center justify-center gap-3 p-12 text-center text-xs font-heading font-semibold uppercase tracking-[0.2em] text-[#C8F34A]">
        <ShieldCheck className="w-7 h-7 animate-pulse" aria-hidden="true" />
        <span>Verifying credentials...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <section className="w-full min-h-[78vh] bg-[#001F19] tlb-bg-grid-dark relative overflow-hidden flex items-center justify-center px-4 py-16">
        <ResilientImage
          src={BRAND_IMAGES.apparelStudio}
          alt="THE LAST BENCH studio workspace"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-22"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#001F19]/85 via-[#001F19]/82 to-[#001F19]/92"
        />
        <div className="relative z-10 w-full max-w-lg rounded-[24px] bg-[#063D30]/92 backdrop-blur-md border border-[#C8F34A]/28 p-9 sm:p-12 text-center space-y-5 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.65)]">
          <TlbDeskLockupSvg variant="dark" className="w-32 sm:w-40 h-auto mx-auto" />
          <div>
            <span className="tlb-eyebrow-dark">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Operations · Control Center</span>
            </span>
          </div>
          <h1 className="font-serif font-medium text-4xl sm:text-5xl text-[#FFFFFF] leading-[1.04] tracking-[-0.02em]">
            Admin console{' '}
            <span className="font-editorial-italic text-[#C8F34A]">sign-in.</span>
          </h1>
          <p className="text-sm text-[#D3E5DC] leading-relaxed max-w-md mx-auto">
            Sign in with an authorized administrator Google account to manage products, orders,
            quotations, ambassadors, and live website settings.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="min-h-[50px] inline-flex items-center justify-center gap-2.5 px-8 py-3 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Sign In with Google</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="w-full min-h-[78vh] bg-[#001F19] tlb-bg-grid-dark relative overflow-hidden flex items-center justify-center px-4 py-16">
        <ResilientImage
          src={BRAND_IMAGES.apparelStudio}
          alt="THE LAST BENCH studio workspace"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-22"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#001F19]/85 via-[#001F19]/85 to-[#001F19]/92"
        />
        <div className="relative z-10 w-full max-w-lg rounded-[24px] bg-[#063D30]/92 backdrop-blur-md border border-[#C8F34A]/28 p-9 sm:p-12 text-center space-y-5 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.65)]">
          <TlbDeskLockupSvg variant="dark" className="w-32 sm:w-36 h-auto mx-auto" />
          <div>
            <span className="tlb-eyebrow-dark">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Operations · Restricted</span>
            </span>
          </div>
          <h1 className="font-serif font-medium text-4xl sm:text-5xl text-[#FFFFFF] leading-[1.04]">
            Restricted{' '}
            <span className="font-editorial-italic text-[#C8F34A]">access.</span>
          </h1>
          <p className="text-sm text-[#D3E5DC] leading-relaxed">
            Signed in as <span className="font-mono font-semibold text-[#C8F34A]">{user.email}</span>.
            Administrator permissions are required to manage orders, commissions, and catalog
            settings.
          </p>
        </div>
      </section>
    );
  }

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setBusyMsg(label);
    try {
      await fn();
      await loadAll();
      await onRefreshStorefront();
      showToast(label.replace(/\.\.\.$/, ' complete'), 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Action failed';
      showToast(msg, 'error');
    } finally {
      setBusyMsg('');
    }
  };

  const normalizedOrderQuery = orderSearch.trim().toLowerCase();
  const hasOrderFilters =
    Boolean(normalizedOrderQuery) ||
    orderStageFilter !== 'all' ||
    orderPaymentFilter !== 'all' ||
    orderDeliveryFilter !== 'all';

  const filteredOrders = orders.filter((ord) => {
    if (orderStageFilter !== 'all' && ord.stage !== orderStageFilter) return false;
    if (orderPaymentFilter !== 'all' && ord.paymentStatus !== orderPaymentFilter) return false;
    if (orderDeliveryFilter !== 'all' && ord.deliveryStatus !== orderDeliveryFilter) return false;
    if (normalizedOrderQuery) {
      const haystack = [
        ord.referenceCode,
        ord.schoolName,
        ord.customerName,
        ord.customerPhone,
        ord.customerEmail,
        ord.productSummary,
        ord.referralCode || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedOrderQuery)) return false;
    }
    return true;
  });

  const editingProductCost = editingProduct
    ? productCosts.find((c) => c.productId === editingProduct.id)
    : undefined;

  const navTabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
    { id: 'catalog', label: 'Catalog & Costing', icon: Package, count: products.length },
    { id: 'orders', label: 'Orders & Lifecycle', icon: ShoppingCart, count: orders.length },
    {
      id: 'quotations',
      label: 'Quotes, Leads & CRM',
      icon: FileSpreadsheet,
      count: quotations.length + schoolInquiries.length + messages.length,
    },
    { id: 'ambassadors', label: 'Ambassadors & Payouts', icon: Users, count: ambassadors.length },
    { id: 'schools', label: 'School Database', icon: Building2, count: schools.length },
    {
      id: 'marketing',
      label: 'Promos, Reviews & Ops',
      icon: Megaphone,
      count: coupons.length + campaigns.length,
    },
    { id: 'settings', label: 'Website CMS & Rules', icon: Settings },
  ];

  return (
    <div className="w-full bg-[#FAF9EC] tlb-bg-dot-ivory min-h-screen">
      {/* Full-Bleed Photographic Midnight Admin Masthead */}
      <section className="w-full bg-[#001F19] tlb-bg-grid-dark text-[#FFFFFF] relative overflow-hidden border-b border-[#C8F34A]/18">
        <ResilientImage
          src={BRAND_IMAGES.apparelStudio}
          alt="THE LAST BENCH production control studio"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#001F19] via-[#001F19]/92 to-[#001F19]/75"
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 pb-10 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-5 sm:gap-7 min-w-0">
              <TlbDeskLockupSvg
                variant="dark"
                className="w-28 sm:w-32 md:w-36 h-auto shrink-0 hidden sm:block"
              />
              <div className="min-w-0 space-y-2.5">
                <span className="tlb-eyebrow-dark">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>The Last Bench · Operations Control Center</span>
                </span>
                <h1
                  className="font-serif font-medium text-[#FFFFFF] leading-[1.03] tracking-[-0.02em]"
                  style={{ fontSize: 'clamp(2.3rem, 4.4vw, 3.8rem)' }}
                >
                  Admin{' '}
                  <span className="font-editorial-italic text-[#C8F34A]">console.</span>
                </h1>
                <p className="text-xs sm:text-sm text-[#D3E5DC] max-w-xl leading-relaxed">
                  Manage your live storefront catalog, orders, bulk quotations, campus ambassadors,
                  and website CMS in the exact same editorial design system powered by Firestore.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {products.length === 0 && (
                <button
                  type="button"
                  onClick={() =>
                    void runAction('Initializing Founding Catalog...', initializeFoundingCatalog)
                  }
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-heading font-semibold uppercase tracking-[0.14em] tlb-btn-primary cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Initialize Founding Catalog</span>
                </button>
              )}
              <a
                href="/"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-heading font-semibold uppercase tracking-[0.14em] tlb-btn-ghost-dark"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Live Site</span>
              </a>
              <button
                type="button"
                onClick={() => void loadAll()}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-heading font-semibold uppercase tracking-[0.14em] tlb-btn-secondary cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Storefront-Style Quick Stat Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-6 border-t border-[#FFFFFF]/12">
            {[
              { label: 'Catalog SKUs', value: products.length, icon: Package },
              { label: 'Orders', value: orders.length, icon: ShoppingCart },
              { label: 'Bulk Quotes', value: quotations.length, icon: FileSpreadsheet },
              { label: 'Partner Schools', value: schools.length, icon: Building2 },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="tlb-card-dark px-5 py-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C8F34A]">
                      {stat.label}
                    </div>
                    <div className="font-mono font-bold text-2xl sm:text-3xl text-[#FFFFFF] tabular-nums mt-1.5 leading-none">
                      {stat.value}
                    </div>
                  </div>
                  <span className="tlb-icon-box-lime shrink-0">
                    <Icon className="w-4.5 h-4.5" strokeWidth={1.9} aria-hidden="true" />
                  </span>
                </div>
              );
            })}
          </div>

          {busyMsg && (
            <p className="inline-flex items-center gap-2 text-[11px] font-heading font-semibold uppercase tracking-[0.16em] text-[#C8F34A]">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{busyMsg}</span>
            </p>
          )}
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Evergreen Sidebar Navigation */}
        <LayoutGroup id="tlb-admin-nav">
          <aside className="lg:col-span-3 tlb-card-dark p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible lg:sticky lg:top-24">
            <div className="hidden lg:flex items-center gap-2 px-3 pt-1 pb-2.5 mb-1 border-b border-[#FFFFFF]/12 font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8F34A]/85">
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Workspace Modules</span>
            </div>
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative shrink-0 lg:w-full min-h-[46px] flex items-center justify-between gap-2 px-3.5 py-2.5 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] rounded-[12px] text-left transition-colors cursor-pointer ${
                    active ? 'text-[#001F19]' : 'text-[#F5F4DC]/88 hover:bg-[#FFFFFF]/8 hover:text-[#FFFFFF]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tlb-admin-tab-rect"
                      transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
                      className="absolute inset-0 rounded-[12px] bg-[#C8F34A] shadow-[0_8px_22px_-8px_rgba(200,243,74,0.65)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-[8px] inline-flex items-center justify-center shrink-0 transition-colors ${
                        active ? 'bg-[#001F19]/12 text-[#001F19]' : 'bg-[#FFFFFF]/8 text-[#C8F34A]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && !loading && (
                    <span
                      className={`relative z-10 text-[10px] font-mono font-bold tabular-nums px-2 py-0.5 rounded-full shrink-0 ${
                        active
                          ? 'bg-[#001F19] text-[#C8F34A]'
                          : 'bg-[#FFFFFF]/12 text-[#F5F4DC]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>
        </LayoutGroup>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {loading ? (
            <AdminSkeletonWorkspace />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              {/* 1. OVERVIEW & ANALYTICS */}
              {tab === 'overview' && (
                <AdminAnalyticsPanel
                  products={products}
                  productCosts={productCosts}
                  orders={orders}
                  quotations={quotations}
                  schools={schools}
                  ambassadors={ambassadors}
                  commissions={commissions}
                  expenses={expenses}
                />
              )}

              {/* 2. CATALOG, CATEGORIES, PRICING, INVENTORY & UNIT COSTS */}
              {tab === 'catalog' && (
                <div className="space-y-6">
                  {/* Add Product */}
                  <div className="tlb-card-lux p-6 sm:p-7 space-y-5">
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#D9DFCE]">
                      <div className="flex items-center gap-3">
                        <span className="tlb-icon-box-sm">
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                          Add New Product SKU
                        </h2>
                      </div>
                      <span className="tlb-eyebrow-light">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Live Catalog</span>
                      </span>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newProdName.trim()) return;
                        const id = generateDocId('prod');
                        void runAction('Saving product...', async () => {
                          await adminSaveProduct(
                            {
                              id,
                              name: newProdName,
                              slug: newProdName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                              category: newProdCat,
                              description:
                                newProdDesc ||
                                'Custom-crafted school merchandise manufactured in Dhaka.',
                              basePriceBdt: newProdPrice,
                              moq: newProdMoq,
                              stockCount: newProdStock,
                              imageUrl: BRAND_IMAGES.batchHoodie,
                              sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
                              colors: ['Forest Green', 'Charcoal Black', 'Cream'],
                              bulkTiers: [
                                { minQty: 20, discountPercent: 5 },
                                { minQty: 50, discountPercent: 12 },
                              ],
                              customizationFields: ['School Name', 'Batch Year', 'Embroidery'],
                              featured: true,
                              published: true,
                            },
                            {
                              productId: id,
                              manufacturingCostBdt: newProdMfgCost,
                              packagingCostBdt: 50,
                              deliveryCostBdt: 60,
                              designCostBdt: 30,
                            },
                            true,
                          );
                          setNewProdName('');
                          setNewProdDesc('');
                        });
                      }}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3.5"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Product Name *"
                        value={newProdName}
                        onChange={(e) => setNewProdName(e.target.value)}
                        className="sm:col-span-2 px-3.5 py-2.5 text-xs tlb-input"
                      />
                      <select
                        value={newProdCat}
                        onChange={(e) => setNewProdCat(e.target.value)}
                        className="px-3.5 py-2.5 text-xs tlb-input"
                      >
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <div>
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#43544B] mb-1">
                          <Wallet className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                          Price (BDT)
                        </label>
                        <input
                          type="number"
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(Number(e.target.value))}
                          className="w-full px-3.5 py-2 text-xs tlb-input font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#43544B] mb-1">
                          <Layers className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                          Mfg Cost (BDT)
                        </label>
                        <input
                          type="number"
                          value={newProdMfgCost}
                          onChange={(e) => setNewProdMfgCost(Number(e.target.value))}
                          className="w-full px-3.5 py-2 text-xs tlb-input font-mono tabular-nums"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#43544B] mb-1">
                            <Hash className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                            MOQ
                          </label>
                          <input
                            type="number"
                            value={newProdMoq}
                            onChange={(e) => setNewProdMoq(Number(e.target.value))}
                            className="w-full px-3.5 py-2 text-xs tlb-input font-mono tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#43544B] mb-1">
                            <Boxes className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                            Stock
                          </label>
                          <input
                            type="number"
                            value={newProdStock}
                            onChange={(e) => setNewProdStock(Number(e.target.value))}
                            className="w-full px-3.5 py-2 text-xs tlb-input font-mono tabular-nums"
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Short description..."
                        value={newProdDesc}
                        onChange={(e) => setNewProdDesc(e.target.value)}
                        className="sm:col-span-2 px-3.5 py-2.5 text-xs tlb-input"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Publish Product</span>
                      </button>
                    </form>
                  </div>

                  {/* Product Table */}
                  <div className="tlb-card-lux p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#D9DFCE]">
                      <div className="flex items-center gap-3">
                        <span className="tlb-icon-box-sm">
                          <Package className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                          Product Pricing &amp; Inventory ({products.length})
                        </h2>
                      </div>
                      <span className="tlb-eyebrow-light font-mono">
                        <Boxes className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Inline Edit Enabled</span>
                      </span>
                    </div>
                    <div className="overflow-x-auto rounded-[14px] border border-[#D9DFCE]">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#001F19] text-[#C8F34A]">
                          <tr>
                            <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                              <span className="inline-flex items-center gap-1.5"><Package className="w-3.5 h-3.5" aria-hidden="true" />Product</span>
                            </th>
                            <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                              <span className="inline-flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" aria-hidden="true" />Category</span>
                            </th>
                            <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                              <span className="inline-flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" aria-hidden="true" />Price</span>
                            </th>
                            <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                              <span className="inline-flex items-center gap-1.5"><Boxes className="w-3.5 h-3.5" aria-hidden="true" />Stock</span>
                            </th>
                            <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />Published</span>
                            </th>
                            <th className="py-3 px-4 text-right font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D9DFCE] bg-[#FFFFFF]">
                          {products.map((p) => (
                            <tr key={p.id} className="hover:bg-[#FAF9EC] transition-colors">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3 min-w-[190px]">
                                  <div className="w-11 h-11 rounded-[10px] overflow-hidden border border-[#D9DFCE] bg-[#F5F4DC] shrink-0">
                                    <ResilientImage
                                      src={p.imageUrl}
                                      alt={p.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-serif text-base font-medium text-[#001F19] truncate">
                                      {p.name}
                                    </div>
                                    <div className="text-[11px] font-mono text-[#43544B] tabular-nums">
                                      MOQ {p.moq} pcs{p.featured ? ' · Featured' : ''}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-[#43544B] font-medium">{p.category}</td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  defaultValue={p.basePriceBdt}
                                  onBlur={(e) => {
                                    const val = Number(e.target.value);
                                    if (val !== p.basePriceBdt && val >= 0) {
                                      void runAction('Updating price...', () =>
                                        adminSaveProduct({ ...p, basePriceBdt: val }),
                                      );
                                    }
                                  }}
                                  className="w-24 px-2.5 py-1.5 tlb-input font-mono tabular-nums text-xs"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  defaultValue={p.stockCount}
                                  onBlur={(e) => {
                                    const val = Number(e.target.value);
                                    if (val !== p.stockCount && val >= 0) {
                                      void runAction('Updating stock...', () =>
                                        adminSaveProduct({ ...p, stockCount: val }),
                                      );
                                    }
                                  }}
                                  className="w-20 px-2.5 py-1.5 tlb-input font-mono tabular-nums text-xs"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <div className="inline-flex items-center gap-2">
                                  <SquashToggle
                                    size="sm"
                                    checked={p.published}
                                    label={`Toggle published status for ${p.name}`}
                                    onChange={(next) =>
                                      void runAction('Updating status...', () =>
                                        adminSaveProduct({ ...p, published: next }),
                                      )
                                    }
                                  />
                                  <span className="text-[11px] font-semibold text-[#001F19]">
                                    {p.published ? 'Published' : 'Draft'}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingProduct(p)}
                                    aria-label={`Edit ${p.name}`}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[10px] font-heading font-semibold uppercase tracking-[0.12em] tlb-btn-secondary cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" aria-hidden="true" />
                                    <span>Edit</span>
                                  </button>
                                  <HoldToConfirmButton
                                    variant="danger"
                                    durationMs={850}
                                    label="Hold Delete"
                                    holdingLabel="Deleting..."
                                    ariaLabel={`Hold to delete ${p.name}`}
                                    icon={<Trash2 className="w-3.5 h-3.5" aria-hidden="true" />}
                                    onConfirm={() =>
                                      void runAction('Deleting...', () => adminDeleteProduct(p.id))
                                    }
                                  />
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Categories Management */}
                  <div className="tlb-card-ivory p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#D9DFCE]">
                      <span className="tlb-icon-box-dark !w-9 !h-9 !rounded-[10px]">
                        <Tag className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                        Product Categories ({categories.length})
                      </h2>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newCatName.trim()) return;
                        void runAction('Saving category...', async () => {
                          await adminSaveCategory({
                            id: generateDocId('cat'),
                            name: newCatName,
                            slug: newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                            description: newCatDesc,
                            sortOrder: categories.length + 1,
                            active: true,
                          });
                          setNewCatName('');
                          setNewCatDesc('');
                        });
                      }}
                      className="flex flex-col sm:flex-row gap-2.5"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Category Name"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        className="px-3.5 py-2.5 text-xs tlb-input"
                      />
                      <input
                        type="text"
                        placeholder="Category Description"
                        value={newCatDesc}
                        onChange={(e) => setNewCatDesc(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 text-xs tlb-input"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add Category</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 3. ORDERS, PRODUCTION LIFECYCLE, PAYMENTS & DELIVERY */}
              {tab === 'orders' && (
                <div className="tlb-card-lux p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D9DFCE]">
                    <div className="flex items-center gap-3">
                      <span className="tlb-icon-box-sm">
                        <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                        Order Lifecycle Management ({filteredOrders.length}
                        {hasOrderFilters ? ` of ${orders.length}` : ''})
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        exportRowsToCsv(
                          'the-last-bench-orders.csv',
                          filteredOrders.map((o) => ({
                            Reference: o.referenceCode,
                            School: o.schoolName,
                            Customer: o.customerName,
                            Phone: o.customerPhone,
                            Quantity: o.quantity,
                            TotalBdt: o.totalBdt,
                            EligibleNetBdt: o.eligibleNetBdt,
                            Stage: o.stage,
                            Payment: o.paymentStatus,
                            Delivery: o.deliveryStatus,
                            ReferralCode: o.referralCode || '',
                          })),
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 text-[11px] font-heading font-semibold uppercase tracking-[0.12em] tlb-btn-dark cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                      <span>Export Orders CSV</span>
                    </button>
                  </div>

                  {/* Order Search & Filter Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 p-4 tlb-card-ivory">
                    <div className="relative sm:col-span-2 lg:col-span-5">
                      <Search
                        className="w-3.5 h-3.5 text-[#063D30] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search ref, school, customer, phone..."
                        aria-label="Search orders"
                        className="w-full pl-9 pr-8 py-2 text-xs tlb-input"
                      />
                      {orderSearch && (
                        <button
                          type="button"
                          onClick={() => setOrderSearch('')}
                          aria-label="Clear order search"
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#43544B] hover:text-[#001F19] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <select
                      value={orderStageFilter}
                      onChange={(e) => setOrderStageFilter(e.target.value)}
                      aria-label="Filter by order stage"
                      className="lg:col-span-3 px-2.5 py-2 text-xs tlb-input"
                    >
                      <option value="all">All Stages</option>
                      {[...ORDER_STAGES, 'Cancelled' as OrderStage].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <select
                      value={orderPaymentFilter}
                      onChange={(e) => setOrderPaymentFilter(e.target.value)}
                      aria-label="Filter by payment status"
                      className="lg:col-span-2 px-2.5 py-2 text-xs tlb-input"
                    >
                      <option value="all">All Payments</option>
                      <option value="pending">Pending</option>
                      <option value="partial">Partial</option>
                      <option value="paid">Paid</option>
                      <option value="refunded">Refunded</option>
                    </select>

                    <select
                      value={orderDeliveryFilter}
                      onChange={(e) => setOrderDeliveryFilter(e.target.value)}
                      aria-label="Filter by delivery status"
                      className="lg:col-span-2 px-2.5 py-2 text-xs tlb-input"
                    >
                      <option value="all">All Delivery</option>
                      <option value="pending">Pending</option>
                      <option value="packed">Packed</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                    </select>

                    {hasOrderFilters && (
                      <div className="sm:col-span-2 lg:col-span-12 flex items-center justify-between text-[11px] pt-1">
                        <span className="inline-flex items-center gap-1.5 text-[#43544B]">
                          <Filter className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                          Showing <strong className="text-[#001F19] font-mono">{filteredOrders.length}</strong>{' '}
                          of {orders.length} orders
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setOrderSearch('');
                            setOrderStageFilter('all');
                            setOrderPaymentFilter('all');
                            setOrderDeliveryFilter('all');
                          }}
                          className="font-semibold text-[#063D30] hover:underline underline-offset-2 cursor-pointer"
                        >
                          Clear Filters
                        </button>
                      </div>
                    )}
                  </div>

                  {orders.length === 0 ? (
                    <div className="py-12 text-center space-y-2 text-[#43544B]">
                      <ShoppingCart className="w-6 h-6 mx-auto opacity-50" aria-hidden="true" />
                      <p className="text-xs">No orders recorded yet.</p>
                    </div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="py-12 text-center space-y-2 text-[#43544B]">
                      <Search className="w-6 h-6 mx-auto opacity-50" aria-hidden="true" />
                      <p className="text-xs">No orders match your current search or filters.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredOrders.map((ord) => {
                        const matchedAmb = ambassadors.find(
                          (a) =>
                            a.uid === ord.assignedAmbassadorId ||
                            (ord.referralCode && a.referralCode === ord.referralCode),
                        );
                        const existingComm = commissions.find((c) => c.orderId === ord.id);
                        return (
                          <div
                            key={ord.id}
                            className="tlb-card-lux p-5 space-y-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#001F19] text-[#C8F34A] font-mono text-[11px] font-bold">
                                  <Hash className="w-3 h-3" aria-hidden="true" />
                                  {ord.referenceCode}
                                </span>
                                <span className="inline-flex items-center gap-1 font-semibold text-[#001F19]">
                                  <Building2 className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                                  {ord.schoolName}
                                </span>
                                <span className="text-[#43544B]">
                                  {ord.customerName} ({ord.customerPhone})
                                </span>
                              </div>
                              <div className="flex items-center gap-2.5 flex-wrap">
                                <span className="font-mono text-sm font-bold text-[#001F19] tabular-nums">
                                  ৳{ord.totalBdt.toLocaleString()} ({ord.quantity} pcs)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setPrintTarget({ type: 'order', data: ord })}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 tlb-btn-secondary text-[10px] font-heading font-semibold uppercase tracking-[0.12em] cursor-pointer"
                                >
                                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Invoice</span>
                                </button>
                              </div>
                            </div>

                            <div className="text-xs text-[#43544B] inline-flex flex-wrap items-center gap-2">
                              <Package className="w-3.5 h-3.5 text-[#063D30] shrink-0" aria-hidden="true" />
                              <span>
                                {ord.productSummary} | Sizes: {ord.sizeBreakdown} | Custom:{' '}
                                {ord.customizationDetails}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[#D9DFCE]">
                              <select
                                value={ord.stage}
                                onChange={(e) =>
                                  void runAction('Updating stage...', () =>
                                    adminUpdateOrder(ord, {
                                      stage: e.target.value as OrderStage,
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs tlb-input"
                              >
                                {[...ORDER_STAGES, 'Cancelled' as OrderStage].map((st) => (
                                  <option key={st} value={st}>
                                    Stage: {st}
                                  </option>
                                ))}
                              </select>

                              <select
                                value={ord.paymentStatus}
                                onChange={(e) =>
                                  void runAction('Updating payment...', () =>
                                    adminUpdateOrder(ord, {
                                      paymentStatus: e.target.value as PaymentStatus,
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs tlb-input"
                              >
                                <option value="pending">Payment: Pending</option>
                                <option value="partial">Payment: Partial</option>
                                <option value="paid">Payment: Paid</option>
                                <option value="refunded">Payment: Refunded</option>
                              </select>

                              <select
                                value={ord.deliveryStatus}
                                onChange={(e) =>
                                  void runAction('Updating delivery...', () =>
                                    adminUpdateOrder(ord, {
                                      deliveryStatus: e.target.value as DeliveryStatus,
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs tlb-input"
                              >
                                <option value="pending">Delivery: Pending</option>
                                <option value="packed">Delivery: Packed</option>
                                <option value="dispatched">Delivery: Dispatched</option>
                                <option value="delivered">Delivery: Delivered</option>
                              </select>

                              <select
                                value={ord.assignedAmbassadorId || matchedAmb?.uid || ''}
                                onChange={(e) =>
                                  void runAction('Assigning ambassador...', () =>
                                    adminUpdateOrder(ord, {
                                      assignedAmbassadorId: e.target.value,
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs tlb-input"
                              >
                                <option value="">No Ambassador Linked</option>
                                {ambassadors
                                  .filter((a) => a.status === 'approved')
                                  .map((a) => (
                                    <option key={a.uid} value={a.uid}>
                                      Amb: {a.fullName} ({a.referralCode})
                                    </option>
                                  ))}
                              </select>
                            </div>

                            {matchedAmb && (
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2">
                                <span className="inline-flex items-center gap-1.5 text-[#43544B]">
                                  <Award className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                                  Ambassador:{' '}
                                  <strong className="text-[#001F19]">{matchedAmb.fullName}</strong>{' '}
                                  (<span className="font-mono">{matchedAmb.commissionRate}%</span> on eligible{' '}
                                  <span className="font-mono">৳{ord.eligibleNetBdt.toLocaleString()}</span>)
                                </span>
                                {existingComm ? (
                                  <span className="inline-flex items-center gap-1.5 text-[#063D30] font-semibold font-mono">
                                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    Commission Issued: ৳
                                    {existingComm.commissionAmountBdt.toLocaleString()} (
                                    {existingComm.status})
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={
                                      ord.paymentStatus !== 'paid' || ord.stage === 'Cancelled'
                                    }
                                    onClick={() =>
                                      void runAction('Verifying commission...', async () => {
                                        await adminVerifyAndIssueCommission(ord, matchedAmb);
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.12em] disabled:opacity-40 cursor-pointer"
                                  >
                                    <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Verify &amp; Issue Commission</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 4. QUOTATIONS, SCHOOL INQUIRIES, MESSAGES & CUSTOMERS */}
              {tab === 'quotations' && (
                <div className="space-y-6">
                  <div className="tlb-card-lux p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#D9DFCE]">
                      <span className="tlb-icon-box-sm">
                        <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                        Bulk Order Quotations ({quotations.length})
                      </h2>
                    </div>
                    {quotations.length === 0 ? (
                      <p className="text-xs text-[#43544B] py-4">No bulk quotations submitted yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {quotations.map((q) => (
                          <div
                            key={q.id}
                            className="tlb-card-ivory p-4 sm:p-5 space-y-2 text-xs"
                          >
                            <div className="flex flex-wrap justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#001F19] text-[#C8F34A] font-mono font-bold text-[11px]">
                                  {q.referenceCode}
                                </span>
                                <strong className="text-[#001F19] inline-flex items-center gap-1">
                                  <Building2 className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                                  {q.schoolName}
                                </strong>
                                <span className="text-[#43544B] inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3" aria-hidden="true" />
                                  {q.schoolLocation}
                                </span>
                              </div>
                              <span className="text-[#43544B] inline-flex items-center gap-1 font-mono">
                                <Calendar className="w-3 h-3" aria-hidden="true" />
                                {toDateLabel(q.createdAt)}
                              </span>
                            </div>
                            <div className="text-[#43544B] flex flex-wrap gap-3">
                              <span>{q.contactName}</span>
                              <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" aria-hidden="true" />{q.contactPhone}</span>
                              <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" aria-hidden="true" />{q.contactEmail}</span>
                            </div>
                            <div className="text-[#001F19] font-medium">
                              {q.productCategory} ({q.estimatedQuantity} units) · Sizes:{' '}
                              {q.sizeDistribution} · Delivery: {q.expectedDeliveryDate}
                            </div>
                            <div className="text-[#43544B]">{q.customizationSummary}</div>
                            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#D9DFCE]">
                              <input
                                type="number"
                                defaultValue={q.quotedAmountBdt}
                                placeholder="Quote BDT"
                                onBlur={(e) =>
                                  void runAction('Saving quote...', () =>
                                    adminUpdateQuotation(q, {
                                      quotedAmountBdt: Number(e.target.value) || 0,
                                    }),
                                  )
                                }
                                className="w-32 px-2.5 py-1.5 tlb-input font-mono tabular-nums text-xs"
                              />
                              <select
                                value={q.status}
                                onChange={(e) =>
                                  void runAction('Updating quote status...', () =>
                                    adminUpdateQuotation(q, {
                                      status: e.target.value as Quotation['status'],
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 tlb-input text-xs"
                              >
                                <option value="new">New</option>
                                <option value="quoted">Quoted</option>
                                <option value="approved">Approved</option>
                                <option value="converted">Converted to Order</option>
                                <option value="archived">Archived</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => setPrintTarget({ type: 'quotation', data: q })}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 tlb-btn-secondary text-[10px] font-heading font-semibold uppercase tracking-[0.12em] cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Print Quote</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* School Partnership Inquiries & Contact Messages */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="tlb-card-lux p-6 space-y-3.5">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#D9DFCE]">
                        <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                          <Building2 className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h3 className="font-serif font-medium text-xl text-[#001F19]">
                          School Inquiries ({schoolInquiries.length})
                        </h3>
                      </div>
                      {schoolInquiries.length === 0 ? (
                        <p className="text-xs text-[#43544B]">No inquiries yet.</p>
                      ) : (
                        schoolInquiries.map((si) => (
                          <div
                            key={si.id}
                            className="tlb-card-ivory p-4 text-xs space-y-1.5"
                          >
                            <div className="font-semibold text-[#001F19] inline-flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                              {si.schoolName} ({si.location})
                            </div>
                            <div className="text-[#43544B]">
                              {si.contactName} · {si.roleTitle} · {si.contactPhone}
                            </div>
                            <p className="text-[#43544B]">{si.message}</p>
                            <select
                              value={si.status}
                              onChange={(e) =>
                                void runAction('Updating...', () =>
                                  adminUpdateSchoolInquiryStatus(
                                    si,
                                    e.target.value as SchoolInquiry['status'],
                                  ),
                                )
                              }
                              className="mt-1 px-2.5 py-1.5 tlb-input text-xs"
                            >
                              <option value="new">New</option>
                              <option value="reviewing">Reviewing</option>
                              <option value="partnered">Partnered</option>
                              <option value="archived">Archived</option>
                            </select>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="tlb-card-lux p-6 space-y-3.5">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#D9DFCE]">
                        <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                          <MessageSquare className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h3 className="font-serif font-medium text-xl text-[#001F19]">
                          Contact Messages ({messages.length})
                        </h3>
                      </div>
                      {messages.length === 0 ? (
                        <p className="text-xs text-[#43544B]">No messages yet.</p>
                      ) : (
                        messages.map((m) => (
                          <div
                            key={m.id}
                            className="tlb-card-ivory p-4 text-xs space-y-1.5"
                          >
                            <div className="font-semibold text-[#001F19]">{m.subject}</div>
                            <div className="text-[#43544B]">
                              {m.name} · {m.phone} · {m.email}
                            </div>
                            <p className="text-[#43544B]">{m.message}</p>
                            <select
                              value={m.status}
                              onChange={(e) =>
                                void runAction('Updating...', () =>
                                  adminUpdateContactMessageStatus(
                                    m,
                                    e.target.value as ContactMessage['status'],
                                  ),
                                )
                              }
                              className="mt-1 px-2.5 py-1.5 tlb-input text-xs"
                            >
                              <option value="new">New</option>
                              <option value="replied">Replied</option>
                              <option value="archived">Archived</option>
                            </select>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Registered Customers */}
                  <div className="tlb-card-lux p-6 sm:p-7">
                    <div className="flex items-center gap-3 pb-3 mb-4 border-b border-[#D9DFCE]">
                      <span className="tlb-icon-box-sm !w-9 !h-9 !rounded-[10px]">
                        <Users className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <h3 className="font-serif font-medium text-xl text-[#001F19]">
                        Registered Users &amp; Accounts ({users.length})
                      </h3>
                    </div>
                    <div className="overflow-x-auto rounded-[14px] border border-[#D9DFCE]">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#001F19] text-[#C8F34A]">
                          <tr>
                            <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Name</th>
                            <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Email</th>
                            <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Role</th>
                            <th className="py-3 px-4 text-right font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Joined</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D9DFCE] bg-[#FFFFFF]">
                          {users.map((u) => (
                            <tr key={u.uid} className="hover:bg-[#FAF9EC] transition-colors">
                              <td className="py-3 px-4 font-semibold text-[#001F19]">
                                {u.displayName}
                              </td>
                              <td className="py-3 px-4 text-[#43544B]">{u.email}</td>
                              <td className="py-3 px-4 capitalize">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#F5F4DC] border border-[#D9DFCE] text-[#063D30] font-semibold text-[11px]">
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right text-[#43544B] font-mono tabular-nums">
                                {toDateLabel(u.createdAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. AMBASSADORS, REFERRALS, COMMISSIONS & ANNOUNCEMENTS */}
              {tab === 'ambassadors' && (
                <div className="space-y-6">
                  <div className="tlb-card-lux p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#D9DFCE]">
                      <span className="tlb-icon-box-sm">
                        <Users className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                        Ambassador Applications &amp; Tiers ({ambassadors.length})
                      </h2>
                    </div>
                    {ambassadors.length === 0 ? (
                      <p className="text-xs text-[#43544B]">No ambassador applications yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {ambassadors.map((amb) => (
                          <div
                            key={amb.uid}
                            className="tlb-card-ivory p-4 sm:p-5 space-y-2.5 text-xs"
                          >
                            <div className="flex flex-wrap justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#001F19] text-[#C8F34A] font-mono font-bold text-[11px]">
                                  {amb.ambassadorCode}
                                </span>
                                <strong className="text-[#001F19]">{amb.fullName}</strong>
                                <span className="text-[#43544B]">({amb.schoolName} · {amb.classBatch})</span>
                              </div>
                              <div className="font-mono font-bold text-[#063D30]">Ref: {amb.referralCode}</div>
                            </div>
                            <div className="text-[#43544B]">
                              {amb.email} · {amb.phone} · Verified Sales: <span className="font-mono font-semibold text-[#001F19]">৳{amb.verifiedSalesBdt.toLocaleString()}</span> · Balance: <span className="font-mono font-semibold text-[#063D30]">৳{amb.commissionBalanceBdt.toLocaleString()}</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#D9DFCE]">
                              <select
                                value={amb.status}
                                onChange={(e) =>
                                  void runAction('Updating ambassador status...', () =>
                                    adminUpdateAmbassador(amb, {
                                      status: e.target.value as Ambassador['status'],
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 tlb-input text-xs"
                              >
                                <option value="pending">Status: Pending</option>
                                <option value="approved">Status: Approved</option>
                                <option value="suspended">Status: Suspended</option>
                                <option value="rejected">Status: Rejected</option>
                              </select>
                              <select
                                value={amb.tier}
                                onChange={(e) => {
                                  const nextTier = e.target.value as Ambassador['tier'];
                                  const rate =
                                    nextTier === 'Top Performer'
                                      ? settings.topPerformerCommissionRate
                                      : nextTier === 'Active'
                                      ? settings.activeCommissionRate
                                      : settings.starterCommissionRate;
                                  void runAction('Updating tier...', () =>
                                    adminUpdateAmbassador(amb, {
                                      tier: nextTier,
                                      commissionRate: rate,
                                    }),
                                  );
                                }}
                                className="px-2.5 py-1.5 tlb-input text-xs"
                              >
                                <option value="Starter">Tier: Starter</option>
                                <option value="Active">Tier: Active</option>
                                <option value="Top Performer">Tier: Top Performer</option>
                              </select>
                              <input
                                type="number"
                                step="0.5"
                                defaultValue={amb.commissionRate}
                                onBlur={(e) => {
                                  const r = Number(e.target.value);
                                  if (r !== amb.commissionRate && r >= 0 && r <= 20) {
                                    void runAction('Updating rate...', () =>
                                      adminUpdateAmbassador(amb, { commissionRate: r }),
                                    );
                                  }
                                }}
                                className="px-2.5 py-1.5 tlb-input font-mono tabular-nums text-xs"
                                title="Custom Commission Rate %"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Referrals & Commissions */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="tlb-card-lux p-6 space-y-3.5">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#D9DFCE]">
                        <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                          <Send className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h3 className="font-serif font-medium text-xl text-[#001F19]">
                          Submitted Referrals ({referrals.length})
                        </h3>
                      </div>
                      {referrals.map((r) => (
                        <div
                          key={r.id}
                          className="tlb-card-ivory p-4 text-xs space-y-1.5"
                        >
                          <div className="font-semibold text-[#001F19]">
                            {r.schoolName} · {r.productCategory} ({r.estimatedQuantity} pcs)
                          </div>
                          <div className="text-[#43544B]">
                            By {r.ambassadorName} ({r.referralCode}) · Lead: {r.contactName}{' '}
                            {r.contactPhone}
                          </div>
                          <div className="flex gap-2 pt-1">
                            <select
                              value={r.status}
                              onChange={(e) =>
                                void runAction('Updating referral...', () =>
                                  adminUpdateReferral(r, {
                                    status: e.target.value as Referral['status'],
                                  }),
                                )
                              }
                              className="px-2.5 py-1.5 tlb-input text-xs"
                            >
                              <option value="submitted">Submitted</option>
                              <option value="contacted">Contacted</option>
                              <option value="verified_sale">Verified Sale</option>
                              <option value="rejected">Rejected</option>
                            </select>
                            <input
                              type="number"
                              defaultValue={r.orderValueBdt}
                              placeholder="Verified BDT"
                              onBlur={(e) =>
                                void runAction('Saving value...', () =>
                                  adminUpdateReferral(r, {
                                    orderValueBdt: Number(e.target.value) || 0,
                                  }),
                                )
                              }
                              className="w-28 px-2.5 py-1.5 tlb-input font-mono tabular-nums text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="tlb-card-lux p-6 space-y-3.5">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#D9DFCE]">
                        <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                          <Coins className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h3 className="font-serif font-medium text-xl text-[#001F19]">
                          Commission Payouts ({commissions.length})
                        </h3>
                      </div>
                      {commissions.map((c) => {
                        const amb = ambassadors.find((a) => a.uid === c.ambassadorId);
                        return (
                          <div
                            key={c.id}
                            className="tlb-card-ivory p-4 text-xs space-y-1.5"
                          >
                            <div className="flex justify-between font-semibold">
                              <span className="font-mono text-[#001F19]">{c.orderReference}</span>
                              <span className="font-mono text-[#063D30]">
                                ৳{c.commissionAmountBdt.toLocaleString()} ({c.ratePercent}%)
                              </span>
                            </div>
                            <div className="text-[#43544B]">
                              Ambassador: {amb?.fullName || c.ambassadorId} · Status: {c.status}
                            </div>
                            {c.status === 'approved' && amb && (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAction('Marking payout complete...', () =>
                                    adminMarkCommissionPaid(
                                      c,
                                      amb,
                                      `PAY-${Date.now().toString(36).toUpperCase()}`,
                                    ),
                                  )
                                }
                                className="mt-1 inline-flex items-center gap-1.5 px-4 py-1.5 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.12em] cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Mark Commission Paid</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Publish Announcement */}
                  <div className="tlb-card-dark tlb-bg-grid-dark p-6 sm:p-7 space-y-4 text-[#FFFFFF]">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#FFFFFF]/12">
                      <span className="tlb-icon-box-lime !w-9 !h-9 !rounded-[10px]">
                        <Bell className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <h3 className="font-serif font-medium text-2xl text-[#FFFFFF]">
                        Broadcast Ambassador Announcement ({announcements.length})
                      </h3>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void runAction('Publishing announcement...', async () => {
                          await adminPublishAnnouncement({
                            title: newAnnTitle,
                            body: newAnnBody,
                            priority: 'normal',
                          });
                          setNewAnnTitle('');
                          setNewAnnBody('');
                        });
                      }}
                      className="space-y-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Announcement Title"
                        value={newAnnTitle}
                        onChange={(e) => setNewAnnTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs tlb-input-dark"
                      />
                      <textarea
                        required
                        rows={2}
                        placeholder="Message for approved school ambassadors..."
                        value={newAnnBody}
                        onChange={(e) => setNewAnnBody(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs tlb-input-dark"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
                      >
                        <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Broadcast Announcement</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 6. SCHOOLS DATABASE */}
              {tab === 'schools' && (
                <div className="tlb-card-lux p-6 sm:p-7 space-y-6">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#D9DFCE]">
                    <span className="tlb-icon-box-sm">
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                      School Database ({schools.length})
                    </h2>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void runAction('Adding school...', async () => {
                        await adminSaveSchool(
                          {
                            id: generateDocId('sch'),
                            name: newSchoolName,
                            city: newSchoolCity,
                            district: newSchoolDist,
                            institutionType: newSchoolType,
                            partnerStatus: 'active',
                            assignedAmbassadorId: '',
                            totalOrders: 0,
                            totalRevenueBdt: 0,
                          },
                          true,
                        );
                        setNewSchoolName('');
                      });
                    }}
                    className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 p-4 tlb-card-ivory"
                  >
                    <input
                      type="text"
                      required
                      placeholder="School / Institution Name"
                      value={newSchoolName}
                      onChange={(e) => setNewSchoolName(e.target.value)}
                      className="sm:col-span-2 px-3.5 py-2.5 text-xs tlb-input"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={newSchoolCity}
                      onChange={(e) => setNewSchoolCity(e.target.value)}
                      className="px-3.5 py-2.5 text-xs tlb-input"
                    />
                    <select
                      value={newSchoolType}
                      onChange={(e) => setNewSchoolType(e.target.value as School['institutionType'])}
                      className="px-3.5 py-2.5 text-xs tlb-input"
                    >
                      <option value="School">School</option>
                      <option value="College">College</option>
                      <option value="University">University</option>
                      <option value="Club">Club</option>
                    </select>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add School</span>
                    </button>
                  </form>

                  <div className="overflow-x-auto rounded-[14px] border border-[#D9DFCE]">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#001F19] text-[#C8F34A]">
                        <tr>
                          <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Institution</th>
                          <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Location</th>
                          <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Type</th>
                          <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Status</th>
                          <th className="py-3 px-4 text-right font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">Assigned Rep</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D9DFCE] bg-[#FFFFFF]">
                        {schools.map((sch) => (
                          <tr key={sch.id} className="hover:bg-[#FAF9EC] transition-colors">
                            <td className="py-3 px-4 font-semibold text-[#001F19]">{sch.name}</td>
                            <td className="py-3 px-4 text-[#43544B]">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                                {sch.city}, {sch.district}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-[#001F19]">{sch.institutionType}</td>
                            <td className="py-3 px-4">
                              <select
                                value={sch.partnerStatus}
                                onChange={(e) =>
                                  void runAction('Updating school...', () =>
                                    adminSaveSchool({
                                      ...sch,
                                      partnerStatus: e.target.value as School['partnerStatus'],
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 tlb-input text-xs"
                              >
                                <option value="prospect">Prospect</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <select
                                value={sch.assignedAmbassadorId || ''}
                                onChange={(e) =>
                                  void runAction('Assigning ambassador...', () =>
                                    adminSaveSchool({ ...sch, assignedAmbassadorId: e.target.value }),
                                  )
                                }
                                className="px-2.5 py-1.5 tlb-input text-xs"
                              >
                                <option value="">Unassigned</option>
                                {ambassadors
                                  .filter((a) => a.status === 'approved')
                                  .map((a) => (
                                    <option key={a.uid} value={a.uid}>
                                      {a.fullName}
                                    </option>
                                  ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 7. COUPONS, CAMPAIGNS, REVIEWS & EXPENSES */}
              {tab === 'marketing' && (
                <div className="space-y-6">
                  {/* Coupons */}
                  <div className="tlb-card-lux p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#D9DFCE]">
                      <span className="tlb-icon-box-sm">
                        <BadgePercent className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                        Discount &amp; Coupon Management ({coupons.length})
                      </h2>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void runAction('Saving coupon...', async () => {
                          await adminSaveCoupon({
                            code: newCouponCode,
                            discountType: newCouponType,
                            value: newCouponVal,
                            minOrderBdt: newCouponMin,
                            active: true,
                            description: newCouponDesc || 'Seasonal Batch Discount',
                          });
                          setNewCouponCode('');
                          setNewCouponDesc('');
                        });
                      }}
                      className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 p-4 tlb-card-ivory"
                    >
                      <input
                        type="text"
                        required
                        placeholder="CODE (e.g. BATCH26)"
                        value={newCouponCode}
                        onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                        className="px-3.5 py-2 text-xs tlb-input font-mono uppercase"
                      />
                      <select
                        value={newCouponType}
                        onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'fixed')}
                        className="px-3.5 py-2 text-xs tlb-input"
                      >
                        <option value="percent">% Off</option>
                        <option value="fixed">Fixed BDT</option>
                      </select>
                      <input
                        type="number"
                        value={newCouponVal}
                        onChange={(e) => setNewCouponVal(Number(e.target.value))}
                        placeholder="Value"
                        className="px-3.5 py-2 text-xs tlb-input font-mono tabular-nums"
                      />
                      <input
                        type="number"
                        value={newCouponMin}
                        onChange={(e) => setNewCouponMin(Number(e.target.value))}
                        placeholder="Min Order BDT"
                        className="px-3.5 py-2 text-xs tlb-input font-mono tabular-nums"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
                      >
                        <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Save Coupon</span>
                      </button>
                    </form>

                    <div className="flex flex-wrap gap-2.5">
                      {coupons.map((cp) => (
                        <div
                          key={cp.code}
                          className="tlb-card-ivory px-4 py-2.5 text-xs flex items-center gap-3"
                        >
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-[#001F19]">
                            <BadgePercent className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                            {cp.code}
                          </span>
                          <span className="text-[#43544B] font-mono">
                            {cp.discountType === 'percent' ? `${cp.value}%` : `৳${cp.value}`} (Min
                            ৳{cp.minOrderBdt})
                          </span>
                          <div className="inline-flex items-center gap-2">
                            <SquashToggle
                              size="sm"
                              checked={cp.active}
                              label={`Toggle coupon ${cp.code}`}
                              onChange={(next) =>
                                void runAction('Toggling coupon...', () =>
                                  adminSaveCoupon({ ...cp, active: next }),
                                )
                              }
                            />
                            <span className="text-[#063D30] font-semibold">
                              {cp.active ? 'Active' : 'Paused'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Campaigns */}
                  <div className="tlb-card-dark tlb-bg-grid-dark p-6 sm:p-7 space-y-4 text-[#FFFFFF]">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#FFFFFF]/12">
                      <span className="tlb-icon-box-lime !w-9 !h-9 !rounded-[10px]">
                        <Flame className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <h2 className="font-serif font-medium text-2xl text-[#FFFFFF]">
                        Event &amp; Seasonal Campaigns ({campaigns.length})
                      </h2>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void runAction('Saving campaign...', async () => {
                          await adminSaveCampaign({
                            id: generateDocId('cmp'),
                            title: newCampTitle,
                            season: newCampSeason,
                            description: newCampDesc,
                            discountNote: newCampNote,
                            active: true,
                          });
                          setNewCampTitle('');
                          setNewCampDesc('');
                          setNewCampNote('');
                        });
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Campaign Title (e.g. HSC Farewell Drop)"
                        value={newCampTitle}
                        onChange={(e) => setNewCampTitle(e.target.value)}
                        className="px-3.5 py-2.5 text-xs tlb-input-dark"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Season Label"
                        value={newCampSeason}
                        onChange={(e) => setNewCampSeason(e.target.value)}
                        className="px-3.5 py-2.5 text-xs tlb-input-dark"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Campaign Description"
                        value={newCampDesc}
                        onChange={(e) => setNewCampDesc(e.target.value)}
                        className="px-3.5 py-2.5 text-xs tlb-input-dark"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Offer Tag (e.g. Free Mockups)"
                          value={newCampNote}
                          onChange={(e) => setNewCampNote(e.target.value)}
                          className="flex-1 px-3.5 py-2.5 text-xs tlb-input-dark"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Publish</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Customer Feedback & Operational Expenses */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="tlb-card-lux p-6 space-y-3.5">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#D9DFCE]">
                        <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                          <Star className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h3 className="font-serif font-medium text-xl text-[#001F19]">
                          Feedback Moderation ({reviews.length})
                        </h3>
                      </div>
                      {reviews.length === 0 ? (
                        <p className="text-xs text-[#43544B]">No submitted reviews yet.</p>
                      ) : (
                        reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="tlb-card-ivory p-4 text-xs space-y-1.5"
                          >
                            <div className="flex justify-between font-semibold text-[#001F19]">
                              <span>
                                {rev.authorName} · {rev.roleSchool}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[#063D30]">
                                {Array.from({ length: rev.rating }).map((_, idx) => (
                                  <Star key={idx} className="w-3 h-3 fill-[#063D30]" aria-hidden="true" />
                                ))}
                              </span>
                            </div>
                            <p className="text-[#43544B]">{rev.quote}</p>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction('Updating review...', () =>
                                  adminUpdateReviewPublish(rev, !rev.published),
                                )
                              }
                              className="text-[#063D30] font-semibold cursor-pointer hover:underline"
                            >
                              {rev.published
                                ? 'Published (Click to Hide)'
                                : 'Pending (Click to Publish)'}
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="tlb-card-lux p-6 space-y-3.5">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#D9DFCE]">
                        <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                          <Receipt className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h3 className="font-serif font-medium text-xl text-[#001F19]">
                          Expenses Ledger ({expenses.length})
                        </h3>
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void runAction('Logging expense...', async () => {
                            await adminSaveExpense({
                              title: newExpTitle,
                              category: newExpCat,
                              amountBdt: newExpAmt,
                            });
                            setNewExpTitle('');
                            setNewExpAmt(0);
                          });
                        }}
                        className="flex flex-wrap gap-2"
                      >
                        <input
                          type="text"
                          required
                          placeholder="Expense Title"
                          value={newExpTitle}
                          onChange={(e) => setNewExpTitle(e.target.value)}
                          className="flex-1 px-3 py-2 text-xs tlb-input"
                        />
                        <select
                          value={newExpCat}
                          onChange={(e) => setNewExpCat(e.target.value as Expense['category'])}
                          className="px-3 py-2 text-xs tlb-input"
                        >
                          <option value="Manufacturing">Manufacturing</option>
                          <option value="Packaging">Packaging</option>
                          <option value="Delivery">Delivery</option>
                          <option value="Marketing">Marketing</option>
                          <option value="Operations">Operations</option>
                        </select>
                        <input
                          type="number"
                          required
                          placeholder="BDT"
                          value={newExpAmt}
                          onChange={(e) => setNewExpAmt(Number(e.target.value))}
                          className="w-24 px-3 py-2 text-xs tlb-input font-mono tabular-nums"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 px-4 py-2 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.12em] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Log</span>
                        </button>
                      </form>
                      <div className="space-y-1.5">
                        {expenses.map((ex) => (
                          <div
                            key={ex.id}
                            className="flex justify-between text-xs py-2 border-b border-[#D9DFCE] last:border-b-0 text-[#001F19]"
                          >
                            <span>
                              {ex.title} <span className="text-[#43544B]">({ex.category})</span>
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-[#063D30]">
                              ৳{ex.amountBdt.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 8. WEBSITE CMS, COMMISSION RATES & COMMERCIAL ACTIVATION */}
              {tab === 'settings' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runAction('Saving CMS settings...', () => adminSaveSiteSettings(cmsDraft));
                  }}
                  className="tlb-card-lux p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-start gap-3 pb-4 border-b border-[#D9DFCE]">
                    <span className="tlb-icon-box-sm shrink-0 mt-0.5">
                      <Settings className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-serif font-medium text-2xl text-[#001F19]">
                        Website CMS, Commission Rules &amp; Activation Flags
                      </h2>
                      <p className="text-xs text-[#43544B] mt-1">
                        Manage storefront headlines, WhatsApp desk, commission rates, and pre-launch
                        activation without editing code.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001F19] mb-1.5">
                        <Bell className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                        Announcement Bar Text
                      </label>
                      <input
                        type="text"
                        value={cmsDraft.announcementText}
                        onChange={(e) =>
                          setCmsDraft((p) => ({ ...p, announcementText: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm tlb-input"
                      />
                    </div>
                    <div>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001F19] mb-1.5">
                        <Type className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                        Hero Headline
                      </label>
                      <input
                        type="text"
                        value={cmsDraft.heroHeadline}
                        onChange={(e) =>
                          setCmsDraft((p) => ({ ...p, heroHeadline: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm tlb-input"
                      />
                    </div>
                    <div>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001F19] mb-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                        Hero Subheadline
                      </label>
                      <textarea
                        rows={2}
                        value={cmsDraft.heroSubheadline}
                        onChange={(e) =>
                          setCmsDraft((p) => ({ ...p, heroSubheadline: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm tlb-input"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001F19] mb-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                          WhatsApp Business Number
                        </label>
                        <input
                          type="text"
                          value={cmsDraft.whatsappNumber}
                          onChange={(e) =>
                            setCmsDraft((p) => ({ ...p, whatsappNumber: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 text-sm tlb-input font-mono"
                        />
                      </div>
                      <div>
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001F19] mb-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                          Contact Email
                        </label>
                        <input
                          type="email"
                          value={cmsDraft.contactEmail}
                          onChange={(e) =>
                            setCmsDraft((p) => ({ ...p, contactEmail: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 text-sm tlb-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 tlb-card-ivory">
                      <div>
                        <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#43544B] mb-1">
                          <Percent className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                          Starter Rate %
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          value={cmsDraft.starterCommissionRate}
                          onChange={(e) =>
                            setCmsDraft((p) => ({
                              ...p,
                              starterCommissionRate: Number(e.target.value),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm tlb-input font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#43544B] mb-1">
                          <Percent className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                          Active Rate %
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          value={cmsDraft.activeCommissionRate}
                          onChange={(e) =>
                            setCmsDraft((p) => ({
                              ...p,
                              activeCommissionRate: Number(e.target.value),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm tlb-input font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#43544B] mb-1">
                          <Percent className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                          Top Rate %
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          value={cmsDraft.topPerformerCommissionRate}
                          onChange={(e) =>
                            setCmsDraft((p) => ({
                              ...p,
                              topPerformerCommissionRate: Number(e.target.value),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm tlb-input font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#43544B] mb-1">
                          <Wallet className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                          Name/Roll ৳
                        </label>
                        <input
                          type="number"
                          value={cmsDraft.personalizationFeeBdt}
                          onChange={(e) =>
                            setCmsDraft((p) => ({
                              ...p,
                              personalizationFeeBdt: Number(e.target.value),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm tlb-input font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#43544B] mb-1">
                          <Wallet className="w-3 h-3 text-[#063D30]" aria-hidden="true" />
                          Custom Design ৳
                        </label>
                        <input
                          type="number"
                          value={cmsDraft.customDesignFeeBdt}
                          onChange={(e) =>
                            setCmsDraft((p) => ({
                              ...p,
                              customDesignFeeBdt: Number(e.target.value),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm tlb-input font-mono tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="space-y-3.5 pt-4 border-t border-[#D9DFCE] text-sm text-[#001F19]">
                      <div className="flex items-center gap-3">
                        <SquashToggle
                          id="cms-announcement-toggle"
                          checked={cmsDraft.announcementEnabled}
                          onChange={(next) =>
                            setCmsDraft((p) => ({ ...p, announcementEnabled: next }))
                          }
                          label="Show top announcement banner"
                        />
                        <label
                          htmlFor="cms-announcement-toggle"
                          className="cursor-pointer select-none"
                        >
                          Show top announcement banner
                        </label>
                      </div>
                      <div className="flex items-center gap-3">
                        <SquashToggle
                          id="cms-prelaunch-toggle"
                          checked={cmsDraft.preLaunchMode}
                          onChange={(next) => setCmsDraft((p) => ({ ...p, preLaunchMode: next }))}
                          label="Pre-Launch Founding Cohort Mode"
                        />
                        <label
                          htmlFor="cms-prelaunch-toggle"
                          className="cursor-pointer select-none"
                        >
                          Pre-Launch Founding Cohort Mode
                        </label>
                      </div>
                      <div className="flex items-center gap-3">
                        <SquashToggle
                          id="cms-checkout-toggle"
                          checked={cmsDraft.enableDirectCheckout}
                          onChange={(next) =>
                            setCmsDraft((p) => ({ ...p, enableDirectCheckout: next }))
                          }
                          label="Enable Direct Merchandise Bag Reservation Checkout"
                        />
                        <label
                          htmlFor="cms-checkout-toggle"
                          className="cursor-pointer select-none"
                        >
                          Enable Direct Merchandise Bag Reservation Checkout
                        </label>
                      </div>
                      <div className="flex items-center gap-3">
                        <SquashToggle
                          id="cms-ambassador-toggle"
                          checked={cmsDraft.enableAmbassadorApplications}
                          onChange={(next) =>
                            setCmsDraft((p) => ({
                              ...p,
                              enableAmbassadorApplications: next,
                            }))
                          }
                          label="Accept New School Ambassador Applications"
                        />
                        <label
                          htmlFor="cms-ambassador-toggle"
                          className="cursor-pointer select-none"
                        >
                          Accept New School Ambassador Applications
                        </label>
                      </div>
                    </div>
                  </div>

                  <ProgressSubmitButton
                    type="submit"
                    loading={busyMsg === 'Saving CMS settings...'}
                    loadingLabel="SAVING SETTINGS..."
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>Save CMS &amp; Commercial Settings</span>
                  </ProgressSubmitButton>
                </form>
              )}
            </motion.div>
          )}
        </div>
      </div>
      </div>

      <AnimatePresence>
        {editingProduct && (
          <ProductEditModal
            key={editingProduct.id}
            product={editingProduct}
            cost={editingProductCost}
            onClose={() => setEditingProduct(null)}
            onSave={async (updatedProduct, updatedCost) => {
              await adminSaveProduct(updatedProduct, updatedCost, false);
              await loadAll();
              await onRefreshStorefront();
              showToast(`Updated ${updatedProduct.name}`, 'success');
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {printTarget && (
          <InvoicePrintModal
            key={`${printTarget.type}-${printTarget.data.id}`}
            target={printTarget}
            settings={settings}
            onClose={() => setPrintTarget(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
