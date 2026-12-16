import React, { useEffect, useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { useFirebase } from '../contexts/FirebaseContext';
import { submitQuotation } from '../services/firestoreService';
import { Product, PRODUCT_CATEGORIES } from '../types/domain';

interface CustomOrderPageProps {
  preselectedProduct?: Product | null;
  preselectedCategory?: string;
  products: Product[];
}

export const CustomOrderPage: React.FC<CustomOrderPageProps> = ({
  preselectedProduct,
  preselectedCategory,
  products,
}) => {
  const { user } = useFirebase();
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
  const baseUnit = matchedProduct?.basePriceBdt ?? null;
  const activeTier = matchedProduct
    ? [...matchedProduct.bulkTiers]
        .sort((a, b) => b.minQty - a.minQty)
        .find((t) => totalSizeQty >= t.minQty)
    : undefined;
  const estDiscount = activeTier?.discountPercent || 0;
  const estUnitBdt = baseUnit !== null ? Math.round(baseUnit * (1 - estDiscount / 100)) : null;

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
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit quotation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-8 sm:pt-10 space-y-8">
      <div className="border-b-2 border-[#111111]/20 pb-7 space-y-2.5">
        <div className="inline-flex items-center gap-2.5">
          <TlbStackedCrestSvg className="w-10 h-10 shrink-0 text-[#123D32]" />
          <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
            THE LAST BENCH · CUSTOM MERCHANDISE STUDIO
          </span>
        </div>
        <h1
          className="font-atomic uppercase text-[#111111] leading-[0.94]"
          style={{ fontSize: 'clamp(2.4rem, 5.2vw, 4.4rem)' }}
        >
          YOUR IDEA.{' '}
          <span className="font-bauhaus text-[#123D32] inline-block -rotate-1 origin-left">
            YOUR MERCH.
          </span>
        </h1>
        <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed max-w-2xl font-medium">
          Share your design ideas, choose your product, quantity, fabric, and customization options.
          Our team reviews your requirements, provides a quotation, and runs quality inspection
          before delivery. Confirmed hoodie orders over 150 pieces include free professional design.
        </p>

        {/* Quick 5-Step Process Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3">
          {[
            { num: '1', label: 'Share Idea & Refs' },
            { num: '2', label: 'Pick Specs & Sizes' },
            { num: '3', label: 'Get Studio Quote' },
            { num: '4', label: 'Approve Production' },
            { num: '5', label: 'QC & Delivery' },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-2xl border-2 border-[#111111]/20 bg-[#FAF7EC] px-3 py-2 flex items-center gap-2 text-xs"
            >
              <span className="w-5 h-5 rounded-full bg-[#123D32] text-[#F2EEDB] font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                {step.num}
              </span>
              <span className="font-sugo font-bold uppercase text-[#111111] truncate">
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {submittedRef ? (
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-8 sm:p-10 max-w-2xl space-y-5">
          <TlbDeskLockupSvg className="w-36 h-auto text-[#123D32]" />
          <div className="flex items-center gap-2.5 text-[#123D32] font-bauhaus uppercase text-2xl">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <span>Quotation Request Received</span>
          </div>
          <p className="text-sm text-[#111111]/80 leading-relaxed">
            Your custom batch specification is logged with THE LAST BENCH production desk. Save your
            reference code below for mockup follow-up.
          </p>
          <div className="rounded-2xl border-2 border-[#111111] bg-[#F2EEDB] p-4 flex items-center justify-between text-sm">
            <span className="font-sugo font-bold text-[#555555]">Quotation Reference Code</span>
            <span className="font-mono font-bold text-[#111111]">{submittedRef}</span>
          </div>
          <button
            type="button"
            onClick={() => setSubmittedRef('')}
            className="px-6 py-3 rounded-full bg-[#111111] text-[#F2EEDB] hover:bg-[#123D32] font-newmotor text-xs font-bold uppercase tracking-wider playful-btn cursor-pointer"
          >
            SUBMIT ANOTHER QUOTATION →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-9 space-y-8"
          >
            <div>
              <h2 className="font-bauhaus text-xl sm:text-2xl uppercase text-[#111111] mb-4 pb-2 border-b-2 border-[#111111]/15">
                01. INSTITUTION &amp; ORGANIZER DETAILS
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    School / College / University / Club / Org Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="e.g. BUET CSE, Dhaka Medical College, or School Name"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111] focus:border-[#123D32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Campus / Institution Location (Area &amp; City) *
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolLocation}
                    onChange={(e) => setSchoolLocation(e.target.value)}
                    placeholder="e.g. Shahbagh, Dhaka"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111] focus:border-[#123D32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Contact Person Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111] focus:border-[#123D32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+8801..."
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111] focus:border-[#123D32] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111] focus:border-[#123D32] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-bauhaus text-xl sm:text-2xl uppercase text-[#111111] mb-4 pb-2 border-b-2 border-[#111111]/15">
                02. MERCHANDISE CATEGORY &amp; SIZE DISTRIBUTION
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Product Category *
                  </label>
                  <select
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111]"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Preferred Design / Style *
                  </label>
                  <input
                    type="text"
                    required
                    value={preferredDesign}
                    onChange={(e) => setPreferredDesign(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/20 bg-white text-[#111111]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <label className="block text-xs font-semibold text-[#111111]/80">
                  Estimated Size Distribution (Total:{' '}
                  <span className="font-mono font-bold text-[#123D32]">{totalSizeQty} units</span>)
                </label>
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
                      className="px-2.5 py-1 rounded-full border border-[#111111]/30 bg-[#F2EEDB] hover:bg-[#123D32] hover:text-[#F2EEDB] font-sugo text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {Object.keys(sizes).map((sz) => (
                  <div key={sz} className="p-3 rounded-2xl border-2 border-[#111111]/20 bg-[#F2EEDB]">
                    <div className="font-sugo text-xs font-bold text-[#111111] mb-1">{sz}</div>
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
                      className="w-full px-2.5 py-1.5 text-sm rounded-xl bg-white border border-[#111111]/20 font-mono tabular-nums text-[#111111]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-bauhaus text-xl sm:text-2xl uppercase text-[#111111] pb-2 border-b-2 border-[#111111]/15">
                03. DESIGN SERVICES, FABRIC &amp; CUSTOMIZATION
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#111111]/80 mb-2">
                  Choose Your Design Service Option *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
                      className={`p-3.5 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                        designService === opt.id
                          ? 'border-[#123D32] bg-[#123D32] text-[#F2EEDB] shadow-[2px_2px_0px_#111111]'
                          : 'border-[#111111]/20 bg-white text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      <div className="font-sugo uppercase text-sm font-bold">{opt.title}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          designService === opt.id ? 'text-[#D6B99A]' : 'text-[#555555]'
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
                  className={`rounded-2xl border-2 p-4 text-xs leading-relaxed ${
                    qualifiesFreeDesigner
                      ? 'border-[#123D32] bg-[#123D32] text-[#F2EEDB]'
                      : 'border-[#111111]/25 bg-[#F2EEDB] text-[#111111]/85'
                  }`}
                >
                  {qualifiesFreeDesigner ? (
                    <>
                      <span className="font-bold uppercase tracking-wider text-[#D6B99A]">
                        Free Designer Offer Unlocked:
                      </span>{' '}
                      Your hoodie order ({totalSizeQty} pcs) exceeds 150 pieces—professional design
                      services are provided free of charge once confirmed, with no separate designer
                      fee.
                    </>
                  ) : (
                    <>
                      <span className="font-bold uppercase tracking-wider text-[#123D32]">
                        Free Designer Offer:
                      </span>{' '}
                      Confirmed hoodie orders exceeding 150 pieces include professional design
                      services free of charge ({151 - totalSizeQty} more pieces to qualify).
                    </>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Fabric Preference *
                  </label>
                  <select
                    value={fabricPreference}
                    onChange={(e) => setFabricPreference(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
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
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Batch / Department / Event Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={batchNameYear}
                    onChange={(e) => setBatchNameYear(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Color Preferences *
                  </label>
                  <input
                    type="text"
                    required
                    value={colorPreference}
                    onChange={(e) => setColorPreference(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111]/80 mb-2">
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
                      className={`px-4 py-2 rounded-full font-sugo text-xs sm:text-sm font-bold uppercase tracking-wider transition-all cursor-pointer border-2 border-[#111111] ${
                        printMethods.includes(m)
                          ? 'bg-[#111111] text-[#F2EEDB] shadow-[2px_2px_0px_#123D32]'
                          : 'bg-white text-[#111111] hover:bg-[#E7E1CC]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#111111] cursor-pointer">
                <input
                  type="checkbox"
                  checked={individualNames}
                  onChange={(e) => setIndividualNames(e.target.checked)}
                  className="accent-[#123D32]"
                />
                <span>Include individual student names / roll numbers on garments</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Expected Delivery Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Ambassador Referral Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    placeholder="e.g. TLB-XXXXX"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white font-mono uppercase text-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2.5 px-4 py-3.5 rounded-2xl border border-dashed border-[#111111]/30 bg-white text-xs text-[#111111]/80 cursor-pointer hover:border-[#123D32]">
                  <Upload className="w-4 h-4 text-[#123D32] shrink-0" aria-hidden="true" />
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
                <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                  Additional Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share farewell theme, crest placement notes, or sample request..."
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                />
              </div>
            </div>

            {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] playful-btn disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'SUBMITTING QUOTATION...' : 'SUBMIT BULK QUOTATION REQUEST →'}
            </button>
          </form>

          {/* Sticky Live Batch Summary Card */}
          <aside className="lg:col-span-4 ink-texture text-[#F2EEDB] rounded-3xl p-6 sm:p-8 space-y-5 lg:sticky lg:top-16 border-2 border-[#000000] shadow-[6px_6px_0px_#123D32]">
            <div>
              <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#D6B99A]">
                LIVE BATCH SUMMARY
              </div>
              <h2 className="font-bauhaus uppercase text-3xl mt-1.5">{productCategory}</h2>
            </div>

            <div className="space-y-3 text-sm border-y border-white/20 py-5">
              <div className="flex justify-between gap-3">
                <span className="text-[#F2EEDB]/70">Allocated Quantity</span>
                <span className="font-mono tabular-nums font-semibold">{totalSizeQty} units</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#F2EEDB]/70">Catalog Base Rate</span>
                <span className="font-mono tabular-nums">
                  {baseUnit !== null ? `৳${baseUnit.toLocaleString()}` : 'Custom Studio Quote'}
                </span>
              </div>
              {baseUnit !== null && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#F2EEDB]/70">Estimated Tier Discount</span>
                  <span className="font-mono tabular-nums text-[#D6B99A]">{estDiscount}%</span>
                </div>
              )}
              <div className="flex justify-between gap-3 pt-3 border-t border-white/20 text-base font-bold">
                <span>Est. Unit Price</span>
                <span className="font-mono tabular-nums">
                  {estUnitBdt !== null ? `৳${estUnitBdt.toLocaleString()}` : 'Quoted After Review'}
                </span>
              </div>
              {estUnitBdt !== null && (
                <div className="flex justify-between gap-3 text-xs text-[#F2EEDB]/70">
                  <span>Estimated Batch Total</span>
                  <span className="font-mono tabular-nums">
                    ৳{(estUnitBdt * totalSizeQty).toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-3 text-xs">
                <span className="text-[#F2EEDB]/70">Design Fee Status</span>
                <span className="font-mono font-semibold text-[#D6B99A]">
                  {qualifiesFreeDesigner
                    ? 'FREE (150+ Hoodies)'
                    : designService === 'ready-made'
                      ? 'Own Artwork'
                      : 'Included in Quote'}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-3.5 space-y-1.5 text-xs">
              <div className="font-sugo uppercase tracking-wider text-[#D6B99A] font-bold">
                Quick Readiness Check
              </div>
              <div className="flex justify-between">
                <span className="text-[#F2EEDB]/75">Institution &amp; Contact</span>
                <span className="font-mono">
                  {schoolName.trim() && contactName.trim() && contactPhone.trim()
                    ? 'Ready'
                    : 'Incomplete'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F2EEDB]/75">Sizes Allocated</span>
                <span className="font-mono">{totalSizeQty > 0 ? `${totalSizeQty} pcs` : 'Add qty'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F2EEDB]/75">Target Delivery Date</span>
                <span className="font-mono">{expectedDeliveryDate || 'Select date'}</span>
              </div>
            </div>

            <p className="text-xs text-[#F2EEDB]/75 leading-relaxed">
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
