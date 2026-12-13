import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Building2,
  Download,
  FileSpreadsheet,
  Megaphone,
  Package,
  RefreshCw,
  Settings,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import { AdminAnalyticsPanel } from '../components/admin/AdminAnalyticsPanel';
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
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [busyMsg, setBusyMsg] = useState('');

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
    return <div className="p-12 text-center text-sm text-zinc-500">Verifying credentials...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-zinc-900">Admin Console Sign-In</h1>
        <p className="text-sm text-zinc-600">
          Please sign in with an authorized administrator Google account.
        </p>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="px-5 py-2.5 bg-[#0E4D37] text-white text-sm font-semibold rounded-lg cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold text-zinc-900">Restricted Access</h1>
        <p className="text-sm text-zinc-600">
          Signed in as <span className="font-mono">{user.email}</span>. Administrator permissions
          are required to manage orders, commissions, and catalog settings.
        </p>
      </div>
    );
  }

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setBusyMsg(label);
    try {
      await fn();
      await loadAll();
      await onRefreshStorefront();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusyMsg('');
    }
  };

  const navTabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
    { id: 'catalog', label: 'Catalog & Costing', icon: Package },
    { id: 'orders', label: 'Orders & Lifecycle', icon: ShoppingCart },
    { id: 'quotations', label: 'Quotes, Leads & CRM', icon: FileSpreadsheet },
    { id: 'ambassadors', label: 'Ambassadors & Payouts', icon: Users },
    { id: 'schools', label: 'School Database', icon: Building2 },
    { id: 'marketing', label: 'Promos, Reviews & Ops', icon: Megaphone },
    { id: 'settings', label: 'Website CMS & Rules', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200 mb-6">
        <div>
          <p className="text-xs font-medium text-zinc-500">Operations / Control Center</p>
          <h1 className="font-display uppercase text-2xl sm:text-3xl text-[#111111]">
            THE LAST BENCH Admin Console
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {products.length === 0 && (
            <button
              type="button"
              onClick={() =>
                void runAction('Initializing Founding Catalog...', initializeFoundingCatalog)
              }
              className="px-3.5 py-2 text-xs font-semibold bg-[#0E4D37] text-white rounded-lg hover:bg-[#0B3D2C] cursor-pointer"
            >
              Initialize Founding Catalog in Firestore
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-zinc-300 bg-white rounded-lg hover:border-zinc-900 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Refresh
          </button>
          {busyMsg && <span className="text-xs font-medium text-[#0E4D37]">{busyMsg}</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white border border-zinc-200 rounded-xl p-2 space-y-1">
          {navTabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-lg text-left transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {loading ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center text-sm text-zinc-500">
              Loading live Firestore operational data...
            </div>
          ) : (
            <>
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
                  <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-zinc-900">Add New Product SKU</h2>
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
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Product Name *"
                        value={newProdName}
                        onChange={(e) => setNewProdName(e.target.value)}
                        className="sm:col-span-2 px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <select
                        value={newProdCat}
                        onChange={(e) => setNewProdCat(e.target.value)}
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg bg-white"
                      >
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <div>
                        <label className="block text-[11px] text-zinc-500 mb-0.5">Price (BDT)</label>
                        <input
                          type="number"
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(Number(e.target.value))}
                          className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-zinc-500 mb-0.5">Mfg Cost (BDT)</label>
                        <input
                          type="number"
                          value={newProdMfgCost}
                          onChange={(e) => setNewProdMfgCost(Number(e.target.value))}
                          className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] text-zinc-500 mb-0.5">MOQ</label>
                          <input
                            type="number"
                            value={newProdMoq}
                            onChange={(e) => setNewProdMoq(Number(e.target.value))}
                            className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-zinc-500 mb-0.5">Stock</label>
                          <input
                            type="number"
                            value={newProdStock}
                            onChange={(e) => setNewProdStock(Number(e.target.value))}
                            className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg font-mono"
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Short description..."
                        value={newProdDesc}
                        onChange={(e) => setNewProdDesc(e.target.value)}
                        className="sm:col-span-2 px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#0E4D37] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Publish Product
                      </button>
                    </form>
                  </div>

                  {/* Product Table */}
                  <div className="bg-white border border-zinc-200 rounded-xl p-6">
                    <h2 className="text-base font-bold text-zinc-900 mb-4">
                      Product Pricing &amp; Inventory ({products.length})
                    </h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="border-b border-zinc-200 text-zinc-500">
                          <tr>
                            <th className="py-2 pr-3 font-medium">Product</th>
                            <th className="py-2 pr-3 font-medium">Category</th>
                            <th className="py-2 pr-3 font-medium">Price (BDT)</th>
                            <th className="py-2 pr-3 font-medium">Stock</th>
                            <th className="py-2 pr-3 font-medium">Published</th>
                            <th className="py-2 text-right font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                          {products.map((p) => (
                            <tr key={p.id}>
                              <td className="py-2.5 pr-3 font-semibold text-zinc-900">{p.name}</td>
                              <td className="py-2.5 pr-3 text-zinc-600">{p.category}</td>
                              <td className="py-2.5 pr-3">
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
                                  className="w-24 px-2 py-1 border border-zinc-300 rounded font-mono tabular-nums"
                                />
                              </td>
                              <td className="py-2.5 pr-3">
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
                                  className="w-20 px-2 py-1 border border-zinc-300 rounded font-mono tabular-nums"
                                />
                              </td>
                              <td className="py-2.5 pr-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runAction('Updating status...', () =>
                                      adminSaveProduct({ ...p, published: !p.published }),
                                    )
                                  }
                                  className={`px-2 py-1 rounded text-[11px] font-medium ${
                                    p.published
                                      ? 'bg-[#0E4D37]/10 text-[#0E4D37]'
                                      : 'bg-zinc-100 text-zinc-500'
                                  }`}
                                >
                                  {p.published ? 'Published' : 'Draft'}
                                </button>
                              </td>
                              <td className="py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runAction('Deleting...', () => adminDeleteProduct(p.id))
                                  }
                                  className="p-1 text-zinc-400 hover:text-red-600"
                                  aria-label="Delete product"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Categories Management */}
                  <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-zinc-900">
                      Product Categories ({categories.length})
                    </h2>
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
                      className="flex flex-col sm:flex-row gap-2"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Category Name"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="Category Description"
                        value={newCatDesc}
                        onChange={(e) => setNewCatDesc(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-zinc-900 text-white text-xs font-medium rounded-lg"
                      >
                        Add Category
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 3. ORDERS, PRODUCTION LIFECYCLE, PAYMENTS & DELIVERY */}
              {tab === 'orders' && (
                <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-zinc-900">
                      Order Lifecycle Management ({orders.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        exportRowsToCsv(
                          'crestline-orders.csv',
                          orders.map((o) => ({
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-300 rounded-lg"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export Orders CSV
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-8 text-center">
                      No orders recorded yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((ord) => {
                        const matchedAmb = ambassadors.find(
                          (a) =>
                            a.uid === ord.assignedAmbassadorId ||
                            (ord.referralCode && a.referralCode === ord.referralCode),
                        );
                        const existingComm = commissions.find((c) => c.orderId === ord.id);
                        return (
                          <div
                            key={ord.id}
                            className="border border-zinc-200 rounded-lg p-4 space-y-3 bg-[#FAF9F6]"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <span className="font-mono text-xs font-bold text-zinc-900">
                                  {ord.referenceCode}
                                </span>
                                <span className="mx-2 text-zinc-400">·</span>
                                <span className="text-xs font-semibold text-zinc-800">
                                  {ord.schoolName}
                                </span>
                                <span className="mx-2 text-zinc-400">·</span>
                                <span className="text-xs text-zinc-500">
                                  {ord.customerName} ({ord.customerPhone})
                                </span>
                              </div>
                              <div className="font-mono text-sm font-bold text-zinc-900 tabular-nums">
                                ৳{ord.totalBdt.toLocaleString()} ({ord.quantity} pcs)
                              </div>
                            </div>

                            <div className="text-xs text-zinc-600">
                              {ord.productSummary} | Sizes: {ord.sizeBreakdown} | Custom:{' '}
                              {ord.customizationDetails}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-zinc-200">
                              <select
                                value={ord.stage}
                                onChange={(e) =>
                                  void runAction('Updating stage...', () =>
                                    adminUpdateOrder(ord, {
                                      stage: e.target.value as OrderStage,
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs border border-zinc-300 rounded bg-white"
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
                                className="px-2.5 py-1.5 text-xs border border-zinc-300 rounded bg-white"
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
                                className="px-2.5 py-1.5 text-xs border border-zinc-300 rounded bg-white"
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
                                className="px-2.5 py-1.5 text-xs border border-zinc-300 rounded bg-white"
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
                              <div className="flex items-center justify-between text-xs pt-1">
                                <span className="text-zinc-600">
                                  Ambassador: <strong>{matchedAmb.fullName}</strong> (
                                  {matchedAmb.commissionRate}% on eligible ৳
                                  {ord.eligibleNetBdt.toLocaleString()})
                                </span>
                                {existingComm ? (
                                  <span className="text-[#0E4D37] font-semibold">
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
                                    className="px-3 py-1 bg-[#0E4D37] text-white rounded font-medium disabled:opacity-40 cursor-pointer"
                                  >
                                    Verify &amp; Issue Commission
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
                  <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-zinc-900">
                      Bulk Order Quotations ({quotations.length})
                    </h2>
                    {quotations.length === 0 ? (
                      <p className="text-xs text-zinc-500">No bulk quotations submitted yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {quotations.map((q) => (
                          <div
                            key={q.id}
                            className="border border-zinc-200 rounded-lg p-4 bg-[#FAF9F6] space-y-2 text-xs"
                          >
                            <div className="flex flex-wrap justify-between gap-2">
                              <div>
                                <span className="font-mono font-bold text-zinc-900">
                                  {q.referenceCode}
                                </span>{' '}
                                · <strong>{q.schoolName}</strong> ({q.schoolLocation})
                              </div>
                              <span className="text-zinc-500">{toDateLabel(q.createdAt)}</span>
                            </div>
                            <div className="text-zinc-600">
                              {q.contactName} · {q.contactPhone} · {q.contactEmail}
                            </div>
                            <div className="text-zinc-700">
                              {q.productCategory} ({q.estimatedQuantity} units) · Sizes:{' '}
                              {q.sizeDistribution} · Delivery: {q.expectedDeliveryDate}
                            </div>
                            <div className="text-zinc-600">{q.customizationSummary}</div>
                            <div className="flex flex-wrap items-center gap-3 pt-2">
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
                                className="w-32 px-2.5 py-1.5 border border-zinc-300 rounded bg-white font-mono"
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
                                className="px-2.5 py-1.5 border border-zinc-300 rounded bg-white"
                              >
                                <option value="new">New</option>
                                <option value="quoted">Quoted</option>
                                <option value="approved">Approved</option>
                                <option value="converted">Converted to Order</option>
                                <option value="archived">Archived</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* School Partnership Inquiries & Contact Messages */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3">
                      <h3 className="text-sm font-bold text-zinc-900">
                        School Partnership Inquiries ({schoolInquiries.length})
                      </h3>
                      {schoolInquiries.length === 0 ? (
                        <p className="text-xs text-zinc-500">No inquiries yet.</p>
                      ) : (
                        schoolInquiries.map((si) => (
                          <div key={si.id} className="border border-zinc-200 rounded-lg p-3 text-xs space-y-1">
                            <div className="font-semibold text-zinc-900">
                              {si.schoolName} ({si.location})
                            </div>
                            <div className="text-zinc-600">
                              {si.contactName} · {si.roleTitle} · {si.contactPhone}
                            </div>
                            <p className="text-zinc-500">{si.message}</p>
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
                              className="mt-1 px-2 py-1 border border-zinc-300 rounded bg-white"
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

                    <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3">
                      <h3 className="text-sm font-bold text-zinc-900">
                        Contact &amp; Lead Messages ({messages.length})
                      </h3>
                      {messages.length === 0 ? (
                        <p className="text-xs text-zinc-500">No messages yet.</p>
                      ) : (
                        messages.map((m) => (
                          <div key={m.id} className="border border-zinc-200 rounded-lg p-3 text-xs space-y-1">
                            <div className="font-semibold text-zinc-900">{m.subject}</div>
                            <div className="text-zinc-600">
                              {m.name} · {m.phone} · {m.email}
                            </div>
                            <p className="text-zinc-500">{m.message}</p>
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
                              className="mt-1 px-2 py-1 border border-zinc-300 rounded bg-white"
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
                  <div className="bg-white border border-zinc-200 rounded-xl p-6">
                    <h3 className="text-sm font-bold text-zinc-900 mb-3">
                      Registered Users &amp; Accounts ({users.length})
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="border-b border-zinc-200 text-zinc-500">
                          <tr>
                            <th className="py-2 pr-3 font-medium">Name</th>
                            <th className="py-2 pr-3 font-medium">Email</th>
                            <th className="py-2 pr-3 font-medium">Role</th>
                            <th className="py-2 text-right font-medium">Joined</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                          {users.map((u) => (
                            <tr key={u.uid}>
                              <td className="py-2 pr-3 font-medium">{u.displayName}</td>
                              <td className="py-2 pr-3 text-zinc-600">{u.email}</td>
                              <td className="py-2 pr-3 capitalize">{u.role}</td>
                              <td className="py-2 text-right text-zinc-500">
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
                  <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-zinc-900">
                      Ambassador Applications &amp; Tier Management ({ambassadors.length})
                    </h2>
                    {ambassadors.length === 0 ? (
                      <p className="text-xs text-zinc-500">No ambassador applications yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {ambassadors.map((amb) => (
                          <div
                            key={amb.uid}
                            className="border border-zinc-200 rounded-lg p-4 bg-[#FAF9F6] space-y-2 text-xs"
                          >
                            <div className="flex flex-wrap justify-between gap-2">
                              <div>
                                <span className="font-mono font-bold">{amb.ambassadorCode}</span> ·{' '}
                                <strong>{amb.fullName}</strong> ({amb.schoolName} · {amb.classBatch})
                              </div>
                              <div className="font-mono">Ref: {amb.referralCode}</div>
                            </div>
                            <div className="text-zinc-600">
                              {amb.email} · {amb.phone} · Verified Sales: ৳
                              {amb.verifiedSalesBdt.toLocaleString()} · Balance: ৳
                              {amb.commissionBalanceBdt.toLocaleString()}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                              <select
                                value={amb.status}
                                onChange={(e) =>
                                  void runAction('Updating ambassador status...', () =>
                                    adminUpdateAmbassador(amb, {
                                      status: e.target.value as Ambassador['status'],
                                    }),
                                  )
                                }
                                className="px-2.5 py-1.5 border border-zinc-300 rounded bg-white"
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
                                className="px-2.5 py-1.5 border border-zinc-300 rounded bg-white"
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
                                className="px-2.5 py-1.5 border border-zinc-300 rounded bg-white font-mono"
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
                    <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3">
                      <h3 className="text-sm font-bold text-zinc-900">
                        Submitted Referrals ({referrals.length})
                      </h3>
                      {referrals.map((r) => (
                        <div key={r.id} className="border border-zinc-200 rounded-lg p-3 text-xs space-y-1">
                          <div className="font-semibold">
                            {r.schoolName} · {r.productCategory} ({r.estimatedQuantity} pcs)
                          </div>
                          <div className="text-zinc-600">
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
                              className="px-2 py-1 border border-zinc-300 rounded bg-white"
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
                              className="w-28 px-2 py-1 border border-zinc-300 rounded font-mono"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3">
                      <h3 className="text-sm font-bold text-zinc-900">
                        Commission Payouts ({commissions.length})
                      </h3>
                      {commissions.map((c) => {
                        const amb = ambassadors.find((a) => a.uid === c.ambassadorId);
                        return (
                          <div key={c.id} className="border border-zinc-200 rounded-lg p-3 text-xs space-y-1">
                            <div className="flex justify-between font-semibold">
                              <span className="font-mono">{c.orderReference}</span>
                              <span className="font-mono text-[#0E4D37]">
                                ৳{c.commissionAmountBdt.toLocaleString()} ({c.ratePercent}%)
                              </span>
                            </div>
                            <div className="text-zinc-600">
                              Ambassador: {amb?.fullName || c.ambassadorId} · Status: {c.status}
                            </div>
                            {c.status === 'approved' && amb && (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAction('Marking payout complete...', () =>
                                    adminMarkCommissionPaid(c, amb, `PAY-${Date.now().toString(36).toUpperCase()}`),
                                  )
                                }
                                className="mt-1 px-3 py-1 bg-zinc-900 text-white rounded text-[11px] font-medium cursor-pointer"
                              >
                                Mark Commission Paid
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Publish Announcement */}
                  <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-sm font-bold text-zinc-900">
                      Publish Ambassador Announcement ({announcements.length})
                    </h3>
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
                      className="space-y-2.5"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Announcement Title"
                        value={newAnnTitle}
                        onChange={(e) => setNewAnnTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <textarea
                        required
                        rows={2}
                        placeholder="Message for approved school ambassadors..."
                        value={newAnnBody}
                        onChange={(e) => setNewAnnBody(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#0E4D37] text-white text-xs font-medium rounded-lg"
                      >
                        Broadcast Announcement
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 6. SCHOOLS DATABASE */}
              {tab === 'schools' && (
                <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-6">
                  <h2 className="text-base font-bold text-zinc-900">
                    School Database ({schools.length})
                  </h2>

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
                    className="grid grid-cols-1 sm:grid-cols-5 gap-2"
                  >
                    <input
                      type="text"
                      required
                      placeholder="School / Institution Name"
                      value={newSchoolName}
                      onChange={(e) => setNewSchoolName(e.target.value)}
                      className="sm:col-span-2 px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={newSchoolCity}
                      onChange={(e) => setNewSchoolCity(e.target.value)}
                      className="px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                    />
                    <select
                      value={newSchoolType}
                      onChange={(e) => setNewSchoolType(e.target.value as School['institutionType'])}
                      className="px-3 py-2 text-xs border border-zinc-300 rounded-lg bg-white"
                    >
                      <option value="School">School</option>
                      <option value="College">College</option>
                      <option value="University">University</option>
                      <option value="Club">Club</option>
                    </select>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#0E4D37] text-white text-xs font-semibold rounded-lg"
                    >
                      Add School
                    </button>
                  </form>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="border-b border-zinc-200 text-zinc-500">
                        <tr>
                          <th className="py-2 pr-3 font-medium">Institution</th>
                          <th className="py-2 pr-3 font-medium">Location</th>
                          <th className="py-2 pr-3 font-medium">Type</th>
                          <th className="py-2 pr-3 font-medium">Status</th>
                          <th className="py-2 text-right font-medium">Assigned Rep</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {schools.map((sch) => (
                          <tr key={sch.id}>
                            <td className="py-2.5 pr-3 font-semibold">{sch.name}</td>
                            <td className="py-2.5 pr-3 text-zinc-600">
                              {sch.city}, {sch.district}
                            </td>
                            <td className="py-2.5 pr-3">{sch.institutionType}</td>
                            <td className="py-2.5 pr-3">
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
                                className="px-2 py-1 border border-zinc-300 rounded bg-white"
                              >
                                <option value="prospect">Prospect</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                              </select>
                            </td>
                            <td className="py-2.5 text-right">
                              <select
                                value={sch.assignedAmbassadorId || ''}
                                onChange={(e) =>
                                  void runAction('Assigning ambassador...', () =>
                                    adminSaveSchool({ ...sch, assignedAmbassadorId: e.target.value }),
                                  )
                                }
                                className="px-2 py-1 border border-zinc-300 rounded bg-white"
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
                  <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-zinc-900">
                      Discount &amp; Coupon Management ({coupons.length})
                    </h2>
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
                      className="grid grid-cols-1 sm:grid-cols-5 gap-2"
                    >
                      <input
                        type="text"
                        required
                        placeholder="CODE (e.g. BATCH26)"
                        value={newCouponCode}
                        onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg font-mono uppercase"
                      />
                      <select
                        value={newCouponType}
                        onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'fixed')}
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg bg-white"
                      >
                        <option value="percent">% Off</option>
                        <option value="fixed">Fixed BDT</option>
                      </select>
                      <input
                        type="number"
                        value={newCouponVal}
                        onChange={(e) => setNewCouponVal(Number(e.target.value))}
                        placeholder="Value"
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg font-mono"
                      />
                      <input
                        type="number"
                        value={newCouponMin}
                        onChange={(e) => setNewCouponMin(Number(e.target.value))}
                        placeholder="Min Order BDT"
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg font-mono"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#0E4D37] text-white text-xs font-semibold rounded-lg"
                      >
                        Save Coupon
                      </button>
                    </form>

                    <div className="flex flex-wrap gap-2">
                      {coupons.map((cp) => (
                        <div
                          key={cp.code}
                          className="border border-zinc-200 rounded-lg px-3 py-2 text-xs flex items-center gap-3"
                        >
                          <span className="font-mono font-bold">{cp.code}</span>
                          <span>
                            {cp.discountType === 'percent' ? `${cp.value}%` : `৳${cp.value}`} (Min
                            ৳{cp.minOrderBdt})
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction('Toggling coupon...', () =>
                                adminSaveCoupon({ ...cp, active: !cp.active }),
                              )
                            }
                            className="text-[#0E4D37] font-semibold"
                          >
                            {cp.active ? 'Active' : 'Paused'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Campaigns */}
                  <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-zinc-900">
                      Event &amp; Seasonal Campaigns ({campaigns.length})
                    </h2>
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
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Campaign Title (e.g. HSC Farewell Drop)"
                        value={newCampTitle}
                        onChange={(e) => setNewCampTitle(e.target.value)}
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Season Label"
                        value={newCampSeason}
                        onChange={(e) => setNewCampSeason(e.target.value)}
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Campaign Description"
                        value={newCampDesc}
                        onChange={(e) => setNewCampDesc(e.target.value)}
                        className="px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Offer Tag (e.g. Free Mockups)"
                          value={newCampNote}
                          onChange={(e) => setNewCampNote(e.target.value)}
                          className="flex-1 px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-zinc-900 text-white text-xs font-medium rounded-lg"
                        >
                          Publish
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Customer Feedback & Operational Expenses */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3">
                      <h3 className="text-sm font-bold text-zinc-900">
                        Customer Feedback Moderation ({reviews.length})
                      </h3>
                      {reviews.length === 0 ? (
                        <p className="text-xs text-zinc-500">No submitted reviews yet.</p>
                      ) : (
                        reviews.map((rev) => (
                          <div key={rev.id} className="border border-zinc-200 rounded-lg p-3 text-xs space-y-1">
                            <div className="flex justify-between font-semibold">
                              <span>
                                {rev.authorName} · {rev.roleSchool}
                              </span>
                              <span>{'★'.repeat(rev.rating)}</span>
                            </div>
                            <p className="text-zinc-600">{rev.quote}</p>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction('Updating review...', () =>
                                  adminUpdateReviewPublish(rev, !rev.published),
                                )
                              }
                              className="text-[#0E4D37] font-semibold"
                            >
                              {rev.published ? 'Published (Click to Hide)' : 'Pending (Click to Publish)'}
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3">
                      <h3 className="text-sm font-bold text-zinc-900">
                        Operational Expenses Ledger ({expenses.length})
                      </h3>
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
                          className="flex-1 px-2.5 py-1.5 text-xs border border-zinc-300 rounded"
                        />
                        <select
                          value={newExpCat}
                          onChange={(e) => setNewExpCat(e.target.value as Expense['category'])}
                          className="px-2.5 py-1.5 text-xs border border-zinc-300 rounded bg-white"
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
                          className="w-24 px-2.5 py-1.5 text-xs border border-zinc-300 rounded font-mono"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-zinc-900 text-white text-xs rounded"
                        >
                          Log
                        </button>
                      </form>
                      <div className="space-y-1.5">
                        {expenses.map((ex) => (
                          <div key={ex.id} className="flex justify-between text-xs py-1 border-b border-zinc-100">
                            <span>
                              {ex.title} ({ex.category})
                            </span>
                            <span className="font-mono tabular-nums font-semibold">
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
                  className="bg-white border border-zinc-200 rounded-xl p-6 space-y-6"
                >
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">
                      Website CMS, Commission Rules &amp; Activation Flags
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Manage storefront headlines, WhatsApp desk, commission rates, and pre-launch
                      activation without editing code.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Announcement Bar Text
                      </label>
                      <input
                        type="text"
                        value={cmsDraft.announcementText}
                        onChange={(e) =>
                          setCmsDraft((p) => ({ ...p, announcementText: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-zinc-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Hero Headline
                      </label>
                      <input
                        type="text"
                        value={cmsDraft.heroHeadline}
                        onChange={(e) =>
                          setCmsDraft((p) => ({ ...p, heroHeadline: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-zinc-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Hero Subheadline
                      </label>
                      <textarea
                        rows={2}
                        value={cmsDraft.heroSubheadline}
                        onChange={(e) =>
                          setCmsDraft((p) => ({ ...p, heroSubheadline: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-zinc-300 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                          WhatsApp Business Number
                        </label>
                        <input
                          type="text"
                          value={cmsDraft.whatsappNumber}
                          onChange={(e) =>
                            setCmsDraft((p) => ({ ...p, whatsappNumber: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 text-sm border border-zinc-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                          Contact Email
                        </label>
                        <input
                          type="email"
                          value={cmsDraft.contactEmail}
                          onChange={(e) =>
                            setCmsDraft((p) => ({ ...p, contactEmail: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 text-sm border border-zinc-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-700 mb-1">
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
                          className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-700 mb-1">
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
                          className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-700 mb-1">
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
                          className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                          Name/Roll Fee ৳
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
                          className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-700 mb-1">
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
                          className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-zinc-200 text-sm">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cmsDraft.announcementEnabled}
                          onChange={(e) =>
                            setCmsDraft((p) => ({ ...p, announcementEnabled: e.target.checked }))
                          }
                        />
                        <span>Show top announcement banner</span>
                      </label>
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cmsDraft.preLaunchMode}
                          onChange={(e) =>
                            setCmsDraft((p) => ({ ...p, preLaunchMode: e.target.checked }))
                          }
                        />
                        <span>Pre-Launch Founding Cohort Mode</span>
                      </label>
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cmsDraft.enableDirectCheckout}
                          onChange={(e) =>
                            setCmsDraft((p) => ({ ...p, enableDirectCheckout: e.target.checked }))
                          }
                        />
                        <span>Enable Direct Merchandise Bag Reservation Checkout</span>
                      </label>
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cmsDraft.enableAmbassadorApplications}
                          onChange={(e) =>
                            setCmsDraft((p) => ({
                              ...p,
                              enableAmbassadorApplications: e.target.checked,
                            }))
                          }
                        />
                        <span>Accept New School Ambassador Applications</span>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#0E4D37] text-white text-sm font-semibold rounded-lg hover:bg-[#0B3D2C] cursor-pointer"
                  >
                    Save CMS &amp; Commercial Settings
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
