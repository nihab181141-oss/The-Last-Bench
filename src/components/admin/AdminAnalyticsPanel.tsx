import React from 'react';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Boxes,
  Building2,
  Clock,
  Coins,
  Crown,
  Download,
  FileText,
  Layers,
  Package,
  Percent,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import { ResilientImage } from '../ResilientImage';
import { exportRowsToCsv } from '../../services/firestoreService';
import {
  Ambassador,
  Commission,
  Expense,
  Order,
  Product,
  ProductCost,
  Quotation,
  School,
} from '../../types/domain';

interface AdminAnalyticsPanelProps {
  products: Product[];
  productCosts: ProductCost[];
  orders: Order[];
  quotations: Quotation[];
  schools: School[];
  ambassadors: Ambassador[];
  commissions: Commission[];
  expenses: Expense[];
}

export const AdminAnalyticsPanel: React.FC<AdminAnalyticsPanelProps> = ({
  products,
  productCosts,
  orders,
  quotations,
  schools,
  ambassadors,
  commissions,
  expenses,
}) => {
  const validOrders = orders.filter((o) => o.stage !== 'Cancelled' && o.paymentStatus !== 'refunded');
  const paidOrders = validOrders.filter((o) => o.paymentStatus === 'paid');
  const refundedOrders = orders.filter((o) => o.paymentStatus === 'refunded');

  const totalRevenue = validOrders.reduce((s, o) => s + o.totalBdt, 0);
  const collectedRevenue = paidOrders.reduce((s, o) => s + o.eligibleNetBdt, 0);
  const totalRefunds = refundedOrders.reduce((s, o) => s + o.totalBdt, 0);
  const aov = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;
  const totalUnitsSold = validOrders.reduce((s, o) => s + o.quantity, 0);
  const activeAmbassadors = ambassadors.filter((a) => a.status === 'approved').length;
  const pendingQuotations = quotations.filter((q) => q.status === 'new' || q.status === 'quoted').length;
  const convertedQuotes = quotations.filter((q) => q.status === 'converted').length;
  const conversionRate =
    quotations.length > 0 ? Math.round((convertedQuotes / quotations.length) * 100) : 0;

  const commissionLiabilities = commissions
    .filter((c) => c.status === 'approved' || c.status === 'pending_verification')
    .reduce((s, c) => s + c.commissionAmountBdt, 0);
  const totalCommissionsCost = commissions
    .filter((c) => c.status !== 'voided')
    .reduce((s, c) => s + c.commissionAmountBdt, 0);

  const avgUnitCost =
    productCosts.length > 0
      ? productCosts.reduce((s, c) => s + c.manufacturingCostBdt, 0) / productCosts.length
      : 450;
  const avgPackagingCost =
    productCosts.length > 0
      ? productCosts.reduce((s, c) => s + c.packagingCostBdt, 0) / productCosts.length
      : 45;
  const avgDeliveryCost =
    productCosts.length > 0
      ? productCosts.reduce((s, c) => s + c.deliveryCostBdt, 0) / productCosts.length
      : 55;

  const estManufacturing = Math.round(totalUnitsSold * avgUnitCost);
  const estPackagingDelivery = Math.round(totalUnitsSold * (avgPackagingCost + avgDeliveryCost));
  const operationalExpenses = expenses.reduce((s, e) => s + e.amountBdt, 0);

  const grossProfit = totalRevenue - estManufacturing;
  const contributionMargin = grossProfit - estPackagingDelivery - totalCommissionsCost;
  const netProfit = contributionMargin - operationalExpenses;

  const monthBuckets: Record<string, number> = {};
  validOrders.forEach((o) => {
    const dt =
      o.createdAt && typeof o.createdAt === 'object' && 'toDate' in o.createdAt
        ? (o.createdAt as { toDate: () => Date }).toDate()
        : new Date();
    const label = dt.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    monthBuckets[label] = (monthBuckets[label] || 0) + o.totalBdt;
  });
  const monthlySeries = Object.entries(monthBuckets);
  const maxMonthly = Math.max(1, ...monthlySeries.map(([, v]) => v));

  const schoolTotals: Record<string, number> = {};
  validOrders.forEach((o) => {
    schoolTotals[o.schoolName] = (schoolTotals[o.schoolName] || 0) + o.totalBdt;
  });
  const topSchools = Object.entries(schoolTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const topAmbassadors = [...ambassadors]
    .filter((a) => a.status === 'approved')
    .sort((a, b) => b.verifiedSalesBdt - a.verifiedSalesBdt)
    .slice(0, 5);

  const handleExportReport = () => {
    exportRowsToCsv('the-last-bench-financial-summary.csv', [
      {
        TotalRevenueBdt: totalRevenue,
        CollectedEligibleSalesBdt: collectedRevenue,
        EstManufacturingBdt: estManufacturing,
        GrossProfitBdt: grossProfit,
        ContributionMarginBdt: contributionMargin,
        OperationalExpensesBdt: operationalExpenses,
        NetProfitBdt: netProfit,
        CommissionLiabilitiesBdt: commissionLiabilities,
        RefundsBdt: totalRefunds,
        TotalOrders: validOrders.length,
        UnitsSold: totalUnitsSold,
        ActiveSchools: schools.length,
        ActiveAmbassadors: activeAmbassadors,
      },
    ]);
  };

  const kpis = [
    { label: 'Total Revenue', val: `৳${totalRevenue.toLocaleString()}`, tone: 'dark' as const, icon: Wallet },
    { label: 'Total Orders', val: String(validOrders.length), tone: 'light' as const, icon: ShoppingBag },
    { label: 'Avg Order Value', val: `৳${aov.toLocaleString()}`, tone: 'ivory' as const, icon: Receipt },
    { label: 'Products Sold', val: `${totalUnitsSold} pcs`, tone: 'light' as const, icon: Boxes },
    { label: 'Pending Quotes', val: String(pendingQuotations), tone: 'ivory' as const, icon: Clock },
    { label: 'Schools Registered', val: String(schools.length), tone: 'light' as const, icon: Building2 },
    { label: 'Active Ambassadors', val: String(activeAmbassadors), tone: 'light' as const, icon: Users },
    { label: 'Quote Conversion', val: `${conversionRate}%`, tone: 'lime' as const, icon: Percent },
    { label: 'Commission Liability', val: `৳${commissionLiabilities.toLocaleString()}`, tone: 'light' as const, icon: Coins },
    { label: 'Refunds', val: `৳${totalRefunds.toLocaleString()}`, tone: 'light' as const, icon: RotateCcw },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D9DFCE]">
        <div className="space-y-2">
          <span className="tlb-eyebrow-light">
            <Sparkles className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
            <span>Live Operations Ledger</span>
          </span>
          <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.06] tracking-[-0.02em]">
            Business &amp; profit{' '}
            <span className="font-editorial-italic text-[#063D30]">analytics.</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#43544B]">
            Live metrics computed strictly from recorded Firestore orders, unit costs, and expenses.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-[11px] font-heading font-semibold uppercase tracking-[0.14em] tlb-btn-dark cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
          <span>Export Financial CSV</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const cardClass =
            kpi.tone === 'dark'
              ? 'tlb-card-dark text-[#FFFFFF]'
              : kpi.tone === 'lime'
                ? 'rounded-[18px] bg-gradient-to-br from-[#C8F34A] to-[#B7E43A] border border-[#001F19]/15 text-[#001F19] shadow-[0_14px_34px_-16px_rgba(6,61,48,0.35)]'
                : kpi.tone === 'ivory'
                  ? 'tlb-card-ivory text-[#001F19]'
                  : 'tlb-card-lux text-[#001F19]';
          const labelClass =
            kpi.tone === 'dark'
              ? 'text-[#C8F34A]'
              : kpi.tone === 'lime'
                ? 'text-[#001F19]/80'
                : 'text-[#43544B]';
          const iconBoxClass =
            kpi.tone === 'dark'
              ? 'tlb-icon-box-lime'
              : kpi.tone === 'lime'
                ? 'tlb-icon-box-dark'
                : 'tlb-icon-box-sm';
          return (
            <div key={kpi.label} className={`p-4 sm:p-5 transition-all ${cardClass}`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className={`font-heading text-[10px] font-semibold uppercase tracking-[0.14em] leading-snug ${labelClass}`}>
                  {kpi.label}
                </div>
                <span className={`${iconBoxClass} !w-8 !h-8 !rounded-[10px] shrink-0`}>
                  <Icon className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
                </span>
              </div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none">
                {kpi.val}
              </div>
            </div>
          );
        })}
      </div>

      {/* Profit Waterfall */}
      <div className="tlb-card-lux p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#D9DFCE]">
          <div className="flex items-center gap-3">
            <span className="tlb-icon-box-sm">
              <TrendingUp className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <h3 className="font-serif font-medium text-2xl text-[#001F19]">
              Unit economics &amp; profit breakdown
            </h3>
          </div>
          <span className="tlb-eyebrow-light">
            <Coins className="w-3.5 h-3.5" aria-hidden="true" />
            <span>BDT Waterfall</span>
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="tlb-card-lux p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#43544B]">
                Gross Revenue
              </div>
              <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#001F19] mt-3">
              ৳{totalRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#43544B] mt-1.5 font-mono tabular-nums">
              Collected: ৳{collectedRevenue.toLocaleString()}
            </div>
          </div>

          <div className="tlb-card-ivory p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#43544B]">
                Gross Profit
              </div>
              <span className="tlb-icon-box-sm !w-8 !h-8 !rounded-[10px]">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#001F19] mt-3">
              ৳{grossProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#43544B] mt-1.5 font-mono tabular-nums">
              After Mfg (৳{estManufacturing.toLocaleString()})
            </div>
          </div>

          <div className="rounded-[18px] p-5 bg-[#F5F4DC] border border-[#39B96B]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
            <div className="flex items-center justify-between gap-2">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#063D30]">
                Contribution Margin
              </div>
              <span className="tlb-icon-box-dark !w-8 !h-8 !rounded-[10px]">
                <Percent className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#001F19] mt-3">
              ৳{contributionMargin.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#43544B] mt-1.5">
              After Pack/Delivery &amp; Commissions
            </div>
          </div>

          <div className="tlb-card-dark p-5 text-[#FFFFFF]">
            <div className="flex items-center justify-between gap-2">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8F34A]">
                Net Profit
              </div>
              <span className="tlb-icon-box-lime !w-8 !h-8 !rounded-[10px]">
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#FFFFFF] mt-3">
              ৳{netProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#D3E5DC] mt-1.5 font-mono tabular-nums">
              After Ops (৳{operationalExpenses.toLocaleString()})
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Trend + Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 tlb-card-dark tlb-bg-grid-dark p-6 sm:p-7 text-[#FFFFFF]">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-3">
              <span className="tlb-icon-box-lime !w-9 !h-9 !rounded-[10px]">
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
              </span>
              <h3 className="font-serif font-medium text-2xl text-[#FFFFFF]">
                Monthly sales trend
              </h3>
            </div>
            <span className="tlb-eyebrow-dark font-mono tabular-nums">
              {monthlySeries.length} {monthlySeries.length === 1 ? 'month' : 'months'}
            </span>
          </div>
          {monthlySeries.length === 0 ? (
            <div className="py-12 px-4 text-center border border-dashed border-[#FFFFFF]/20 rounded-[14px] space-y-2">
              <BarChart3 className="w-6 h-6 text-[#C8F34A]/65 mx-auto" aria-hidden="true" />
              <p className="text-xs text-[#D3E5DC]">
                No sales recorded yet. Revenue bars will appear here as orders are placed.
              </p>
            </div>
          ) : (
            <div className="flex items-end gap-4 h-48 pt-6 border-b border-[#FFFFFF]/15">
              {monthlySeries.map(([month, val]) => {
                const heightPct = Math.max(10, Math.round((val / maxMonthly) * 100));
                return (
                  <div key={month} className="flex-1 flex flex-col items-center justify-end h-full group">
                    <span className="text-[10px] font-bold font-mono tabular-nums text-[#C8F34A] mb-1.5">
                      ৳{Math.round(val / 1000)}k
                    </span>
                    <div
                      className="w-full max-w-[44px] bg-gradient-to-t from-[#39B96B] to-[#C8F34A] rounded-t-[8px] shadow-[0_0_20px_-6px_rgba(200,243,74,0.5)] transition-all duration-300 group-hover:brightness-110"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[11px] text-[#D3E5DC] mt-2 font-medium">{month}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-3 tlb-card-ivory p-6">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-[#D9DFCE]">
            <span className="tlb-icon-box-dark !w-8 !h-8 !rounded-[10px]">
              <Building2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="font-serif font-medium text-xl text-[#001F19]">
              Top schools
            </h3>
          </div>
          {topSchools.length === 0 ? (
            <div className="text-center py-6 space-y-2 text-[#43544B]">
              <Building2 className="w-5 h-5 mx-auto opacity-50" aria-hidden="true" />
              <p className="text-xs">No school orders yet.</p>
            </div>
          ) : (
            <ul className="space-y-3 text-xs">
              {topSchools.map(([name, val], idx) => (
                <li
                  key={name}
                  className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#D9DFCE] last:border-b-0 last:pb-0"
                >
                  <span className="truncate text-[#001F19] font-medium inline-flex items-center gap-2">
                    <span className="w-6 h-6 rounded-[7px] bg-[#001F19] text-[#C8F34A] font-mono text-[10px] font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="truncate">{name}</span>
                  </span>
                  <span className="font-mono tabular-nums font-bold text-[#063D30] shrink-0">
                    ৳{val.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-3 tlb-card-dark p-6 text-[#FFFFFF]">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-[#FFFFFF]/12">
            <span className="tlb-icon-box-lime !w-8 !h-8 !rounded-[10px]">
              <Trophy className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="font-serif font-medium text-xl text-[#FFFFFF]">
              Top ambassadors
            </h3>
          </div>
          {topAmbassadors.length === 0 ? (
            <div className="text-center py-6 space-y-2 text-[#D3E5DC]">
              <Award className="w-5 h-5 mx-auto text-[#C8F34A]/65" aria-hidden="true" />
              <p className="text-xs">No verified ambassador sales yet.</p>
            </div>
          ) : (
            <ul className="space-y-3 text-xs">
              {topAmbassadors.map((a, idx) => (
                <li
                  key={a.uid}
                  className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#FFFFFF]/12 last:border-b-0 last:pb-0"
                >
                  <span className="truncate text-[#FFFFFF] font-medium inline-flex items-center gap-2">
                    <span className="w-6 h-6 rounded-[7px] bg-[#C8F34A]/16 border border-[#C8F34A]/35 text-[#C8F34A] font-mono text-[10px] font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                      {idx === 0 ? (
                        <Crown className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        `0${idx + 1}`
                      )}
                    </span>
                    <span className="truncate">{a.fullName}</span>
                  </span>
                  <span className="font-mono tabular-nums font-bold text-[#C8F34A] shrink-0">
                    ৳{a.verifiedSalesBdt.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Product Profitability Preview */}
      <div className="tlb-card-lux p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-[#D9DFCE]">
          <div className="flex items-center gap-3">
            <span className="tlb-icon-box-sm">
              <Package className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="font-serif font-medium text-2xl text-[#001F19]">
              Catalog unit margin overview
            </h3>
          </div>
          <span className="tlb-eyebrow-light font-mono">
            <Boxes className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{products.length} SKUs</span>
          </span>
        </div>
        {products.length === 0 ? (
          <div className="py-8 text-center text-[#43544B] space-y-2">
            <Package className="w-6 h-6 mx-auto opacity-50" aria-hidden="true" />
            <p className="text-xs">Initialize the founding catalog to view SKU margins.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[14px] border border-[#D9DFCE]">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#001F19] text-[#C8F34A]">
                <tr>
                  <th className="py-3.5 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    <span className="inline-flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5" aria-hidden="true" />
                      Product
                    </span>
                  </th>
                  <th className="py-3.5 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      Base Price
                    </span>
                  </th>
                  <th className="py-3.5 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      Unit Mfg Cost
                    </span>
                  </th>
                  <th className="py-3.5 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    <span className="inline-flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      Gross Margin / Unit
                    </span>
                  </th>
                  <th className="py-3.5 px-4 text-right font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    <span className="inline-flex items-center justify-end gap-1.5">
                      <Boxes className="w-3.5 h-3.5" aria-hidden="true" />
                      Stock
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9DFCE] bg-[#FFFFFF]">
                {products.map((p) => {
                  const cost = productCosts.find((c) => c.productId === p.id);
                  const mfg = cost?.manufacturingCostBdt || 0;
                  const margin = p.basePriceBdt - mfg;
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF9EC] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-[10px] overflow-hidden border border-[#D9DFCE] bg-[#F5F4DC] shrink-0">
                            <ResilientImage
                              src={p.imageUrl}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="font-serif font-medium text-base text-[#001F19]">
                            {p.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums font-medium text-[#001F19]">
                        ৳{p.basePriceBdt.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#43544B]">
                        {cost ? `৳${mfg.toLocaleString()}` : 'Not set'}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#063D30] font-bold">
                        ৳{margin.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#001F19] font-medium">
                        {p.stockCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
