import React from 'react';
import { Download } from 'lucide-react';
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

  // Average unit cost fallback derived from productCosts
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

  // Monthly grouping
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

  // Top Schools & Ambassadors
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
    exportRowsToCsv('crestline-financial-summary.csv', [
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">Business &amp; Profit Analytics</h2>
          <p className="text-xs text-zinc-500">
            Live metrics computed strictly from recorded Firestore orders, unit costs, and expenses
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-zinc-300 bg-white rounded-lg hover:border-zinc-900 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Export Financial CSV
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Revenue', val: `৳${totalRevenue.toLocaleString()}` },
          { label: 'Total Orders', val: String(validOrders.length) },
          { label: 'Avg Order Value', val: `৳${aov.toLocaleString()}` },
          { label: 'Products Sold', val: `${totalUnitsSold} pcs` },
          { label: 'Pending Quotes', val: String(pendingQuotations) },
          { label: 'Schools Registered', val: String(schools.length) },
          { label: 'Active Ambassadors', val: String(activeAmbassadors) },
          { label: 'Quote Conversion', val: `${conversionRate}%` },
          { label: 'Commission Liability', val: `৳${commissionLiabilities.toLocaleString()}` },
          { label: 'Refunds', val: `৳${totalRefunds.toLocaleString()}` },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-zinc-200 rounded-xl p-4">
            <div className="text-xs text-zinc-500">{kpi.label}</div>
            <div className="text-lg font-bold font-mono tabular-nums text-zinc-900 mt-1">
              {kpi.val}
            </div>
          </div>
        ))}
      </div>

      {/* Profit Waterfall Distinction */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6">
        <h3 className="text-sm font-bold text-zinc-900 mb-4">
          Unit Economics &amp; Profit Breakdown
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-zinc-200">
            <div className="text-xs text-zinc-500">Gross Revenue</div>
            <div className="text-xl font-bold font-mono tabular-nums text-zinc-900 mt-1">
              ৳{totalRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              Collected Eligible: ৳{collectedRevenue.toLocaleString()}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-zinc-200">
            <div className="text-xs text-zinc-500">Gross Profit</div>
            <div className="text-xl font-bold font-mono tabular-nums text-zinc-900 mt-1">
              ৳{grossProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              After Est. Mfg (৳{estManufacturing.toLocaleString()})
            </div>
          </div>
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-zinc-200">
            <div className="text-xs text-zinc-500">Contribution Margin</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#0E4D37] mt-1">
              ৳{contributionMargin.toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              After Pack/Delivery &amp; Commissions
            </div>
          </div>
          <div className="p-4 rounded-lg bg-[#0B0D12] text-white">
            <div className="text-xs text-zinc-400">Net Profit</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#E5B85C] mt-1">
              ৳{netProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">
              After Ops Expenses (৳{operationalExpenses.toLocaleString()})
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Trend + Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-6">
          <h3 className="text-sm font-bold text-zinc-900 mb-4">Monthly Sales Trend</h3>
          {monthlySeries.length === 0 ? (
            <p className="text-xs text-zinc-500 py-10 text-center">
              No sales recorded yet. Revenue bars will appear here as orders are placed.
            </p>
          ) : (
            <div className="flex items-end gap-4 h-44 pt-4 border-b border-zinc-200">
              {monthlySeries.map(([month, val]) => {
                const heightPct = Math.max(8, Math.round((val / maxMonthly) * 100));
                return (
                  <div key={month} className="flex-1 flex flex-col items-center justify-end h-full">
                    <span className="text-[10px] font-mono tabular-nums text-zinc-600 mb-1">
                      ৳{Math.round(val / 1000)}k
                    </span>
                    <div
                      className="w-full max-w-[44px] bg-[#0E4D37] rounded-t-md transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[11px] text-zinc-500 mt-2">{month}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-3 bg-white border border-zinc-200 rounded-xl p-6">
          <h3 className="text-sm font-bold text-zinc-900 mb-3">Top-Performing Schools</h3>
          {topSchools.length === 0 ? (
            <p className="text-xs text-zinc-500">No school orders yet.</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {topSchools.map(([name, val]) => (
                <li key={name} className="flex justify-between gap-2">
                  <span className="truncate text-zinc-700">{name}</span>
                  <span className="font-mono tabular-nums font-semibold">
                    ৳{val.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-3 bg-white border border-zinc-200 rounded-xl p-6">
          <h3 className="text-sm font-bold text-zinc-900 mb-3">Top Ambassadors</h3>
          {topAmbassadors.length === 0 ? (
            <p className="text-xs text-zinc-500">No verified ambassador sales yet.</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {topAmbassadors.map((a) => (
                <li key={a.uid} className="flex justify-between gap-2">
                  <span className="truncate text-zinc-700">{a.fullName}</span>
                  <span className="font-mono tabular-nums font-semibold">
                    ৳{a.verifiedSalesBdt.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Product Profitability Preview */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6">
        <h3 className="text-sm font-bold text-zinc-900 mb-3">Catalog Unit Margin Overview</h3>
        {products.length === 0 ? (
          <p className="text-xs text-zinc-500">Initialize the founding catalog to view SKU margins.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-zinc-200 text-zinc-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Product</th>
                  <th className="py-2 pr-4 font-medium">Base Price</th>
                  <th className="py-2 pr-4 font-medium">Unit Mfg Cost</th>
                  <th className="py-2 pr-4 font-medium">Gross Margin / Unit</th>
                  <th className="py-2 text-right font-medium">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {products.map((p) => {
                  const cost = productCosts.find((c) => c.productId === p.id);
                  const mfg = cost?.manufacturingCostBdt || 0;
                  const margin = p.basePriceBdt - mfg;
                  return (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-4 font-medium text-zinc-900">{p.name}</td>
                      <td className="py-2.5 pr-4 font-mono tabular-nums">
                        ৳{p.basePriceBdt.toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-4 font-mono tabular-nums">
                        {cost ? `৳${mfg.toLocaleString()}` : 'Not set'}
                      </td>
                      <td className="py-2.5 pr-4 font-mono tabular-nums text-[#0E4D37] font-semibold">
                        ৳{margin.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums">{p.stockCount}</td>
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
