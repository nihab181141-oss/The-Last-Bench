import React, { useEffect, useState } from 'react';
import { Boxes, Coins, Image as ImageIcon, Layers, Package, Plus, Save, Tag, Trash2, Wallet, X } from 'lucide-react';
import { motion } from 'motion/react';
import { BulkTier, Product, PRODUCT_CATEGORIES, ProductCost } from '../../types/domain';
import { ProgressSubmitButton, SquashToggle } from '../motion/PremiumInteractions';
import { ResilientImage } from '../ResilientImage';
import { TlbDeskLockupSvg } from '../TlbDeskLockupSvg';

interface ProductEditModalProps {
  product: Product | null;
  cost?: ProductCost;
  onClose: () => void;
  onSave: (product: Product, cost: ProductCost) => Promise<void>;
}

function parseList(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const ProductEditModal: React.FC<ProductEditModalProps> = ({
  product,
  cost,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(product?.name || '');
  const [slug, setSlug] = useState(product?.slug || '');
  const [category, setCategory] = useState(product?.category || 'Custom Hoodies');
  const [description, setDescription] = useState(product?.description || '');
  const [basePriceBdt, setBasePriceBdt] = useState(product?.basePriceBdt ?? 0);
  const [moq, setMoq] = useState(product?.moq ?? 20);
  const [stockCount, setStockCount] = useState(product?.stockCount ?? 0);
  const [imageUrl, setImageUrl] = useState(product?.imageUrl || '');
  const [sizesInput, setSizesInput] = useState((product?.sizes || []).join(', '));
  const [colorsInput, setColorsInput] = useState((product?.colors || []).join(', '));
  const [fieldsInput, setFieldsInput] = useState((product?.customizationFields || []).join(', '));
  const [bulkTiers, setBulkTiers] = useState<BulkTier[]>(product?.bulkTiers || []);
  const [featured, setFeatured] = useState(Boolean(product?.featured));
  const [published, setPublished] = useState(Boolean(product?.published));

  const [mfgCost, setMfgCost] = useState(cost?.manufacturingCostBdt ?? 0);
  const [pkgCost, setPkgCost] = useState(cost?.packagingCostBdt ?? 0);
  const [delCost, setDelCost] = useState(cost?.deliveryCostBdt ?? 0);
  const [designCost, setDesignCost] = useState(cost?.designCostBdt ?? 0);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!product) return;
    setName(product.name);
    setSlug(product.slug);
    setCategory(product.category);
    setDescription(product.description);
    setBasePriceBdt(product.basePriceBdt);
    setMoq(product.moq);
    setStockCount(product.stockCount);
    setImageUrl(product.imageUrl);
    setSizesInput(product.sizes.join(', '));
    setColorsInput(product.colors.join(', '));
    setFieldsInput(product.customizationFields.join(', '));
    setBulkTiers(product.bulkTiers.map((t) => ({ ...t })));
    setFeatured(product.featured);
    setPublished(product.published);
    setMfgCost(cost?.manufacturingCostBdt ?? 0);
    setPkgCost(cost?.packagingCostBdt ?? 0);
    setDelCost(cost?.deliveryCostBdt ?? 0);
    setDesignCost(cost?.designCostBdt ?? 0);
    setErrorMsg('');
  }, [product, cost]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const totalUnitCost =
    (Number(mfgCost) || 0) +
    (Number(pkgCost) || 0) +
    (Number(delCost) || 0) +
    (Number(designCost) || 0);
  const marginBdt = (Number(basePriceBdt) || 0) - totalUnitCost;
  const marginPct = basePriceBdt > 0 ? Math.round((marginBdt / basePriceBdt) * 100) : 0;

  const handleAddTier = () => {
    if (bulkTiers.length >= 6) return;
    const nextQty =
      bulkTiers.length > 0 ? Math.max(...bulkTiers.map((t) => t.minQty)) + 25 : 20;
    setBulkTiers((prev) => [...prev, { minQty: nextQty, discountPercent: 5 }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim()) {
      setErrorMsg('Product name is required.');
      return;
    }

    const sizes = parseList(sizesInput);
    const colors = parseList(colorsInput);
    const customizationFields = parseList(fieldsInput);
    const cleanTiers = bulkTiers
      .filter((t) => t.minQty > 0 && t.discountPercent >= 0 && t.discountPercent <= 80)
      .sort((a, b) => a.minQty - b.minQty);

    const nextProduct: Product = {
      ...product,
      name: name.trim(),
      slug:
        slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') ||
        name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category,
      description: description.trim(),
      basePriceBdt: Math.max(0, Number(basePriceBdt) || 0),
      moq: Math.max(1, Math.round(Number(moq) || 1)),
      stockCount: Math.max(0, Math.round(Number(stockCount) || 0)),
      imageUrl: imageUrl.trim(),
      sizes: sizes.length > 0 ? sizes : ['S', 'M', 'L', 'XL'],
      colors: colors.length > 0 ? colors : ['Forest Green'],
      customizationFields,
      bulkTiers: cleanTiers,
      featured,
      published,
    };

    const nextCost: ProductCost = {
      productId: product.id,
      manufacturingCostBdt: Math.max(0, Number(mfgCost) || 0),
      packagingCostBdt: Math.max(0, Number(pkgCost) || 0),
      deliveryCostBdt: Math.max(0, Number(delCost) || 0),
      designCostBdt: Math.max(0, Number(designCost) || 0),
    };

    setSaving(true);
    try {
      await onSave(nextProduct, nextCost);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save product changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="tlb-no-print fixed inset-0 z-[70] bg-[#001F19]/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tlb-edit-product-title"
    >
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-[24px] bg-[#FFFFFF] border border-[#D9DFCE] shadow-[0_28px_70px_-18px_rgba(0,31,25,0.5)] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-[#001F19] tlb-bg-grid-dark text-[#FFFFFF] px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0 border-b border-[#C8F34A]/18">
          <div className="flex items-center gap-4 min-w-0">
            <TlbDeskLockupSvg variant="dark" className="w-20 sm:w-24 h-auto shrink-0" />
            <div className="min-w-0">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C8F34A] inline-flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Product SKU</span>
              </div>
              <h2
                id="tlb-edit-product-title"
                className="font-serif font-medium text-xl sm:text-2xl leading-tight truncate"
              >
                {product.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] border border-[#FFFFFF]/25 bg-[#FFFFFF]/6 text-[#FFFFFF] hover:bg-[#C8F34A] hover:text-[#001F19] hover:border-[#C8F34A] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
          {/* Core details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#001F19] mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 tlb-input text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#001F19] mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 tlb-input text-xs"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#001F19] mb-1">URL Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3.5 py-2.5 tlb-input font-mono text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#001F19] mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 tlb-input text-xs leading-relaxed"
              />
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-[#D9DFCE]">
            <div>
              <label className="inline-flex items-center gap-1.5 font-semibold text-[#001F19] mb-1">
                <Wallet className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                Base Price (BDT)
              </label>
              <input
                type="number"
                min={0}
                value={basePriceBdt}
                onChange={(e) => setBasePriceBdt(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 tlb-input font-mono tabular-nums text-xs"
              />
            </div>
            <div>
              <label className="inline-flex items-center gap-1.5 font-semibold text-[#001F19] mb-1">
                <Tag className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                MOQ (pcs)
              </label>
              <input
                type="number"
                min={1}
                value={moq}
                onChange={(e) => setMoq(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 tlb-input font-mono tabular-nums text-xs"
              />
            </div>
            <div>
              <label className="inline-flex items-center gap-1.5 font-semibold text-[#001F19] mb-1">
                <Boxes className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                Stock Count
              </label>
              <input
                type="number"
                min={0}
                value={stockCount}
                onChange={(e) => setStockCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 tlb-input font-mono tabular-nums text-xs"
              />
            </div>
          </div>

          {/* Image URL with preview */}
          <div className="pt-4 border-t border-[#D9DFCE] grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-start">
            <div className="sm:col-span-9">
              <label className="inline-flex items-center gap-1.5 font-semibold text-[#001F19] mb-1">
                <ImageIcon className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                Product Image URL
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or /assets/..."
                className="w-full px-3.5 py-2.5 tlb-input text-xs"
              />
              <p className="text-[11px] text-[#43544B] mt-1">
                Paste a hosted HTTPS image URL or a path inside /public/assets/.
              </p>
            </div>
            <div className="sm:col-span-3">
              <div className="aspect-[4/3] rounded-xl border border-[#D9DFCE] overflow-hidden bg-[#F5F4DC]">
                <ResilientImage
                  src={imageUrl}
                  alt={name || 'Product preview'}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Variants */}
          <div className="pt-4 border-t border-[#D9DFCE] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-[#001F19] mb-1">
                Sizes (comma-separated)
              </label>
              <input
                type="text"
                value={sizesInput}
                onChange={(e) => setSizesInput(e.target.value)}
                placeholder="XS, S, M, L, XL, XXL"
                className="w-full px-3.5 py-2.5 tlb-input text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#001F19] mb-1">
                Colorways (comma-separated)
              </label>
              <input
                type="text"
                value={colorsInput}
                onChange={(e) => setColorsInput(e.target.value)}
                placeholder="Forest Green, Charcoal Black, Cream"
                className="w-full px-3.5 py-2.5 tlb-input text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#001F19] mb-1">
                Customization Fields (comma-separated)
              </label>
              <input
                type="text"
                value={fieldsInput}
                onChange={(e) => setFieldsInput(e.target.value)}
                placeholder="School Name, Batch Year, Embroidery"
                className="w-full px-3.5 py-2.5 tlb-input text-xs"
              />
            </div>
          </div>

          {/* Bulk Tiers */}
          <div className="pt-4 border-t border-[#D9DFCE] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#001F19]">
                <Layers className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                Bulk Discount Tiers
              </span>
              <button
                type="button"
                onClick={handleAddTier}
                disabled={bulkTiers.length >= 6}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 tlb-btn-secondary text-[10px] font-heading font-semibold uppercase tracking-[0.12em] cursor-pointer disabled:opacity-45"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                Add Tier
              </button>
            </div>
            {bulkTiers.length === 0 ? (
              <p className="text-[11px] text-[#43544B]">No bulk discount tiers configured.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {bulkTiers.map((tier, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2.5 rounded-xl border border-[#D9DFCE] bg-[#FFFFFF]"
                  >
                    <input
                      type="number"
                      min={1}
                      aria-label="Minimum quantity"
                      value={tier.minQty}
                      onChange={(e) =>
                        setBulkTiers((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, minQty: Number(e.target.value) } : item,
                          ),
                        )
                      }
                      className="w-20 px-2.5 py-1.5 tlb-input font-mono tabular-nums text-xs"
                    />
                    <span className="text-[11px] text-[#43544B]">pcs →</span>
                    <input
                      type="number"
                      min={0}
                      max={80}
                      aria-label="Discount percent"
                      value={tier.discountPercent}
                      onChange={(e) =>
                        setBulkTiers((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, discountPercent: Number(e.target.value) } : item,
                          ),
                        )
                      }
                      className="w-16 px-2.5 py-1.5 tlb-input font-mono tabular-nums text-xs"
                    />
                    <span className="text-[11px] text-[#43544B]">% off</span>
                    <button
                      type="button"
                      onClick={() => setBulkTiers((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove tier"
                      className="ml-auto p-1.5 rounded-full text-[#43544B] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Unit Costing */}
          <div className="pt-4 border-t border-[#D9DFCE] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#001F19]">
                <Coins className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                Unit Cost Breakdown (Internal)
              </span>
              <span
                className={`font-mono text-[11px] font-bold px-3 py-1 rounded-full ${
                  marginBdt >= 0
                    ? 'bg-[#001F19] text-[#C8F34A]'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                Est. Unit Margin: ৳{marginBdt.toLocaleString()} ({marginPct}%)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-[#43544B] mb-1">Manufacturing</label>
                <input
                  type="number"
                  min={0}
                  value={mfgCost}
                  onChange={(e) => setMfgCost(Number(e.target.value))}
                  className="w-full px-3 py-2 tlb-input font-mono tabular-nums text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#43544B] mb-1">Packaging</label>
                <input
                  type="number"
                  min={0}
                  value={pkgCost}
                  onChange={(e) => setPkgCost(Number(e.target.value))}
                  className="w-full px-3 py-2 tlb-input font-mono tabular-nums text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#43544B] mb-1">Delivery</label>
                <input
                  type="number"
                  min={0}
                  value={delCost}
                  onChange={(e) => setDelCost(Number(e.target.value))}
                  className="w-full px-3 py-2 tlb-input font-mono tabular-nums text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#43544B] mb-1">Design</label>
                <input
                  type="number"
                  min={0}
                  value={designCost}
                  onChange={(e) => setDesignCost(Number(e.target.value))}
                  className="w-full px-3 py-2 tlb-input font-mono tabular-nums text-xs"
                />
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="pt-4 border-t border-[#D9DFCE] flex flex-wrap gap-6">
            <div className="flex items-center gap-2.5">
              <SquashToggle
                id="edit-prod-published"
                size="sm"
                checked={published}
                onChange={setPublished}
                label="Published on storefront"
              />
              <label htmlFor="edit-prod-published" className="font-semibold text-[#001F19] cursor-pointer">
                Published on Storefront
              </label>
            </div>
            <div className="flex items-center gap-2.5">
              <SquashToggle
                id="edit-prod-featured"
                size="sm"
                checked={featured}
                onChange={setFeatured}
                label="Featured on home page"
              />
              <label htmlFor="edit-prod-featured" className="font-semibold text-[#001F19] cursor-pointer">
                Featured Highlight
              </label>
            </div>
          </div>

          {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-[#D9DFCE] bg-[#F5F4DC] flex flex-wrap items-center justify-end gap-2.5 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 tlb-btn-secondary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cancel</span>
          </button>
          <ProgressSubmitButton
            type="submit"
            loading={saving}
            loadingLabel="Saving Changes..."
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.14em] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Product Changes</span>
          </ProgressSubmitButton>
        </div>
      </motion.form>
    </motion.div>
  );
};
