import React, { useEffect, useState } from 'react';
import { Check, Upload, X } from 'lucide-react';
import { CartItem, Product, SiteSettings } from '../types/domain';
import { ResilientImage } from './ResilientImage';
import { TlbStackedCrestSvg } from './TlbStackedCrestSvg';

interface ProductModalProps {
  product: Product | null;
  allProducts: Product[];
  settings: SiteSettings;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (item: CartItem) => void;
  onRequestBulkQuote: (product: Product) => void;
}

const ALLOWED_ARTWORK_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml', 'application/pdf'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  allProducts,
  settings,
  onClose,
  onSelectProduct,
  onAddToCart,
  onRequestBulkQuote,
}) => {
  const [size, setSize] = useState(product?.sizes[0] || 'M');
  const [color, setColor] = useState(product?.colors[0] || 'Forest Green / Cream');
  const [quantity, setQuantity] = useState(1);
  const [schoolName, setSchoolName] = useState('');
  const [batchName, setBatchName] = useState('');
  const [batchYear, setBatchYear] = useState('2026');
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [customText, setCustomText] = useState('');
  const [printMethod, setPrintMethod] =
    useState<CartItem['customization']['printMethod']>('Embroidery');
  const [artworkFileName, setArtworkFileName] = useState('');
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeTier = [...product.bulkTiers]
    .sort((a, b) => b.minQty - a.minQty)
    .find((t) => quantity >= t.minQty);
  const discountPct = activeTier?.discountPercent || 0;
  const personalizationExtra =
    studentName.trim() || rollNumber.trim() ? settings.personalizationFeeBdt : 0;
  const discountedBase = Math.round(product.basePriceBdt * (1 - discountPct / 100));
  const unitPriceBdt = discountedBase + personalizationExtra;

  const relatedProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_ARTWORK_TYPES.includes(file.type)) {
      setFileError('Please upload a PNG, JPG, SVG, or PDF file.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError('Artwork reference must be under 5 MB.');
      return;
    }
    setArtworkFileName(file.name);
  };

  const handleAdd = () => {
    onAddToCart({
      cartItemId: `${product.id}-${size}-${color}-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      imageUrl: product.imageUrl,
      unitPriceBdt,
      quantity: Math.max(1, quantity),
      size,
      color,
      customization: {
        schoolName: schoolName.trim(),
        batchName: batchName.trim(),
        batchYear: batchYear.trim(),
        studentName: studentName.trim(),
        rollNumber: rollNumber.trim(),
        customText: customText.trim(),
        printMethod,
        artworkFileName,
      },
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
    >
      <div className="rounded-3xl bg-[#FAF7EC] border-2 border-[#111111] shadow-[8px_8px_0px_#123D32] max-w-5xl w-full overflow-hidden my-auto">
        {/* Top Bar */}
        <div className="ink-texture text-[#F2EEDB] px-5 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between border-b-2 border-[#000000]">
          <div className="flex items-center gap-3 font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.12em] min-w-0">
            <TlbStackedCrestSvg className="w-7 h-7 shrink-0 text-[#D6B99A]" />
            <div className="truncate">
              <span>{product.category}</span>
              <span className="mx-2 text-[#777777]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#D6B99A] font-sugo text-xs">
                MOQ {product.moq} units for bulk tiers
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full border-2 border-[#F2EEDB]/40 text-[#F2EEDB] hover:bg-[#123D32] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-[#111111]/15">
          {/* Left: Product Visual & Rounded Bulk Tiers */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="aspect-[4/3] rounded-2xl border-2 border-[#111111] overflow-hidden bg-[#E7E1CC] shadow-[4px_4px_0px_#111111]">
              <ResilientImage
                src={product.imageUrl}
                alt={product.name}
                priority
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h4 className="font-sugo text-xs font-bold uppercase tracking-[0.14em] text-[#555555] mb-2.5">
                Bulk Quantity Tiers
              </h4>
              <div className="grid grid-cols-3 gap-2.5">
                {product.bulkTiers.map((tier) => (
                  <button
                    key={tier.minQty}
                    type="button"
                    onClick={() => setQuantity(tier.minQty)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      quantity >= tier.minQty
                        ? 'bg-[#123D32] text-[#F2EEDB] border-[#111111] shadow-[2px_2px_0px_#111111]'
                        : 'bg-[#F2EEDB] text-[#111111] border-[#111111]/25 hover:border-[#111111]'
                    }`}
                  >
                    <div className="font-krisha text-sm font-bold tabular-nums">
                      {tier.minQty}+ pcs
                    </div>
                    <div className="text-[11px] font-semibold tabular-nums mt-0.5">
                      {tier.discountPercent}% Off
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Purchase & Customization Module */}
          <div className="p-6 sm:p-8 max-h-[75vh] overflow-y-auto space-y-5">
            <div>
              <h2
                id="pdp-modal-title"
                className="font-kage uppercase text-2xl sm:text-3xl text-[#111111] leading-[0.98]"
              >
                {product.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#111111]/75 mt-2 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="flex items-baseline gap-3 pb-4 border-b-2 border-[#111111]/12">
              <span className="text-2xl font-bold text-[#111111] font-mono tabular-nums">
                ৳{unitPriceBdt.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-[#555555]">per unit</span>
              {discountPct > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#123D32]/15 border border-[#123D32]/30 font-sugo text-xs font-bold text-[#123D32]">
                  {discountPct}% bulk savings
                </span>
              )}
            </div>

            {/* Variants */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Size
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`px-3.5 py-1.5 rounded-xl font-sugo text-xs font-bold transition-colors cursor-pointer border-2 border-[#111111] ${
                        size === s
                          ? 'bg-[#111111] text-[#F2EEDB] shadow-[2px_2px_0px_#123D32]'
                          : 'bg-white text-[#111111] hover:bg-[#E7E1CC]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-white border-2 border-[#111111]/20 font-mono tabular-nums focus:outline-none focus:border-[#123D32]"
                />
              </div>
            </div>

            <div>
              <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                Colorway
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`px-4 py-1.5 rounded-full font-sugo text-xs font-bold transition-colors cursor-pointer border-2 border-[#111111] ${
                      color === c
                        ? 'bg-[#111111] text-[#F2EEDB] shadow-[2px_2px_0px_#123D32]'
                        : 'bg-white text-[#111111] hover:bg-[#E7E1CC]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Customization */}
            <div className="pt-4 border-t-2 border-[#111111]/12 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-krisha text-sm font-bold uppercase tracking-[0.08em] text-[#111111]">
                  Customization Specs
                </h3>
                <span className="text-[11px] font-mono text-[#555555]">
                  Name/Roll: +৳{settings.personalizationFeeBdt}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="School / Institution Name"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  maxLength={140}
                  className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Batch Name"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    maxLength={60}
                    className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                  />
                  <input
                    type="text"
                    placeholder="Year (2026)"
                    value={batchYear}
                    onChange={(e) => setBatchYear(e.target.value)}
                    maxLength={12}
                    className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Student Name (Optional)"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  maxLength={80}
                  className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                />
                <input
                  type="text"
                  placeholder="Roll / House No. (Optional)"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  maxLength={40}
                  className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={printMethod}
                  onChange={(e) =>
                    setPrintMethod(e.target.value as CartItem['customization']['printMethod'])
                  }
                  className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                >
                  <option value="Embroidery">High-Density Embroidery</option>
                  <option value="Chenille Patch">Chenille Patch</option>
                  <option value="Screen Print">Puff / Plastisol Screen Print</option>
                  <option value="DTF Print">Full-Color DTF Print</option>
                </select>
                <input
                  type="text"
                  placeholder="Custom Back Text / Motto"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  maxLength={120}
                  className="px-3.5 py-2.5 text-xs rounded-xl bg-white border border-[#111111]/20 focus:outline-none focus:border-[#123D32]"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-[#111111]/35 bg-white text-xs text-[#111111] hover:border-[#123D32] transition-colors cursor-pointer">
                  <Upload className="w-4 h-4 text-[#123D32] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {artworkFileName
                      ? `Attached: ${artworkFileName}`
                      : 'Upload crest / logo reference (PNG, JPG, SVG, PDF · max 5MB)'}
                  </span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.svg,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {fileError && <p className="text-xs text-red-600 mt-1">{fileError}</p>}
                {artworkFileName && !fileError && (
                  <p className="text-xs text-[#123D32] mt-1 inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Reference validated
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t-2 border-[#111111]/12 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer"
              >
                ADD TO BAG — ৳{(unitPriceBdt * quantity).toLocaleString()}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestBulkQuote(product);
                }}
                className="py-3.5 px-6 rounded-full bg-[#FAF7EC] text-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] font-sugo text-xs font-bold uppercase tracking-[0.1em] playful-btn cursor-pointer"
              >
                BULK QUOTE →
              </button>
            </div>
          </div>
        </div>

        {/* Related Products Strip */}
        {relatedProducts.length > 0 && (
          <div className="border-t-2 border-[#111111]/15 bg-[#F2EEDB] p-5 sm:p-6">
            <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#555555] mb-3">
              Related Pieces
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF7EC] playful-card text-left cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl border-2 border-[#111111] overflow-hidden shrink-0 bg-[#E7E1CC]">
                    <ResilientImage
                      src={rel.imageUrl}
                      alt={rel.name}
                      className="w-full h-full object-cover vintage-photo"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-krisha font-bold text-sm uppercase text-[#111111] truncate">
                      {rel.name}
                    </div>
                    <div className="font-mono text-xs text-[#123D32]">
                      ৳{rel.basePriceBdt.toLocaleString()}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
