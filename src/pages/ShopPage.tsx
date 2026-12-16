import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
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
  'Forest Green': '#123D32',
  'Forest Green / Cream': '#123D32',
  'Forest / Gold': '#123D32',
  'Cream / Forest': '#EFE9D1',
  'Vintage Cream': '#EFE9D1',
  'Bone Cream': '#EFE9D1',
  'Ink Black': '#141414',
  'Ink Black / Bone': '#141414',
  'Ink Black / Tan': '#141414',
  'Ink Black / Brass': '#141414',
  'Washed Black': '#2B2B2B',
  'Black / Tan': '#141414',
  'Vintage Tan': '#D6B99A',
  'Vintage Tan / Black': '#D6B99A',
  'Forest Green / Gold': '#123D32',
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
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'All');
  }, [initialCategory]);

  useEffect(() => {
    setSearchQuery(initialSearch || '');
  }, [initialSearch]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="pt-6 sm:pt-10 space-y-7 sm:space-y-8">
      <div className="border-b-2 border-[#111111]/20 pb-6 sm:pb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2.5">
            <TlbStackedCrestSvg className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 text-[#123D32]" />
            <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              THE LAST BENCH · STOREFRONT CATALOG
            </span>
          </div>
          <h1
            className="font-bauhaus uppercase text-[#111111] leading-[0.92] text-balance"
            style={{ fontSize: 'clamp(2.3rem, 5.2vw, 4.4rem)' }}
          >
            THE CLASSICS{' '}
            <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-left">
              NEVER LEAVE.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-[#111111]/80 max-w-2xl font-medium">
            Shop student merchandise in Bangladesh: configure single orders or unlock bulk tiers for
            school batch hoodies, custom college jackets, oversized tees, and farewell apparel.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          {products.length > 0 && (
            <div className="relative flex-1 lg:w-64">
              <Search
                className="w-4 h-4 text-[#777777] absolute left-4 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search student merchandise products"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] pl-11 pr-4 py-2.5 text-sm rounded-full bg-[#FAF7EC] border-2 border-[#111111]/25 focus:border-[#123D32] focus:outline-none"
              />
            </div>
          )}
          <a
            href={routeToPath('custom-order')}
            onClick={(e) => {
              e.preventDefault();
              onGoToCustomOrder(selectedCategory !== 'All' ? selectedCategory : undefined);
            }}
            className="min-h-[44px] px-6 py-2.5 rounded-full font-newmotor text-xs font-bold uppercase tracking-[0.08em] bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] playful-btn cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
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
              className="ink-texture text-[#F2EEDB] rounded-3xl p-6 sm:p-8 flex items-center justify-between gap-4 border-2 border-[#000000] shadow-[4px_4px_0px_#123D32]"
            >
              <div>
                <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#D6B99A]">
                  {camp.season}
                </div>
                <div className="font-bauhaus uppercase text-2xl sm:text-3xl mt-1.5">{camp.title}</div>
                <p className="text-xs text-[#F2EEDB]/80 mt-1">{camp.description}</p>
              </div>
              {camp.discountNote && (
                <div className="font-sugo text-xs font-bold uppercase px-4 py-1.5 rounded-full border-2 border-[#D6B99A]/60 text-[#D6B99A] -rotate-2 shrink-0">
                  {camp.discountNote}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Category Filter Tabs (Shown when real products exist) */}
      {products.length > 0 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-all cursor-pointer border-2 border-[#111111] ${
              selectedCategory === 'All'
                ? 'bg-[#111111] text-[#F2EEDB] shadow-[2px_2px_0px_#123D32]'
                : 'bg-[#FAF7EC] text-[#111111] hover:bg-[#E7E1CC]'
            }`}
          >
            ALL ({products.length})
          </button>
          {PRODUCT_CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-all cursor-pointer border-2 border-[#111111] ${
                  selectedCategory === cat
                    ? 'bg-[#111111] text-[#F2EEDB] shadow-[2px_2px_0px_#123D32]'
                    : 'bg-[#FAF7EC] text-[#111111] hover:bg-[#E7E1CC]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Storefront Content: Loading / Custom Order Hub / Real Product Cards */}
      {loadingCatalog ? (
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-8 text-sm font-sugo text-[#555555]">
          Loading storefront catalog...
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 space-y-6">
          <div className="text-center space-y-3">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              CUSTOM MERCHANDISE STUDIO · READY FOR ORDERS
            </div>
            <h2 className="font-bauhaus uppercase text-2xl sm:text-4xl text-[#111111]">
              PICK WHAT YOU WANT TO CREATE.
            </h2>
            <p className="text-sm text-[#111111]/80 max-w-2xl mx-auto leading-relaxed">
              Ready-to-ship drops appear here once published. You can order any custom apparel
              below right now—submit your own artwork, hire our designers (free on 150+ confirmed
              hoodies), or adapt our studio styles.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-3xl mx-auto">
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onGoToCustomOrder(cat)}
                className="px-4 py-2.5 rounded-full border-2 border-[#111111] bg-[#F2EEDB] hover:bg-[#123D32] hover:text-[#F2EEDB] font-sugo text-xs font-bold uppercase tracking-[0.07em] transition-colors cursor-pointer"
              >
                {cat} →
              </button>
            ))}
          </div>

          <div className="text-center pt-1">
            <a
              href={routeToPath('custom-order')}
              onClick={(e) => {
                e.preventDefault();
                onGoToCustomOrder();
              }}
              className="min-h-[48px] px-7 py-3.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
            >
              START CUSTOM BATCH QUOTE →
            </a>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 sm:p-14 text-center rounded-3xl bg-[#FAF7EC] playful-card space-y-4">
          <p className="font-atomic uppercase text-2xl sm:text-3xl text-[#111111]">
            NO READY ITEMS IN THIS FILTER YET.
          </p>
          <p className="text-sm text-[#111111]/75 max-w-md mx-auto">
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
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#111111] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-wider playful-btn cursor-pointer"
            >
              SHOW ALL PRODUCTS
            </button>
            <a
              href={routeToPath('custom-order')}
              onClick={(e) => {
                e.preventDefault();
                onGoToCustomOrder(selectedCategory !== 'All' ? selectedCategory : undefined);
              }}
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-wider playful-btn cursor-pointer inline-flex items-center"
            >
              ORDER CUSTOM {selectedCategory === 'All' ? 'APPAREL' : selectedCategory.toUpperCase()} →
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filtered.map((product, idx) => {
            const maxDiscount = product.bulkTiers.reduce(
              (max, t) => Math.max(max, t.discountPercent),
              0,
            );
            return (
              <article
                key={product.id}
                className="group rounded-3xl bg-[#FAF7EC] playful-card p-4 sm:p-5 flex flex-col justify-between"
              >
                <div>
                  <div
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#E7E1CC] border-2 border-[#111111] cursor-pointer"
                  >
                    <ResilientImage
                      src={product.imageUrl}
                      alt={`${product.name} — ${product.category} by THE LAST BENCH Bangladesh`}
                      priority={idx < 3}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                    {maxDiscount > 0 && (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#123D32] text-[#F2EEDB] border border-[#111111] font-ethnocentric text-[9px] uppercase tracking-wider -rotate-2">
                        Up to {maxDiscount}% Off Bulk
                      </span>
                    )}
                  </div>

                  <div className="pt-4 px-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sugo text-xs font-bold uppercase tracking-[0.12em] text-[#555555] truncate">
                        {product.category}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {product.colors.slice(0, 3).map((c) => (
                          <span
                            key={c}
                            title={c}
                            className="w-3.5 h-3.5 rounded-full border-2 border-[#111111]"
                            style={{ backgroundColor: SWATCH_COLORS[c] || '#123D32' }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left font-sugo text-lg sm:text-xl uppercase font-bold text-[#111111] group-hover:text-[#123D32] transition-colors cursor-pointer min-w-0 truncate"
                      >
                        {product.name}
                      </button>
                      <span className="font-mono text-sm font-bold text-[#111111] tabular-nums shrink-0">
                        ৳{product.basePriceBdt.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-[#111111]/75 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 px-1 border-t-2 border-[#111111]/12 flex items-center justify-between gap-3">
                  <span className="font-sugo text-xs font-bold text-[#555555]">
                    MOQ {product.moq} PCS
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="min-h-[40px] px-5 py-2 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-[11px] font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer whitespace-nowrap"
                  >
                    CUSTOMIZE &amp; BUY
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
