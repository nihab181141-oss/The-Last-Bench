import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Ruler, Upload } from 'lucide-react';
import {
  LiquidFillBar,
  ProgressSubmitButton,
  SquashToggle,
} from '../components/motion/PremiumInteractions';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { useToast } from '../components/ToastProvider';
import { useFirebase } from '../contexts/FirebaseContext';
import { submitQuotation } from '../services/firestoreService';
import { Product, PRODUCT_CATEGORIES, SiteSettings } from '../types/domain';

interface CustomOrderPageProps {
  preselectedProduct?: Product | null;
  preselectedCategory?: string;
  products: Product[];
  settings?: SiteSettings;
  onOpenSizeChart?: (category?: string) => void;
}

const STUDIO_ESTIMATE_RATES: Record<string, number> = {
  'Custom Hoodies': 1150,
  'Departmental Hoodies': 1200,
  'Oversized T-Shirts': 580,
  'Regular T-Shirts': 440,
  'Farewell T-Shirts': 480,
  'Varsity Jackets': 2400,
  Sweatshirts: 920,
  'Batch Merchandise': 650,
  'Graduation Merchandise': 950,
  'Club & Event Merchandise': 520,
  'Custom Institutional Apparel': 800,
};

function getFallbackTierDiscount(qty: number): number {
  if (qty >= 150) return 18;
  if (qty >= 100) return 14;
  if (qty >= 50) return 10;
  if (qty >= 25) return 5;
  return 0;
}

