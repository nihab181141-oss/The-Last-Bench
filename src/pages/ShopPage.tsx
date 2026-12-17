import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import {
  CatalogSkeletonGrid,
  ExpandableSearch,
  LiquidHeartButton,
  OriginDropdown,
} from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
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
  'Forest Green': '#073D30',
  'Forest Green / Cream': '#073D30',
  'Forest / Gold': '#073D30',
  'Cream / Forest': '#F2FBF6',
  'Vintage Cream': '#F2FBF6',
  'Bone Cream': '#F2FBF6',
  'Ink Black': '#0F1A16',
  'Ink Black / Bone': '#0F1A16',
  'Ink Black / Tan': '#0F1A16',
  'Ink Black / Brass': '#0F1A16',
  'Washed Black': '#2B2B2B',
  'Black / Tan': '#0F1A16',
  'Vintage Tan': '#D6B99A',
  'Vintage Tan / Black': '#D6B99A',
  'Forest Green / Gold': '#073D30',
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
    <div className="pt-8 sm:pt-10 space-y-8">
      <div className="tlb-surface-mint p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <TlbStackedCrestSvg className="w-9 h-9 shrink-0 text-[#073D30]" />
            <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              THE LAST BENCH · STOREFRONT CATALOG
            </span>
          </div>
          <h1
            className="font-bauhaus uppercase text-[#0F1A16] leading-[0.94] text-balance"
            style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4.1rem)' }}
          >
            THE CLASSICS{' '}
            <span className="font-atomic text-[#073D30] inline-block">NEVER LEAVE.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#4D5E57] max-w-2xl font-medium">
            Shop student merchandise in Bangladesh: configure single orders or unlock bulk tiers for
            school batch hoodies, custom college jackets, oversized tees, and farewell apparel.
          </p>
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
                    <ArrowUpDown className="w-3.5 h-3.5 text-[#073D30]" aria-hidden="true" />
                    <span>{sortLabels[sortMode]}</span>
                  </span>
                }
                triggerClassName="min-h-[44px] px-4 py-2 rounded-full bg-[#FFFFFF] border border-[#D4E5DC] hover:border-[#073D30]/50 font-sugo text-xs font-bold uppercase tracking-[0.06em] text-[#0F1A16] whitespace-nowrap"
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
            className="min-h-[44px] px-6 py-2.5 rounded-full font-newmotor text-xs font-bold uppercase tracking-[0.08em] tlb-btn-primary cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
          >
            BULK QUOTE →
          </a>
        </div>
      </div>

      {/* Active Campaigns */}
      {campaigns.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {campaigns.map((camp) => (
            <div
              key={camp.id}
              className="tlb-surface-green p-6 sm:p-8 flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#D2EFE0]">
                  {camp.season}
                </div>
                <div className="font-bauhaus uppercase text-2xl sm:text-3xl mt-1.5 text-[#FFFFFF]">
                  {camp.title}
                </div>
                <p className="text-xs sm:text-sm text-[#E1F6EA]/85 mt-1">{camp.description}</p>
              </div>
              {camp.discountNote && (
                <div className="font-sugo text-xs font-bold uppercase px-4 py-1.5 rounded-full border border-[#D2EFE0]/40 text-[#D2EFE0] shrink-0">
                  {camp.discountNote}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Category Filter Tabs */}
      {products.length > 0 && (
        <LayoutGroup id="tlb-shop-tabs">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              aria-pressed={selectedCategory === 'All'}
              className={`relative min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                selectedCategory === 'All'
                  ? 'text-[#FFFFFF] border-transparent'
                  : 'bg-[#FFFFFF] text-[#0F1A16] border-[#D4E5DC] hover:bg-[#E1F6EA]'
              }`}
            >
              {selectedCategory === 'All' && (
                <motion.span
                  layoutId="tlb-shop-cat-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
                  className="absolute inset-0 rounded-full bg-[#073D30]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">ALL ({products.length})</span>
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
                  className={`relative min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                    isActive
                      ? 'text-[#FFFFFF] border-transparent'
                      : 'bg-[#FFFFFF] text-[#0F1A16] border-[#D4E5DC] hover:bg-[#E1F6EA]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="tlb-shop-cat-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
                      className="absolute inset-0 rounded-full bg-[#073D30]"
                      aria-hidden="true"
                    />
                  )}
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
        <div className="tlb-card p-8 sm:p-12 space-y-7">
          <div className="text-center space-y-3">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              CUSTOM MERCHANDISE STUDIO · READY FOR ORDERS
            </div>
            <h2 className="font-bauhaus uppercase text-2xl sm:text-4xl text-[#0F1A16]">
              PICK WHAT YOU WANT TO CREATE.
            </h2>
            <p className="text-sm sm:text-base text-[#4D5E57] max-w-2xl mx-auto leading-relaxed">
              Ready-to-ship drops appear here once published. You can order any custom apparel
              below right now—submit your own artwork, hire our designers (free on 150+ confirmed
              hoodies), or adapt our studio styles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-w-3xl mx-auto">
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onGoToCustomOrder(cat)}
                className="px-4 py-3 rounded-xl border border-[#D4E5DC] bg-[#F2FBF6] hover:bg-[#E1F6EA] hover:border-[#073D30]/40 hover:text-[#073D30] text-[#0F1A16] font-sugo text-xs font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer flex items-center justify-between text-left"
              >
                <span className="truncate">{cat}</span>
                <span className="text-[#073D30] ml-2 shrink-0" aria-hidden="true">
                  →
                </span>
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
              className="min-h-[48px] px-7 py-3.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
            >
              START CUSTOM BATCH QUOTE →
            </a>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 sm:p-14 text-center tlb-card space-y-4">
          <p className="font-atomic uppercase text-2xl sm:text-3xl text-[#0F1A16]">
            NO READY ITEMS IN THIS FILTER YET.
          </p>
          <p className="text-sm text-[#4D5E57] max-w-md mx-auto">
            We still make custom {selectedCategory === 'All' ? 'merchandise' : selectedCategory} on
            request for your school, college, or batch.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-secondary font-newmotor text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              SHOW ALL PRODUCTS
            </button>
            <a
              href={routeToPath('custom-order')}
              onClick={(e) => {
                e.preventDefault();
                onGoToCustomOrder(selectedCategory !== 'All' ? selectedCategory : undefined);
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-wider cursor-pointer inline-flex items-center"
            >
              ORDER CUSTOM {selectedCategory === 'All' ? 'APPAREL' : selectedCategory.toUpperCase()} →
            </a>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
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
                className="group tlb-card tlb-card-hover p-5 flex flex-col justify-between"
              >
                <div>
                  <div
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#E1F6EA] border border-[#D4E5DC] cursor-pointer"
                  >
                    <ResilientImage
                      src={product.imageUrl}
                      alt={`${product.name} — ${product.category} by THE LAST BENCH Bangladesh`}
                      priority={idx < 3}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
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

                  <div className="pt-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4D5E57]">
                      <span className="font-sugo font-bold uppercase tracking-[0.08em] truncate">
                        {product.category}
                        {maxDiscount > 0 ? ` · Up to ${maxDiscount}% Off Bulk` : ''}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {product.colors.slice(0, 3).map((c) => (
                          <span
                            key={c}
                            title={c}
                            className="w-3 h-3 rounded-full border border-[#0F1A16]/30"
                            style={{ backgroundColor: SWATCH_COLORS[c] || '#073D30' }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left font-sugo text-lg sm:text-xl uppercase font-bold text-[#0F1A16] group-hover:text-[#073D30] transition-colors cursor-pointer min-w-0 truncate"
                      >
                        {product.name}
                      </button>
                      <span className="font-mono text-sm font-bold text-[#0F1A16] tabular-nums shrink-0">
                        ৳{product.basePriceBdt.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#4D5E57] line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#D4E5DC] flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-[#4D5E57] tabular-nums">
                    MOQ {product.moq} PCS
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="min-h-[40px] px-5 py-2 rounded-full tlb-btn-primary font-newmotor text-[11px] font-bold uppercase tracking-[0.07em] cursor-pointer whitespace-nowrap"
                  >
                    CUSTOMIZE &amp; BUY
                  </button>
                </div>
              </article>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};
