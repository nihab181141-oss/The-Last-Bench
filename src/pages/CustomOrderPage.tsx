import React, { useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { useFirebase } from '../contexts/FirebaseContext';
import { submitQuotation } from '../services/firestoreService';
import { Product, PRODUCT_CATEGORIES } from '../types/domain';

interface CustomOrderPageProps {
  preselectedProduct?: Product | null;
  products: Product[];
}

export const CustomOrderPage: React.FC<CustomOrderPageProps> = ({
  preselectedProduct,
  products,
}) => {
  const { user } = useFirebase();
  const [schoolName, setSchoolName] = useState('');
  const [schoolLocation, setSchoolLocation] = useState('');
  const [contactName, setContactName] = useState(user?.displayName || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');
  const [productCategory, setProductCategory] = useState(
    preselectedProduct?.category || 'Custom Hoodies',
  );
  const [preferredDesign, setPreferredDesign] = useState(
    preselectedProduct?.name || 'Custom School Crest + Batch Year Back Print',
  );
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

      const customizationSummary = `Batch: ${batchNameYear} | Colors: ${colorPreference} | Methods: ${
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
      <div className="border-b border-[#111111]/20 pb-7 space-y-2">
        <div className="inline-flex items-center gap-2.5">
          <TlbStackedCrestSvg className="w-10 h-10 shrink-0 text-[#123D32]" />
          <span className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
            THE LAST BENCH · BULK MERCHANDISE STUDIO
          </span>
        </div>
        <h1
          className="font-display uppercase text-[#111111] leading-[0.92]"
          style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
        >
          YOUR BATCH. YOUR RULES.
        </h1>
        <p className="text-sm text-[#111111]/75 leading-relaxed max-w-2xl">
          Configure your school, graduating batch, size distribution, and embroidery specs. Our
          studio team prepares a formal quotation and digital mockup for review.
        </p>
      </div>

      {submittedRef ? (
        <div className="rounded-3xl border border-[#111111]/15 bg-[#FAF7EC] p-8 sm:p-10 max-w-2xl space-y-5 shadow-sm">
          <TlbDeskLockupSvg className="w-36 h-auto text-[#123D32]" />
          <div className="flex items-center gap-2.5 text-[#123D32] font-heading uppercase text-xl">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <span>Quotation Request Received</span>
          </div>
          <p className="text-sm text-[#111111]/80 leading-relaxed">
            Your custom batch specification is logged with THE LAST BENCH production desk. Save your
            reference code below for mockup follow-up.
          </p>
          <div className="rounded-2xl border border-[#111111]/15 bg-white p-4 flex items-center justify-between text-sm">
            <span className="font-semibold text-[#777777]">Quotation Reference Code</span>
            <span className="font-mono font-bold text-[#111111]">{submittedRef}</span>
          </div>
          <button
            type="button"
            onClick={() => setSubmittedRef('')}
            className="px-6 py-3 rounded-full bg-[#111111] text-[#F2EEDB] hover:bg-[#123D32] font-heading text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            SUBMIT ANOTHER QUOTATION →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-6 sm:p-9 space-y-8 shadow-sm"
          >
            <div>
              <h2 className="font-heading text-lg uppercase text-[#111111] mb-4 pb-2 border-b border-[#111111]/12">
                01. INSTITUTION &amp; ORGANIZER DETAILS
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    School / College / Club Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="e.g. Dhaka Residential Model College"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111] focus:border-[#123D32] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    School Location (Area / District) *
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolLocation}
                    onChange={(e) => setSchoolLocation(e.target.value)}
                    placeholder="e.g. Mohammadpur, Dhaka"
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
              <h2 className="font-heading text-lg uppercase text-[#111111] mb-4 pb-2 border-b border-[#111111]/12">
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
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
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
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white text-[#111111]"
                  />
                </div>
              </div>

              <label className="block text-xs font-semibold text-[#111111]/80 mb-2">
                Estimated Size Distribution (Total:{' '}
                <span className="font-mono font-bold text-[#123D32]">{totalSizeQty} units</span>)
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {Object.keys(sizes).map((sz) => (
                  <div key={sz} className="p-3 rounded-2xl border border-[#111111]/15 bg-[#F2EEDB]">
                    <div className="font-heading text-xs font-bold text-[#111111] mb-1">{sz}</div>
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
                      className="w-full px-2.5 py-1.5 text-sm rounded-xl bg-white border border-[#111111]/15 font-mono tabular-nums text-[#111111]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-heading text-lg uppercase text-[#111111] pb-2 border-b border-[#111111]/12">
                03. CUSTOMIZATION &amp; DELIVERY SCHEDULE
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                    Batch Name &amp; Year *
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
                      className={`px-4 py-2 rounded-full font-heading text-xs uppercase tracking-wider transition-colors cursor-pointer border ${
                        printMethods.includes(m)
                          ? 'bg-[#111111] text-[#F2EEDB] border-[#111111]'
                          : 'bg-white text-[#111111] border-[#111111]/20 hover:border-[#111111]'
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
              className="w-full py-4 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-heading text-xs sm:text-sm uppercase tracking-[0.16em] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'SUBMITTING QUOTATION...' : 'SUBMIT BULK QUOTATION REQUEST →'}
            </button>
          </form>

          {/* Sticky Live Batch Summary Card */}
          <aside className="lg:col-span-4 ink-texture text-[#F2EEDB] rounded-3xl p-6 sm:p-8 space-y-5 lg:sticky lg:top-16 shadow-md">
            <div>
              <div className="font-heading text-xs uppercase tracking-[0.16em] text-[#D6B99A]">
                LIVE BATCH SUMMARY
              </div>
              <h3 className="font-display uppercase text-3xl mt-1">{productCategory}</h3>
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
            </div>

            <p className="text-xs text-[#F2EEDB]/75 leading-relaxed">
              Final quotes adjust based on GSM weight, embroidery stitch density, chenille patches,
              and individual personalization counts. No payment is required until your mockup is
              approved.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
};
