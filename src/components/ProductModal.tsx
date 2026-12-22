import React, { useEffect, useState } from 'react';
import { Check, Layers, Package, Palette, Ruler, ShoppingBag, Sparkles, Tag, Upload, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useSavedProducts } from '../hooks/useSavedProducts';
import { CartItem, Product, SiteSettings } from '../types/domain';
import { LiquidHeartButton } from './motion/PremiumInteractions';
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
  onOpenSizeChart?: (category?: string) => void;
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
  onOpenSizeChart,
}) => {
  const { isSaved, toggleSaved } = useSavedProducts();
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#02120C]/72 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
        className="rounded-[24px] bg-[#FFFFFF] border border-[#D9DFCE] shadow-[0_28px_70px_-15px_rgba(0,31,25,0.55)] max-w-5xl w-full max-h-[92dvh] flex flex-col overflow-hidden"
      >
        {/* Top Bar */}
        <div className="bg-[#001F19] tlb-bg-grid-dark text-[#FFFFFF] px-5 sm:px-7 py-4 flex items-center justify-between border-b border-[#C8F34A]/18">
          <div className="flex items-center gap-3.5 font-heading text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] min-w-0">
            <TlbStackedCrestSvg className="w-12 h-12 shrink-0" />
            <div className="truncate flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                {product.category}
              </span>
              <span className="text-[#C8F34A]/50" aria-hidden="true">·</span>
              <span className="text-[#C8F34A] inline-flex items-center gap-1 font-mono">
                <Package className="w-3.5 h-3.5" aria-hidden="true" />
                MOQ {product.moq} pcs
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <LiquidHeartButton
              saved={isSaved(product.id)}
              onToggle={() => toggleSaved(product.id)}
              label={isSaved(product.id) ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] border border-[#FFFFFF]/22 bg-[#FFFFFF]/6 text-[#FFFFFF] hover:border-[#C8F34A] hover:text-[#C8F34A] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#D9DFCE]">
          {/* Left: Product Visual & Bulk Tiers */}
          <div className="p-5 sm:p-8 flex flex-col justify-between gap-5">
            <div className="aspect-[4/3] rounded-[18px] border border-[#D9DFCE] overflow-hidden bg-[#F5F4DC]">
              <ResilientImage
                src={product.imageUrl}
                alt={product.name}
                priority
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h4 className="inline-flex items-center gap-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#43544B] mb-2.5">
                <Layers className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                <span>Bulk Quantity Tiers</span>
              </h4>
              <div className="grid grid-cols-3 gap-2.5">
                {product.bulkTiers.map((tier) => (
                  <button
                    key={tier.minQty}
                    type="button"
                    onClick={() => setQuantity(tier.minQty)}
                    className={`p-3 rounded-[14px] border text-left transition-colors cursor-pointer ${
                      quantity >= tier.minQty
                        ? 'bg-[#001F19] text-[#FFFFFF] border-[#001F19]'
                        : 'bg-[#F5F4DC] text-[#001F19] border-[#D9DFCE] hover:border-[#001F19]/55'
                    }`}
                  >
                    <div className="font-sugo text-sm font-bold tabular-nums">
                      {tier.minQty}+ pcs
                    </div>
                    <div
                      className={`text-[11px] font-semibold tabular-nums mt-0.5 ${
                        quantity >= tier.minQty ? 'text-[#C8F34A]' : 'text-[#43544B]'
                      }`}
                    >
                      {tier.discountPercent}% Off
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Purchase & Customization Module */}
          <div className="p-5 sm:p-8 space-y-5">
            <div>
              <h2
                id="pdp-modal-title"
                className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.06]"
              >
                {product.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#43544B] mt-2 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="flex items-baseline gap-3 pb-4 border-b border-[#D9DFCE]">
              <span className="text-2xl font-bold text-[#001F19] font-mono tabular-nums">
                ৳{unitPriceBdt.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-[#43544B]">per unit</span>
              {discountPct > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#F5F4DC] border border-[#A5C99A] font-sugo text-xs font-bold text-[#063D30]">
                  {discountPct}% bulk savings
                </span>
              )}
            </div>

            {/* Variants */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#001F19]">
                    Size
                  </label>
                  {onOpenSizeChart && (
                    <button
                      type="button"
                      onClick={() => onOpenSizeChart(product.category)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#063D30] hover:underline underline-offset-2 cursor-pointer"
                    >
                      <Ruler className="w-3 h-3" aria-hidden="true" />
                      <span>Size Chart</span>
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`min-w-[40px] min-h-[38px] px-3 py-1.5 rounded-[10px] font-sugo text-xs font-bold transition-colors cursor-pointer border ${
                        size === s
                          ? 'bg-[#001F19] text-[#C8F34A] border-[#001F19]'
                          : 'bg-[#FFFFFF] text-[#001F19] border-[#D9DFCE] hover:bg-[#F5F4DC] hover:border-[#001F19]/45'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#001F19] mb-1.5">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3.5 py-2 text-sm tlb-input font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="inline-flex items-center gap-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-[#001F19] mb-1.5">
                <Palette className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                <span>Colorway</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`px-4 py-1.5 rounded-full font-sugo text-xs font-bold transition-colors cursor-pointer border ${
                      color === c
                        ? 'bg-[#001F19] text-[#C8F34A] border-[#001F19]'
                        : 'bg-[#FFFFFF] text-[#001F19] border-[#D9DFCE] hover:bg-[#F5F4DC] hover:border-[#001F19]/45'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Customization */}
            <div className="pt-4 border-t border-[#D9DFCE] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-[#001F19]">
                  <Sparkles className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                  <span>Customization Specs</span>
                </h3>
                <span className="text-[11px] font-mono text-[#43544B]">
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
                  className="px-3.5 py-2.5 text-xs tlb-input"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Batch Name"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    maxLength={60}
                    className="px-3.5 py-2.5 text-xs tlb-input"
                  />
                  <input
                    type="text"
                    placeholder="Year (2026)"
                    value={batchYear}
                    onChange={(e) => setBatchYear(e.target.value)}
                    maxLength={12}
                    className="px-3.5 py-2.5 text-xs tlb-input"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Student Name (Optional)"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  maxLength={80}
                  className="px-3.5 py-2.5 text-xs tlb-input"
                />
                <input
                  type="text"
                  placeholder="Roll / House No. (Optional)"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  maxLength={40}
                  className="px-3.5 py-2.5 text-xs tlb-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={printMethod}
                  onChange={(e) =>
                    setPrintMethod(e.target.value as CartItem['customization']['printMethod'])
                  }
                  className="px-3.5 py-2.5 text-xs tlb-input"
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
                  className="px-3.5 py-2.5 text-xs tlb-input"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] border border-dashed border-[#063D30]/35 bg-[#FFFFFF] text-xs text-[#001F19] hover:border-[#063D30] transition-colors cursor-pointer">
                  <Upload className="w-4 h-4 text-[#063D30] shrink-0" aria-hidden="true" />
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
                  <p className="text-xs text-[#063D30] mt-1 inline-flex items-center gap-1 font-medium">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Reference validated
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#D9DFCE] flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Add to Bag — ৳{(unitPriceBdt * quantity).toLocaleString()}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestBulkQuote(product);
                }}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 tlb-btn-secondary font-heading text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                <Package className="w-4 h-4" aria-hidden="true" />
                <span>Bulk Quote</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Products Strip */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-[#D9DFCE] bg-[#F5F4DC] p-5 sm:p-6">
            <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#063D30] mb-3">
              Related Pieces
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="flex items-center gap-3 p-3 rounded-[16px] bg-[#FFFFFF] border border-[#D9DFCE] hover:border-[#063D30]/40 transition-colors text-left cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-[10px] border border-[#D9DFCE] overflow-hidden shrink-0 bg-[#F5F4DC]">
                    <ResilientImage
                      src={rel.imageUrl}
                      alt={rel.name}
                      className="w-full h-full object-cover vintage-photo"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-sugo font-bold text-sm uppercase text-[#001F19] truncate">
                      {rel.name}
                    </div>
                    <div className="font-mono text-xs text-[#063D30] font-semibold">
                      ৳{rel.basePriceBdt.toLocaleString()}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        </div>
      </motion.div>
    </motion.div>
  );
};