function buildWhatsappUrl(rawNumber: string | undefined, message: string): string | null {
  const digits = (rawNumber || '').replace(/[^0-9]/g, '');
  if (digits.length < 8) return null;
  const normalized = digits.startsWith('01') ? `88${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export const CustomOrderPage: React.FC<CustomOrderPageProps> = ({
  preselectedProduct,
  preselectedCategory,
  products,
  settings,
  onOpenSizeChart,
}) => {
  const { user } = useFirebase();
  const { showToast } = useToast();
  const [schoolName, setSchoolName] = useState('');
  const [schoolLocation, setSchoolLocation] = useState('');
  const [contactName, setContactName] = useState(user?.displayName || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');
  const [productCategory, setProductCategory] = useState(
    preselectedProduct?.category || preselectedCategory || 'Custom Hoodies',
  );
  const [preferredDesign, setPreferredDesign] = useState(
    preselectedProduct?.name || 'Custom Institutional Crest + Batch Year Back Print',
  );

  useEffect(() => {
    if (preselectedProduct) {
      setProductCategory(preselectedProduct.category);
      setPreferredDesign(preselectedProduct.name);
    } else if (preselectedCategory) {
      setProductCategory(preselectedCategory);
    }
  }, [preselectedProduct, preselectedCategory]);

  const [designService, setDesignService] = useState<
    'ready-made' | 'hire-designer' | 'existing-collection'
  >('hire-designer');
  const [fabricPreference, setFabricPreference] = useState('Heavyweight Brushed Fleece (400+ GSM)');
  const [sizes, setSizes] = useState<Record<string, number>>({
    XS: 5,
    S: 10,
    M: 15,
    L: 12,
    XL: 6,
    XXL: 2,
  });
  const [printMethods, setPrintMethods] = useState<string[]>(['High-Density Embroidery']);
  const [batchNameYear, setBatchNameYear] = useState('Class of 2026');
  const [individualNames, setIndividualNames] = useState(true);
  const [colorPreference, setColorPreference] = useState('Forest Green & Vintage Cream');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [artworkFileName, setArtworkFileName] = useState('');
  const [fileError, setFileError] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  const totalSizeQty = Object.values(sizes).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const isHoodieOrder = productCategory.toLowerCase().includes('hoodie');
  const qualifiesFreeDesigner = isHoodieOrder && totalSizeQty > 150;
  const matchedProduct = products.find((p) => p.category === productCategory) || null;
  const baseUnit =
    matchedProduct?.basePriceBdt ?? STUDIO_ESTIMATE_RATES[productCategory] ?? 750;
  const isIndicativeEstimate = matchedProduct === null;
  const activeTier = matchedProduct
    ? [...matchedProduct.bulkTiers]
        .sort((a, b) => b.minQty - a.minQty)
        .find((t) => totalSizeQty >= t.minQty)
    : undefined;
  const estDiscount = matchedProduct
    ? activeTier?.discountPercent || 0
    : getFallbackTierDiscount(totalSizeQty);
  const personalizationAddOn =
    individualNames && settings?.personalizationFeeBdt
      ? Math.round(settings.personalizationFeeBdt * 0.75)
      : 0;
  const estUnitBdt = Math.round(baseUnit * (1 - estDiscount / 100)) + personalizationAddOn;
  const estBatchTotalBdt = estUnitBdt * totalSizeQty;

  const sizeSummaryText = Object.entries(sizes)
    .filter(([, qty]) => qty > 0)
    .map(([s, qty]) => `${s}:${qty}`)
    .join(', ');

  const whatsappSummary = [
    `Assalamu Alaikum THE LAST BENCH,`,
    submittedRef ? `Quote Ref: ${submittedRef}` : `Custom Batch Quote Inquiry`,
    `Institution: ${schoolName.trim() || 'TBD'}${schoolLocation.trim() ? ` (${schoolLocation.trim()})` : ''}`,
    `Category: ${productCategory}`,
    `Quantity: ${totalSizeQty} pcs${sizeSummaryText ? ` (${sizeSummaryText})` : ''}`,
    `Est. Unit Rate: BDT ${estUnitBdt.toLocaleString()}${isIndicativeEstimate ? ' (indicative)' : ''}`,
    batchNameYear.trim() ? `Batch: ${batchNameYear.trim()}` : '',
    expectedDeliveryDate ? `Target Delivery: ${expectedDeliveryDate}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappHref = buildWhatsappUrl(settings?.whatsappNumber, whatsappSummary);

  const toggleMethod = (method: string) => {
    setPrintMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method],
    );
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/svg+xml', 'application/pdf'].includes(file.type)) {
      setFileError('Accepted formats: PNG, JPG, SVG, or PDF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileError('File must be smaller than 5 MB.');
      return;
    }
    setArtworkFileName(file.name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (totalSizeQty < 1) {
      setErrorMsg('Please allocate at least 1 unit across the size distribution.');
      return;
    }
    if (!expectedDeliveryDate) {
      setErrorMsg('Please select an expected delivery date.');
      return;
    }

    setSubmitting(true);
    try {
      const sizeDistribution = Object.entries(sizes)
        .filter(([, qty]) => qty > 0)
        .map(([s, qty]) => `${s}:${qty}`)
        .join(', ');

      const designServiceLabel =
        designService === 'ready-made'
          ? 'Own Ready-Made Design'
          : designService === 'existing-collection'
            ? 'Customize Existing Collection'
            : 'Hire TLB Designers';

      const customizationSummary = `Batch: ${batchNameYear} | Design Service: ${designServiceLabel}${
        qualifiesFreeDesigner ? ' (Free >150 Hoodie Offer)' : ''
      } | Fabric: ${fabricPreference} | Colors: ${colorPreference} | Methods: ${
        printMethods.join(', ') || 'Standard'
      } | Student Names/Rolls: ${individualNames ? 'Yes' : 'No'}`;

      const qt = await submitQuotation({
        userId: user?.uid || 'guest',
        schoolName,
        schoolLocation,
        contactName,
        contactEmail,
        contactPhone,
        productCategory,
        estimatedQuantity: totalSizeQty,
        preferredDesign,
        sizeDistribution,
        customizationSummary,
        artworkFileName,
        expectedDeliveryDate,
        referralCode,
        notes,
      });
      setSubmittedRef(qt.referenceCode);
      showToast(`Quotation ${qt.referenceCode} submitted!`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit quotation.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-8 sm:pt-10 space-y-8">
      <div className="tlb-surface-mint p-6 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2.5">
          <TlbStackedCrestSvg className="w-9 h-9 shrink-0 text-[#073D30]" />
          <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
            THE LAST BENCH · CUSTOM MERCHANDISE STUDIO
          </span>
        </div>
        <h1
          className="font-atomic uppercase text-[#0F1A16] leading-[0.96] text-balance"
          style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4.1rem)' }}
        >
          YOUR IDEA.{' '}
          <span className="font-bauhaus text-[#073D30] inline-block">YOUR MERCH.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#4D5E57] leading-relaxed max-w-2xl font-medium">
          Share your design ideas, choose your product, quantity, fabric, and customization options.
          Our team reviews your requirements, provides a quotation, and runs quality inspection
          before delivery. Confirmed hoodie orders over 150 pieces include free professional design.
        </p>

        {/* Quick 5-Step Process Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
          {[
            { num: '01', label: 'Share Idea & Refs' },
            { num: '02', label: 'Pick Specs & Sizes' },
            { num: '03', label: 'Get Studio Quote' },
            { num: '04', label: 'Approve Production' },
            { num: '05', label: 'QC & Delivery' },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-xl border border-[#D4E5DC] bg-[#FFFFFF] px-3.5 py-2.5 flex items-center gap-2.5 text-xs"
            >
              <span className="font-mono text-[11px] font-bold text-[#073D30] shrink-0 tabular-nums">
                {step.num}
              </span>
              <span className="font-sugo font-bold uppercase text-[#0F1A16] truncate">
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {submittedRef ? (
        <div className="tlb-card p-8 sm:p-10 max-w-2xl space-y-5">
          <TlbDeskLockupSvg className="w-36 h-auto text-[#073D30]" />
          <div className="flex items-center gap-2.5 text-[#073D30] font-bauhaus uppercase text-2xl">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <span>Quotation Request Received</span>
          </div>
          <p className="text-sm text-[#4D5E57] leading-relaxed">
            Your custom batch specification is logged with THE LAST BENCH production desk. Save your
            reference code below for mockup follow-up.
          </p>
          <div className="rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA] p-4 flex items-center justify-between text-sm">
            <span className="font-sugo font-bold text-[#4D5E57]">Quotation Reference Code</span>
            <span className="font-mono font-bold text-[#073D30] tabular-nums">{submittedRef}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-wider"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Summary on WhatsApp</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setSubmittedRef('')}
              className={`min-h-[44px] px-6 py-3 rounded-full font-newmotor text-xs font-bold uppercase tracking-wider cursor-pointer ${
                whatsappHref ? 'tlb-btn-secondary' : 'tlb-btn-primary'
              }`}
            >
              SUBMIT ANOTHER QUOTATION →
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-8 tlb-card p-6 sm:p-9 space-y-8">
            <div>
              <h2 className="font-bauhaus text-xl sm:text-2xl uppercase text-[#0F1A16] mb-4 pb-2.5 border-b border-[#D4E5DC]">
                01. INSTITUTION &amp; ORGANIZER DETAILS
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    School / College / University / Club / Org Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="e.g. BUET CSE, Dhaka Medical College, or School Name"
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Campus / Institution Location (Area &amp; City) *
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolLocation}
                    onChange={(e) => setSchoolLocation(e.target.value)}
                    placeholder="e.g. Shahbagh, Dhaka"
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Contact Person Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+8801..."
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-bauhaus text-xl sm:text-2xl uppercase text-[#0F1A16] mb-4 pb-2.5 border-b border-[#D4E5DC]">
                02. MERCHANDISE CATEGORY &amp; SIZE DISTRIBUTION
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Product Category *
                  </label>
                  <select
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Preferred Design / Style *
                  </label>
                  <input
                    type="text"
                    required
                    value={preferredDesign}
                    onChange={(e) => setPreferredDesign(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="block text-xs font-semibold text-[#0F1A16]">
                    Estimated Size Distribution (Total:{' '}
                    <span className="font-mono font-bold text-[#073D30] tabular-nums">
                      {totalSizeQty} units
                    </span>
                    )
                  </label>
                  {onOpenSizeChart && (
                    <button
                      type="button"
                      onClick={() => onOpenSizeChart(productCategory)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#073D30]/25 bg-[#E1F6EA] hover:bg-[#D2EFE0] text-[#073D30] text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <Ruler className="w-3 h-3" aria-hidden="true" />
                      <span>Size Chart</span>
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: '25 pcs', dist: { XS: 2, S: 5, M: 8, L: 6, XL: 3, XXL: 1 } },
                    { label: '50 pcs', dist: { XS: 5, S: 10, M: 15, L: 12, XL: 6, XXL: 2 } },
                    { label: '100 pcs', dist: { XS: 8, S: 20, M: 30, L: 24, XL: 12, XXL: 6 } },
                    { label: '160 pcs (Free Design)', dist: { XS: 12, S: 32, M: 48, L: 40, XL: 20, XXL: 8 } },
                    { label: 'Clear', dist: { XS: 0, S: 0, M: 0, L: 0, XL: 0, XXL: 0 } },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setSizes(preset.dist)}
                      className="px-3 py-1 rounded-full border border-[#D4E5DC] bg-[#F2FBF6] hover:bg-[#E1F6EA] hover:border-[#073D30]/40 hover:text-[#073D30] text-[#0F1A16] font-sugo text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {Object.keys(sizes).map((sz) => (
                  <div key={sz} className="p-3 rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA]/60">
                    <div className="font-sugo text-xs font-bold text-[#0F1A16] mb-1">{sz}</div>
                    <input
                      type="number"
                      min={0}
                      max={2000}
                      value={sizes[sz]}
                      onChange={(e) =>
                        setSizes((prev) => ({
                          ...prev,
                          [sz]: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-sm tlb-input font-mono tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <h2 className="font-bauhaus text-xl sm:text-2xl uppercase text-[#0F1A16] pb-2.5 border-b border-[#D4E5DC]">
                03. DESIGN SERVICES, FABRIC &amp; CUSTOMIZATION
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#0F1A16] mb-2">
                  Choose Your Design Service Option *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'ready-made' as const,
                      title: 'Ready-Made Design',
                      desc: 'Submit your own design files',
                    },
                    {
                      id: 'hire-designer' as const,
                      title: 'Hire TLB Designers',
                      desc: qualifiesFreeDesigner
                        ? 'Free for 150+ hoodie orders'
                        : 'Create a custom design',
                    },
                    {
                      id: 'existing-collection' as const,
                      title: 'Customize Collection',
                      desc: 'Adapt an existing TLB design',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDesignService(opt.id)}
                      className={`p-4 rounded-2xl text-left border transition-colors cursor-pointer ${
                        designService === opt.id
                          ? 'border-[#073D30] bg-[#073D30] text-[#FFFFFF]'
                          : 'border-[#D4E5DC] bg-[#FFFFFF] text-[#0F1A16] hover:bg-[#E1F6EA]/60'
                      }`}
                    >
                      <div className="font-sugo uppercase text-sm font-bold">{opt.title}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          designService === opt.id ? 'text-[#D2EFE0]' : 'text-[#4D5E57]'
                        }`}
                      >
                        {opt.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {isHoodieOrder && (
                <div
                  className={`rounded-2xl border p-4 text-xs leading-relaxed space-y-2.5 transition-colors duration-200 ${
                    qualifiesFreeDesigner
                      ? 'border-[#073D30] bg-[#073D30] text-[#FFFFFF]'
                      : 'border-[#D4E5DC] bg-[#E1F6EA] text-[#0F1A16]'
                  }`}
                >
                  <div>
                    {qualifiesFreeDesigner ? (
                      <>
                        <span className="font-bold uppercase tracking-wider text-[#D2EFE0]">
                          Free Designer Offer Unlocked:
                        </span>{' '}
                        Your hoodie order ({totalSizeQty} pcs) exceeds 150 pieces—professional design
                        services are provided free of charge once confirmed, with no separate
                        designer fee.
                      </>
                    ) : (
                      <>
                        <span className="font-bold uppercase tracking-wider text-[#073D30]">
                          Free Designer Offer:
                        </span>{' '}
                        Confirmed hoodie orders exceeding 150 pieces include professional design
                        services free of charge ({151 - totalSizeQty} more pieces to qualify).
                      </>
                    )}
                  </div>
                  <LiquidFillBar
                    percent={(totalSizeQty / 151) * 100}
                    inverted={qualifiesFreeDesigner}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Fabric Preference *
                  </label>
                  <select
                    value={fabricPreference}
                    onChange={(e) => setFabricPreference(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  >
                    <option value="Heavyweight Brushed Fleece (400+ GSM)">
                      Heavyweight Brushed Fleece (400+ GSM)
                    </option>
                    <option value="French Terry Cotton (320-360 GSM)">
                      French Terry Cotton (320-360 GSM)
                    </option>
                    <option value="Combed Cotton Jersey (220-240 GSM)">
                      Combed Cotton Jersey (220-240 GSM)
                    </option>
                    <option value="Melton Wool-Blend Varsity">Melton Wool-Blend Varsity</option>
                    <option value="Recommend Best Fabric for Order">
                      Recommend Best Fabric for Order
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Batch / Department / Event Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={batchNameYear}
                    onChange={(e) => setBatchNameYear(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Color Preferences *
                  </label>
                  <input
                    type="text"
                    required
                    value={colorPreference}
                    onChange={(e) => setColorPreference(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1A16] mb-2">
                  Decoration Techniques
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'High-Density Embroidery',
                    'Chenille Patch',
                    'Screen Print',
                    'DTF Print',
                    'Foil Stamping (Boxes)',
                  ].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleMethod(m)}
                      className={`px-4 py-2 rounded-full font-sugo text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer border ${
                        printMethods.includes(m)
                          ? 'bg-[#073D30] text-[#FFFFFF] border-[#073D30]'
                          : 'bg-[#FFFFFF] text-[#0F1A16] border-[#D4E5DC] hover:bg-[#E1F6EA]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm text-[#0F1A16]">
                <SquashToggle
                  id="tlb-individual-names-toggle"
                  checked={individualNames}
                  onChange={setIndividualNames}
                  label="Include individual student names or roll numbers on garments"
                />
                <label
                  htmlFor="tlb-individual-names-toggle"
                  className="cursor-pointer select-none font-medium"
                >
                  Include individual student names / roll numbers on garments
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Expected Delivery Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                    Ambassador Referral Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    placeholder="e.g. TLB-XXXXX"
                    className="w-full px-4 py-2.5 text-sm tlb-input font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2.5 px-4 py-3.5 rounded-2xl border border-dashed border-[#073D30]/35 bg-[#FFFFFF] text-xs text-[#4D5E57] cursor-pointer hover:border-[#073D30] hover:bg-[#E1F6EA]/30 transition-colors">
                  <Upload className="w-4 h-4 text-[#073D30] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {artworkFileName
                      ? `Validated artwork reference: ${artworkFileName}`
                      : 'Attach School Crest or Design Reference (PNG, JPG, SVG, PDF · max 5MB)'}
                  </span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.svg,.pdf"
                    onChange={handleFile}
                    className="hidden"
                  />
                </label>
                {fileError && <p className="text-xs text-red-600 mt-1">{fileError}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1A16] mb-1.5">
                  Additional Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share farewell theme, crest placement notes, or sample request..."
                  className="w-full px-4 py-2.5 text-sm tlb-input"
                />
              </div>
            </div>

            {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

            <ProgressSubmitButton
              type="submit"
              loading={submitting}
              loadingLabel="SUBMITTING QUOTATION..."
              className="w-full min-h-[52px] py-4 rounded-full tlb-btn-primary font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] disabled:opacity-60 cursor-pointer"
            >
              SUBMIT BULK QUOTATION REQUEST →
            </ProgressSubmitButton>
          </form>

          {/* Sticky Live Batch Summary Card */}
          <aside className="lg:col-span-4 tlb-surface-green p-6 sm:p-8 space-y-5 lg:sticky lg:top-20">
            <div>
              <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#D2EFE0]">
                LIVE BATCH SUMMARY
              </div>
              <h2 className="font-bauhaus uppercase text-3xl mt-1.5 text-[#FFFFFF]">
                {productCategory}
              </h2>
            </div>

            <div className="space-y-3 text-sm border-y border-[#FFFFFF]/15 py-5">
              <div className="flex justify-between gap-3">
                <span className="text-[#D2EFE0]">Allocated Quantity</span>
                <span className="font-mono tabular-nums font-semibold">{totalSizeQty} units</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#D2EFE0]">
                  {isIndicativeEstimate ? 'Indicative Base Rate' : 'Catalog Base Rate'}
                </span>
                <span className="font-mono tabular-nums">৳{baseUnit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#D2EFE0]">Est. Bulk Tier Discount</span>
                <span className="font-mono tabular-nums text-[#FFFFFF]">{estDiscount}%</span>
              </div>
              {personalizationAddOn > 0 && (
                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-[#D2EFE0]">Name / Roll Personalization</span>
                  <span className="font-mono tabular-nums">+৳{personalizationAddOn}/pc</span>
                </div>
              )}
              <div className="flex justify-between gap-3 pt-3 border-t border-[#FFFFFF]/15 text-base font-bold">
                <span>Est. Unit Price</span>
                <span className="font-mono tabular-nums">৳{estUnitBdt.toLocaleString()}</span>
              </div>
              <div className="flex justify-between gap-3 text-xs text-[#D2EFE0]">
                <span>Estimated Batch Total</span>
                <span className="font-mono tabular-nums">
                  ৳{estBatchTotalBdt.toLocaleString()}
                </span>
              </div>
              {isIndicativeEstimate && (
                <p className="text-[11px] text-[#D2EFE0]/85 leading-snug pt-1">
                  Indicative studio estimate only — final quotation is confirmed after artwork &amp;
                  fabric review.
                </p>
              )}
              <div className="flex justify-between gap-3 text-xs pt-1">
                <span className="text-[#D2EFE0]">Design Fee Status</span>
                <span className="font-mono font-semibold text-[#FFFFFF]">
                  {qualifiesFreeDesigner
                    ? 'FREE (150+ Hoodies)'
                    : designService === 'ready-made'
                      ? 'Own Artwork'
                      : 'Included in Quote'}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF]/10 p-4 space-y-2 text-xs">
              <div className="font-sugo uppercase tracking-wider text-[#D2EFE0] font-bold">
                Quick Readiness Check
              </div>
              <div className="flex justify-between">
                <span className="text-[#D2EFE0]">Institution &amp; Contact</span>
                <span className="font-mono">
                  {schoolName.trim() && contactName.trim() && contactPhone.trim()
                    ? 'Ready'
                    : 'Incomplete'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#D2EFE0]">Sizes Allocated</span>
                <span className="font-mono tabular-nums">
                  {totalSizeQty > 0 ? `${totalSizeQty} pcs` : 'Add qty'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#D2EFE0]">Target Delivery Date</span>
                <span className="font-mono">{expectedDeliveryDate || 'Select date'}</span>
              </div>
            </div>

            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#FFFFFF] hover:bg-[#E1F6EA] text-[#073D30] font-newmotor text-xs font-bold uppercase tracking-[0.06em] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Estimate on WhatsApp</span>
              </a>
            )}

            <p className="text-xs text-[#E1F6EA]/80 leading-relaxed">
              Every order goes through review, quotation, production after approval, and full
              quality inspection before delivery. Confirmed hoodie orders exceeding 150 pieces
              receive professional design services free of charge.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
};
