import React, { useEffect, useState } from 'react';
import { Check, Ruler, Upload, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 bg-[#0F1A16]/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
        className="rounded-[24px] bg-[#FFFFFF] border border-[#D4E5DC] shadow-[0_24px_60px_-15px_rgba(7,61,48,0.28)] max-w-5xl w-full max-h-[92dvh] flex flex-col overflow-hidden"
      >
        {/* Top Bar */}
        <div className="bg-[#073D30] text-[#FFFFFF] px-5 sm:px-7 py-4 flex items-center justify-between border-b border-[#063227]">
          <div className="flex items-center gap-3 font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.12em] min-w-0">
            <TlbStackedCrestSvg className="w-7 h-7 shrink-0 text-[#D2EFE0]" />
            <div className="truncate">
              <span>{product.category}</span>
              <span className="mx-2 text-[#D2EFE0]/50" aria-hidden="true">
                ·
              </span>
              <span className="text-[#D2EFE0] font-sugo text-xs">
                MOQ {product.moq} units for bulk tiers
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
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full border border-[#FFFFFF]/25 text-[#FFFFFF] hover:bg-[#0B5241] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#D4E5DC]">
          {/* Left: Product Visual & Bulk Tiers */}
          <div className="p-5 sm:p-8 flex flex-col justify-between gap-5">
            <div className="aspect-[4/3] rounded-[18px] border border-[#D4E5DC] overflow-hidden bg-[#E1F6EA]">
              <ResilientImage
                src={product.imageUrl}
                alt={product.name}
                priority
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h4 className="font-sugo text-xs font-bold uppercase tracking-[0.14em] text-[#4D5E57] mb-2.5">
                Bulk Quantity Tiers
              </h4>
              <div className="grid grid-cols-3 gap-2.5">
                {product.bulkTiers.map((tier) => (
                  <button
                    key={tier.minQty}
                    type="button"
                    onClick={() => setQuantity(tier.minQty)}
                    className={`p-3 rounded-[14px] border text-left transition-colors cursor-pointer ${
                      quantity >= tier.minQty
                        ? 'bg-[#073D30] text-[#FFFFFF] border-[#073D30]'
                        : 'bg-[#F2FBF6] text-[#0F1A16] border-[#D4E5DC] hover:border-[#073D30]/45'
                    }`}
                  >
                    <div className="font-sugo text-sm font-bold tabular-nums">
                      {tier.minQty}+ pcs
                    </div>
                    <div
                      className={`text-[11px] font-semibold tabular-nums mt-0.5 ${
                        quantity >= tier.minQty ? 'text-[#D2EFE0]' : 'text-[#4D5E57]'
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
                className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#0F1A16] leading-[0.98]"
              >
                {product.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#4D5E57] mt-2 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="flex items-baseline gap-3 pb-4 border-b border-[#D4E5DC]">
              <span className="text-2xl font-bold text-[#0F1A16] font-mono tabular-nums">
                ৳{unitPriceBdt.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-[#4D5E57]">per unit</span>
              {discountPct > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#E1F6EA] border border-[#D2EFE0] font-sugo text-xs font-bold text-[#073D30]">
                  {discountPct}% bulk savings
                </span>
              )}
            </div>

            {/* Variants */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#0F1A16]">
                    Size
                  </label>
                  {onOpenSizeChart && (
                    <button
                      type="button"
                      onClick={() => onOpenSizeChart(product.category)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#073D30] hover:underline underline-offset-2 cursor-pointer"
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
                          ? 'bg-[#073D30] text-[#FFFFFF] border-[#073D30]'
                          : 'bg-[#FFFFFF] text-[#0F1A16] border-[#D4E5DC] hover:bg-[#E1F6EA] hover:border-[#073D30]/40'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#0F1A16] mb-1.5">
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
              <label className="block font-sugo text-xs font-bold uppercase tracking-wider text-[#0F1A16] mb-1.5">
                Colorway
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`px-4 py-1.5 rounded-full font-sugo text-xs font-bold transition-colors cursor-pointer border ${
                      color === c
                        ? 'bg-[#073D30] text-[#FFFFFF] border-[#073D30]'
                        : 'bg-[#FFFFFF] text-[#0F1A16] border-[#D4E5DC] hover:bg-[#E1F6EA] hover:border-[#073D30]/40'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Customization */}
            <div className="pt-4 border-t border-[#D4E5DC] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-sugo text-sm font-bold uppercase tracking-[0.08em] text-[#0F1A16]">
                  Customization Specs
                </h3>
                <span className="text-[11px] font-mono text-[#4D5E57]">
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
                <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] border border-dashed border-[#073D30]/35 bg-[#FFFFFF] text-xs text-[#0F1A16] hover:border-[#073D30] transition-colors cursor-pointer">
                  <Upload className="w-4 h-4 text-[#073D30] shrink-0" aria-hidden="true" />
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
                  <p className="text-xs text-[#073D30] mt-1 inline-flex items-center gap-1 font-medium">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Reference validated
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#D4E5DC] flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 py-3.5 px-6 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
              >
                ADD TO BAG — ৳{(unitPriceBdt * quantity).toLocaleString()}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestBulkQuote(product);
                }}
                className="py-3.5 px-6 rounded-full tlb-btn-secondary font-sugo text-xs font-bold uppercase tracking-[0.1em] cursor-pointer"
              >
                BULK QUOTE →
              </button>
            </div>
          </div>
        </div>

        {/* Related Products Strip */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-[#D4E5DC] bg-[#E1F6EA] p-5 sm:p-6">
            <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#4D5E57] mb-3">
              Related Pieces
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="flex items-center gap-3 p-3 rounded-[16px] bg-[#FFFFFF] border border-[#D4E5DC] hover:border-[#073D30]/40 transition-colors text-left cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-[10px] border border-[#D4E5DC] overflow-hidden shrink-0 bg-[#E1F6EA]">
                    <ResilientImage
                      src={rel.imageUrl}
                      alt={rel.name}
                      className="w-full h-full object-cover vintage-photo"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-sugo font-bold text-sm uppercase text-[#0F1A16] truncate">
                      {rel.name}
                    </div>
                    <div className="font-mono text-xs text-[#073D30] font-semibold">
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
