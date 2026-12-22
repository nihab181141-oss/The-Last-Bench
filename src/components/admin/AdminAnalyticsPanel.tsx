import React from 'react';
import { Download, TrendingUp } from 'lucide-react';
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
    { label: 'Total Revenue', val: `৳${totalRevenue.toLocaleString()}`, tone: 'dark' as const },
    { label: 'Total Orders', val: String(validOrders.length), tone: 'light' as const },
    { label: 'Avg Order Value', val: `৳${aov.toLocaleString()}`, tone: 'ivory' as const },
    { label: 'Products Sold', val: `${totalUnitsSold} pcs`, tone: 'light' as const },
    { label: 'Pending Quotes', val: String(pendingQuotations), tone: 'ivory' as const },
    { label: 'Schools Registered', val: String(schools.length), tone: 'light' as const },
    { label: 'Active Ambassadors', val: String(activeAmbassadors), tone: 'light' as const },
    { label: 'Quote Conversion', val: `${conversionRate}%`, tone: 'lime' as const },
    { label: 'Commission Liability', val: `৳${commissionLiabilities.toLocaleString()}`, tone: 'light' as const },
    { label: 'Refunds', val: `৳${totalRefunds.toLocaleString()}`, tone: 'light' as const },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#D9DFCE]">
        <div>
          <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#063D30]">
            Live Operations Ledger
          </span>
          <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.06] tracking-[-0.02em] mt-1">
            Business &amp; profit{' '}
            <span className="font-editorial-italic text-[#063D30]">analytics.</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#43544B] mt-1.5">
            Live metrics computed strictly from recorded Firestore orders, unit costs, and expenses.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[11px] font-heading font-semibold uppercase tracking-[0.14em] tlb-btn-dark rounded-[3px] cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
          <span>Export Financial CSV</span>
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {kpis.map((kpi) => {
          const cardClass =
            kpi.tone === 'dark'
              ? 'bg-[#001F19] border-[#001F19] text-[#FFFFFF]'
              : kpi.tone === 'lime'
                ? 'bg-[#C8F34A] border-[#C8F34A] text-[#001F19]'
                : kpi.tone === 'ivory'
                  ? 'bg-[#F5F4DC] border-[#D9DFCE] text-[#001F19]'
                  : 'bg-[#FFFFFF] border-[#D9DFCE] text-[#001F19]';
          const labelClass =
            kpi.tone === 'dark'
              ? 'text-[#C8F34A]'
              : kpi.tone === 'lime'
                ? 'text-[#001F19]/75'
                : 'text-[#43544B]';
          return (
            <div
              key={kpi.label}
              className={`rounded-[6px] border p-4 sm:p-5 transition-colors ${cardClass}`}
            >
              <div className={`font-heading text-[10px] font-semibold uppercase tracking-[0.14em] ${labelClass}`}>
                {kpi.label}
              </div>
              <div className="text-xl sm:text-2xl font-semibold font-sans tabular-nums mt-2 leading-none">
                {kpi.val}
              </div>
            </div>
          );
        })}
      </div>

      {/* Profit Waterfall */}
      <div className="rounded-[6px] bg-[#FFFFFF] border border-[#D9DFCE] p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-[#D9DFCE]">
          <h3 className="font-serif font-medium text-2xl text-[#001F19] inline-flex items-center gap-2.5">
            <TrendingUp className="w-4.5 h-4.5 text-[#063D30]" aria-hidden="true" />
            <span>Unit economics &amp; profit breakdown</span>
          </h3>
          <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#43544B]">
            BDT Waterfall
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-[4px] bg-[#FFFFFF] border border-[#D9DFCE]">
            <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#43544B]">
              Gross Revenue
            </div>
            <div className="text-2xl font-semibold font-sans tabular-nums text-[#001F19] mt-2">
              ৳{totalRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#43544B] mt-1.5 tabular-nums">
              Collected Eligible: ৳{collectedRevenue.toLocaleString()}
            </div>
          </div>
          <div className="p-5 rounded-[4px] bg-[#FAF9EC] border border-[#D9DFCE]">
            <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#43544B]">
              Gross Profit
            </div>
            <div className="text-2xl font-semibold font-sans tabular-nums text-[#001F19] mt-2">
              ৳{grossProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#43544B] mt-1.5 tabular-nums">
              After Est. Mfg (৳{estManufacturing.toLocaleString()})
            </div>
          </div>
          <div className="p-5 rounded-[4px] bg-[#F5F4DC] border border-[#A5C99A]">
            <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#063D30]">
              Contribution Margin
            </div>
            <div className="text-2xl font-semibold font-sans tabular-nums text-[#001F19] mt-2">
              ৳{contributionMargin.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#43544B] mt-1.5">
              After Pack/Delivery &amp; Commissions
            </div>
          </div>
          <div className="p-5 rounded-[4px] bg-[#001F19] border border-[#063D30] text-[#FFFFFF]">
            <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8F34A]">
              Net Profit
            </div>
            <div className="text-2xl font-semibold font-sans tabular-nums text-[#FFFFFF] mt-2">
              ৳{netProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#D3E5DC] mt-1.5 tabular-nums">
              After Ops Expenses (৳{operationalExpenses.toLocaleString()})
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Trend + Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-[6px] bg-[#001F19] border border-[#063D30] p-6 sm:p-7 text-[#FFFFFF]">
          <div className="flex items-center justify-between gap-2 mb-5">
            <h3 className="font-serif font-medium text-2xl text-[#FFFFFF]">
              Monthly sales trend
            </h3>
            <span className="font-heading text-[10px] uppercase tracking-[0.14em] text-[#C8F34A] tabular-nums">
              {monthlySeries.length} {monthlySeries.length === 1 ? 'month' : 'months'}
            </span>
          </div>
          {monthlySeries.length === 0 ? (
            <p className="text-xs text-[#D3E5DC] py-12 text-center border border-dashed border-[#FFFFFF]/18 rounded-[4px]">
              No sales recorded yet. Revenue bars will appear here as orders are placed.
            </p>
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
                      className="w-full max-w-[44px] bg-gradient-to-t from-[#39B96B] to-[#C8F34A] rounded-t-[3px] transition-all duration-300 group-hover:brightness-110"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[11px] text-[#D3E5DC] mt-2 font-medium">{month}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-3 rounded-[6px] bg-[#F5F4DC] border border-[#D9DFCE] p-6">
          <h3 className="font-serif font-medium text-xl text-[#001F19] mb-4">
            Top schools
          </h3>
          {topSchools.length === 0 ? (
            <p className="text-xs text-[#43544B]">No school orders yet.</p>
          ) : (
            <ul className="space-y-3 text-xs">
              {topSchools.map(([name, val], idx) => (
                <li
                  key={name}
                  className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#D9DFCE] last:border-b-0 last:pb-0"
                >
                  <span className="truncate text-[#001F19] font-medium">
                    <span className="font-mono font-bold text-[#063D30] mr-1.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    {name}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-[#063D30] shrink-0">
                    ৳{val.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-3 rounded-[6px] bg-[#063D30] border border-[#022C23] p-6 text-[#FFFFFF]">
          <h3 className="font-serif font-medium text-xl text-[#FFFFFF] mb-4">
            Top ambassadors
          </h3>
          {topAmbassadors.length === 0 ? (
            <p className="text-xs text-[#D3E5DC]">No verified ambassador sales yet.</p>
          ) : (
            <ul className="space-y-3 text-xs">
              {topAmbassadors.map((a, idx) => (
                <li
                  key={a.uid}
                  className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#FFFFFF]/12 last:border-b-0 last:pb-0"
                >
                  <span className="truncate text-[#FFFFFF] font-medium">
                    <span className="font-mono font-bold text-[#C8F34A] mr-1.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    {a.fullName}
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
      <div className="rounded-[6px] bg-[#FFFFFF] border border-[#D9DFCE] p-6 sm:p-7">
        <h3 className="font-serif font-medium text-2xl text-[#001F19] mb-4">
          Catalog unit margin overview
        </h3>
        {products.length === 0 ? (
          <p className="text-xs text-[#43544B]">
            Initialize the founding catalog to view SKU margins.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#001F19] text-[#C8F34A]">
                <tr>
                  <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    Product
                  </th>
                  <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    Base Price
                  </th>
                  <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    Unit Mfg Cost
                  </th>
                  <th className="py-3 px-4 font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    Gross Margin / Unit
                  </th>
                  <th className="py-3 px-4 text-right font-heading text-[10px] font-semibold uppercase tracking-[0.14em]">
                    Stock
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9DFCE]">
                {products.map((p) => {
                  const cost = productCosts.find((c) => c.productId === p.id);
                  const mfg = cost?.manufacturingCostBdt || 0;
                  const margin = p.basePriceBdt - mfg;
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF9EC] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-[4px] overflow-hidden border border-[#D9DFCE] bg-[#F5F4DC] shrink-0">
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
