import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  BadgePercent,
  CheckCircle2,
  Filter,
  Flame,
  Layers,
  Package,
  Scissors,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import {
  CatalogSkeletonGrid,
  ExpandableSearch,
  LiquidHeartButton,
  OriginDropdown,
} from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { BRAND_IMAGES, CATEGORY_IMAGES } from '../data/foundingCatalog';
import { useSavedProducts } from '../hooks/useSavedProducts';
import { routeToPath } from '../lib/seo';
import { Campaign, Product, PRODUCT_CATEGORIES } from '../types/domain';

interface ShopPageProps {
  products: Product[];
  loadingCatalog?: boolean;
  campaigns: Campaign[];
  initialCategory?: string;
  initialSearch?: string;
  onSelectProduct: (product: Product) => void;
  onGoToCustomOrder: (category?: string) => void;
}

const SWATCH_COLORS: Record<string, string> = {
  'Forest Green': '#063D30',
  'Forest Green / Cream': '#063D30',
  'Forest / Gold': '#063D30',
  'Cream / Forest': '#FFFFFF',
  'Vintage Cream': '#FFFFFF',
  'Bone Cream': '#FFFFFF',
  'Ink Black': '#001F19',
  'Ink Black / Bone': '#001F19',
  'Ink Black / Tan': '#001F19',
  'Ink Black / Brass': '#001F19',
  'Washed Black': '#2B2B2B',
  'Black / Tan': '#001F19',
  'Vintage Tan': '#D6B99A',
  'Vintage Tan / Black': '#D6B99A',
  'Forest Green / Gold': '#063D30',
};

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  loadingCatalog = false,
  campaigns,
  initialCategory = 'All',
  initialSearch = '',
  onSelectProduct,
  onGoToCustomOrder,
}) => {
  const { isSaved, toggleSaved } = useSavedProducts();
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortMode, setSortMode] = useState<'featured' | 'price-asc' | 'price-desc' | 'moq-asc'>(
    'featured',
  );

  useEffect(() => {
    setSelectedCategory(initialCategory || 'All');
  }, [initialCategory]);

  useEffect(() => {
    setSearchQuery(initialSearch || '');
  }, [initialSearch]);

  const filtered = useMemo(() => {
    const base = products.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
    if (sortMode === 'price-asc') {
      return [...base].sort((a, b) => a.basePriceBdt - b.basePriceBdt);
    }
    if (sortMode === 'price-desc') {
      return [...base].sort((a, b) => b.basePriceBdt - a.basePriceBdt);
    }
    if (sortMode === 'moq-asc') {
      return [...base].sort((a, b) => a.moq - b.moq);
    }
    return base;
  }, [products, selectedCategory, searchQuery, sortMode]);

  const sortLabels: Record<typeof sortMode, string> = {
    featured: 'Sort: Featured',
    'price-asc': 'Price: Low–High',
    'price-desc': 'Price: High–Low',
    'moq-asc': 'MOQ: Lowest',
  };

  return (
    <div className="w-full bg-[#FFFFFF]">
      {/* Full-Bleed Photographic Midnight Masthead */}
      <section className="relative w-full bg-[#001F19] text-[#FFFFFF] overflow-hidden border-b border-[#C8F34A]/15">
        <ResilientImage
          src={BRAND_IMAGES.clothingBoutique}
          alt="THE LAST BENCH apparel studio rack"
          priority
          className="absolute inset-0 w-full h-full object-cover opacity-28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#001F19] via-[#001F19]/88 to-[#001F19]/62"
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <TlbDeskLockupSvg variant="dark" className="w-28 sm:w-32 h-auto" />
            <span className="tlb-eyebrow-dark">
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              The Last Bench · Storefront Catalog
            </span>
            <h1
              className="font-serif font-medium text-[#FFFFFF] leading-[1.03] tracking-[-0.03em] text-balance"
              style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.75rem)' }}
            >
              The classics{' '}
              <span className="font-editorial-italic text-[#C8F34A]">never leave.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#D3E5DC] max-w-2xl leading-relaxed">
              Shop student merchandise in Bangladesh: configure single orders or unlock bulk tiers for
              school batch hoodies, custom college jackets, oversized tees, and farewell apparel.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              {[
                { icon: ShieldCheck, label: 'QC Inspected' },
                { icon: Sparkles, label: 'Free Design 150+' },
                { icon: Truck, label: 'All Bangladesh' },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#063D30]/80 border border-[#A5C99A]/25 text-[11px] font-heading font-semibold text-[#F5F4DC]">
                  <Icon className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
            {products.length > 0 && (
              <>
                <ExpandableSearch
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search hoodies, jackets..."
                  ariaLabel="Search student merchandise products"
                />
                <OriginDropdown
                  align="right"
                  ariaLabel="Sort storefront products"
                  triggerLabel={
                    <span className="inline-flex items-center gap-1.5">
                      <ArrowUpDown className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                      <span>{sortLabels[sortMode]}</span>
                    </span>
                  }
                  triggerClassName="min-h-[44px] px-4 py-2 rounded-[3px] bg-[#FFFFFF] border border-[#D9DFCE] hover:border-[#C8F34A] font-heading text-xs font-semibold uppercase tracking-[0.12em] text-[#001F19] whitespace-nowrap"
                  items={[
                    {
                      id: 'featured',
                      label: 'Featured Drops',
                      active: sortMode === 'featured',
                      onSelect: () => setSortMode('featured'),
                    },
                    {
                      id: 'price-asc',
                      label: 'Price: Low to High',
                      active: sortMode === 'price-asc',
                      onSelect: () => setSortMode('price-asc'),
                    },
                    {
                      id: 'price-desc',
                      label: 'Price: High to Low',
                      active: sortMode === 'price-desc',
                      onSelect: () => setSortMode('price-desc'),
                    },
                    {
                      id: 'moq-asc',
                      label: 'Lowest Bulk MOQ',
                      active: sortMode === 'moq-asc',
                      onSelect: () => setSortMode('moq-asc'),
                    },
                  ]}
                />
              </>
            )}
            <a
              href={routeToPath('custom-order')}
              onClick={(e) => {
                e.preventDefault();
                onGoToCustomOrder(selectedCategory !== 'All' ? selectedCategory : undefined);
              }}
              className="min-h-[46px] px-6 py-2.5 text-[11px] tlb-btn-primary cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-2"
            >
              <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bulk Quote</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Active Campaigns */}
      {campaigns.length > 0 && (
        <section className="w-full bg-[#F5F4DC] border-b border-[#D9DFCE]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {campaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="tlb-card-dark p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="tlb-icon-box-lime">
                      <Flame className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8F34A]">
                        {camp.season}
                      </div>
                      <div className="font-serif font-medium text-2xl sm:text-3xl mt-1 text-[#FFFFFF]">
                        {camp.title}
                      </div>
                      <p className="text-xs sm:text-sm text-[#D3E5DC] mt-1.5 leading-relaxed">
                        {camp.description}
                      </p>
                    </div>
                  </div>
                  {camp.discountNote && (
                    <div className="inline-flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-[0.14em] px-4 py-2 rounded-full bg-[#C8F34A]/14 border border-[#C8F34A]/45 text-[#C8F34A] shrink-0 self-start sm:self-center">
                      <BadgePercent className="w-3.5 h-3.5" aria-hidden="true" />
                      {camp.discountNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Catalog Band */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-10">
        {/* Category Filter Tabs */}
        {products.length > 0 && (
          <LayoutGroup id="tlb-shop-tabs">
            <div className="flex items-center gap-2 overflow-x-auto pb-3 border-b border-[#D9DFCE]">
              <span className="hidden sm:inline-flex items-center gap-1.5 pr-2 font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-[#43544B] shrink-0">
                <Filter className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
                Filter
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                aria-pressed={selectedCategory === 'All'}
                className={`relative min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-heading text-[11px] font-bold uppercase tracking-[0.11em] whitespace-nowrap shrink-0 transition-colors cursor-pointer border inline-flex items-center gap-1.5 ${
                  selectedCategory === 'All'
                    ? 'text-[#C8F34A] border-transparent'
                    : 'bg-[#FFFFFF] text-[#001F19] border-[#D9DFCE] hover:bg-[#F5F4DC]'
                }`}
              >
                {selectedCategory === 'All' && (
                  <motion.span
                    layoutId="tlb-shop-cat-tab"
                    transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
                    className="absolute inset-0 rounded-full bg-[#001F19] shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <Layers className="relative z-10 w-3 h-3" aria-hidden="true" />
                <span className="relative z-10">All ({products.length})</span>
              </button>
              {PRODUCT_CATEGORIES.map((cat) => {
                const count = products.filter((p) => p.category === cat).length;
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={isActive}
                    className={`relative min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-heading text-[11px] font-bold uppercase tracking-[0.11em] whitespace-nowrap shrink-0 transition-colors cursor-pointer border inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'text-[#C8F34A] border-transparent'
                        : 'bg-[#FFFFFF] text-[#001F19] border-[#D9DFCE] hover:bg-[#F5F4DC]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="tlb-shop-cat-tab"
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
                        className="absolute inset-0 rounded-full bg-[#001F19] shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <Tag className="relative z-10 w-3 h-3" aria-hidden="true" />
                    <span className="relative z-10">
                      {cat} ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        )}

        {/* Storefront Content */}
        {loadingCatalog ? (
          <CatalogSkeletonGrid count={6} />
        ) : products.length === 0 ? (
          <div className="space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3.5">
              <div className="font-heading text-[11px] font-semibold uppercase tracking-[0.22em] text-[#063D30]">
                Custom Merchandise Studio · Ready for Orders
              </div>
              <h2 className="font-serif font-medium text-3xl sm:text-5xl text-[#001F19] leading-[1.06] tracking-[-0.02em]">
                Pick what you want to{' '}
                <span className="font-editorial-italic text-[#063D30]">create.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
                Ready-to-ship drops appear here once published. You can order any custom apparel
                below right now—submit your own artwork, hire our designers (free on 150+ confirmed
                hoodies), or adapt our studio styles.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {PRODUCT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onGoToCustomOrder(cat)}
                  className="group text-left rounded-[6px] overflow-hidden border border-[#D9DFCE] bg-[#FFFFFF] hover:border-[#063D30] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F4DC]">
                    <ResilientImage
                      src={CATEGORY_IMAGES[cat] || BRAND_IMAGES.batchHoodie}
                      alt={`${cat} by THE LAST BENCH`}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#001F19]/55 via-transparent to-transparent"
                    />
                  </div>
                  <div className="px-5 py-4 flex items-center justify-between gap-3">
                    <span className="font-serif font-medium text-xl text-[#001F19] group-hover:text-[#063D30] transition-colors">
                      {cat}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-[#063D30] shrink-0 group-hover:translate-x-1 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>

            <div className="text-center pt-2">
              <a
                href={routeToPath('custom-order')}
                onClick={(e) => {
                  e.preventDefault();
                  onGoToCustomOrder();
                }}
                className="min-h-[48px] px-8 py-3.5 rounded-[3px] tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-2"
              >
                <span>Start Custom Batch Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[6px] overflow-hidden border border-[#D9DFCE] bg-[#F5F4DC]">
            <div className="lg:col-span-5 relative min-h-[260px]">
              <ResilientImage
                src={
                  (selectedCategory !== 'All' && CATEGORY_IMAGES[selectedCategory]) ||
                  BRAND_IMAGES.apparelStudio
                }
                alt="THE LAST BENCH custom studio garments"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-4">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#063D30]">
                Custom Production Available
              </div>
              <h2 className="font-serif font-medium text-3xl sm:text-4xl text-[#001F19] leading-[1.08]">
                No ready items in this{' '}
                <span className="font-editorial-italic text-[#063D30]">filter yet.</span>
              </h2>
              <p className="text-sm text-[#43544B] max-w-md leading-relaxed">
                We still make custom {selectedCategory === 'All' ? 'merchandise' : selectedCategory}{' '}
                on request for your school, college, or batch.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="min-h-[44px] px-6 py-2.5 rounded-[3px] tlb-btn-secondary font-heading text-[11px] font-semibold uppercase tracking-[0.15em] cursor-pointer"
                >
                  Show All Products
                </button>
                <a
                  href={routeToPath('custom-order')}
                  onClick={(e) => {
                    e.preventDefault();
                    onGoToCustomOrder(selectedCategory !== 'All' ? selectedCategory : undefined);
                  }}
                  className="min-h-[44px] px-6 py-2.5 rounded-[3px] tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.15em] cursor-pointer inline-flex items-center gap-2"
                >
                  <span>
                    Order Custom {selectedCategory === 'All' ? 'Apparel' : selectedCategory}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            {filtered.map((product, idx) => {
              const maxDiscount = product.bulkTiers.reduce(
                (max, t) => Math.max(max, t.discountPercent),
                0,
              );
              const saved = isSaved(product.id);
              return (
                <article
                  key={product.id}
                  className="group tlb-card-lux flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div
                      onClick={() => onSelectProduct(product)}
                      className="relative aspect-[4/3] overflow-hidden bg-[#F5F4DC] cursor-pointer"
                    >
                      <ResilientImage
                        src={product.imageUrl}
                        alt={`${product.name} — ${product.category} by THE LAST BENCH Bangladesh`}
                        priority={idx < 3}
                        className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700"
                      />
                      {maxDiscount > 0 && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#001F19]/85 text-[#C8F34A] text-[10px] font-heading font-bold uppercase tracking-[0.12em] backdrop-blur-sm">
                          <BadgePercent className="w-3 h-3" aria-hidden="true" />
                          Up to {maxDiscount}% Off
                        </span>
                      )}
                      <div className="absolute top-3 right-3 z-10">
                        <LiquidHeartButton
                          saved={saved}
                          label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                          onToggle={(e) => {
                            e.stopPropagation();
                            toggleSaved(product.id);
                          }}
                        />
                      </div>
                    </div>

                    <div className="p-6 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#43544B]">
                        <span className="inline-flex items-center gap-1.5 font-heading font-bold uppercase tracking-[0.12em] truncate text-[#063D30]">
                          <Shirt className="w-3.5 h-3.5 text-[#39B96B] shrink-0" aria-hidden="true" />
                          {product.category}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {product.colors.slice(0, 3).map((c) => (
                            <span
                              key={c}
                              title={c}
                              className="w-3 h-3 rounded-full border border-[#001F19]/25"
                              style={{ backgroundColor: SWATCH_COLORS[c] || '#063D30' }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-baseline justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left font-serif font-medium text-2xl text-[#001F19] group-hover:text-[#063D30] transition-colors cursor-pointer min-w-0 truncate"
                        >
                          {product.name}
                        </button>
                        <span className="font-mono text-sm font-bold text-[#001F19] tabular-nums shrink-0">
                          ৳{product.basePriceBdt.toLocaleString()}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#43544B] line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-[#D9DFCE] bg-[#FAF9EC] flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#063D30] uppercase tracking-[0.04em]">
                      <Package className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
                      MOQ {product.moq}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-5 py-2 tlb-btn-dark text-[10px] uppercase cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                      <span>Customize &amp; Buy</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </motion.div>
        )}
      </section>

      {/* Bottom Editorial Studio Callout */}
      <section className="w-full bg-[#063D30] text-[#FFFFFF] border-t border-[#C8F34A]/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="tlb-eyebrow-dark">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Bespoke Batch Production
            </span>
            <h2 className="font-serif font-medium text-3xl sm:text-5xl text-[#FFFFFF] leading-[1.06] tracking-[-0.03em]">
              Need a custom run for your{' '}
              <span className="font-editorial-italic text-[#C8F34A]">entire batch?</span>
            </h2>
            <p className="text-sm sm:text-base text-[#D3E5DC] max-w-xl leading-relaxed">
              Submit your artwork, hire our studio designers, or adapt an existing silhouette.
              Confirmed hoodie orders exceeding 150 pieces include free professional design.
            </p>
            <div className="pt-2">
              <a
                href={routeToPath('custom-order')}
                onClick={(e) => {
                  e.preventDefault();
                  onGoToCustomOrder();
                }}
                className="min-h-[48px] px-7 py-3 tlb-btn-primary text-[11px] inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Request Custom Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[4/3] rounded-[6px] overflow-hidden border border-[#FFFFFF]/15">
              <ResilientImage
                src={BRAND_IMAGES.heroCampus}
                alt="THE LAST BENCH students wearing batch hoodies"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] rounded-[6px] overflow-hidden border border-[#FFFFFF]/15">
              <ResilientImage
                src={BRAND_IMAGES.atelierCraft}
                alt="Garment craft and tailoring studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
