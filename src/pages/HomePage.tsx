import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AppRoute } from '../components/Layout';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { BRAND_IMAGES, TLB_COLLECTIONS } from '../data/foundingCatalog';
import { submitReviewForModeration } from '../services/firestoreService';
import { Product, Review, SiteSettings } from '../types/domain';

interface HomePageProps {
  products: Product[];
  reviews: Review[];
  settings: SiteSettings;
  onNavigate: (route: AppRoute) => void;
  onNavigateWithCategory: (category: string) => void;
  onSelectProduct: (product: Product) => void;
}

const HOME_FILTER_TABS = [
  'All',
  'Custom Hoodies',
  'Varsity Jackets',
  'School T-Shirts',
  'Farewell Merchandise',
  'Custom Accessories',
  'Gift Boxes',
];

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

export const HomePage: React.FC<HomePageProps> = ({
  products,
  reviews,
  settings,
  onNavigate,
  onNavigateWithCategory,
  onSelectProduct,
}) => {
  const [activeTab, setActiveTab] = useState<string>('All');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState('');
  const [revSchool, setRevSchool] = useState('');
  const [revQuote, setRevQuote] = useState('');
  const [revSent, setRevSent] = useState(false);

  const displayedProducts = useMemo(() => {
    const list =
      activeTab === 'All' ? products : products.filter((p) => p.category === activeTab);
    return list.slice(0, 6);
  }, [products, activeTab]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revSchool.trim() || !revQuote.trim()) return;
    await submitReviewForModeration({
      authorName: revName,
      roleSchool: revSchool,
      rating: 5,
      quote: revQuote,
    });
    setRevSent(true);
    setRevName('');
    setRevSchool('');
    setRevQuote('');
  };

  return (
    <div className="space-y-16 sm:space-y-20 pt-8 sm:pt-10">
      {/* =====================================================================
          HERO SECTION — DUNK-DWELL Two-Column Composition + Rounded Panels
      ===================================================================== */}
      <section className="space-y-8 sm:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Oversized Bold Condensed Black Typography */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2.5 text-[#123D32]">
              <TlbStackedCrestSvg className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 text-[#123D32]" />
              <span className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
                THE LAST BENCH · OFFICIAL STORE
              </span>
            </div>
            <h1
              className="font-display uppercase text-[#111111] leading-[0.9] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(3.3rem, 7.2vw, 6.2rem)' }}
            >
              SCHOOL DAYS.
              <br />
              FOREVER.
            </h1>
          </div>

          {/* Right Column: Supporting Copy + Forest-Green Rounded CTA */}
          <div className="lg:col-span-6 space-y-5 lg:pl-6">
            <p className="text-sm sm:text-base text-[#111111]/85 leading-relaxed max-w-xl">
              From the last bench to lifelong memories. Discover premium merchandise made for your
              batch, your crew, and every unforgettable moment.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="w-full py-4 px-7 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-heading text-xs sm:text-sm uppercase tracking-[0.18em] flex items-center justify-center gap-3 shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              <span>EXPLORE COLLECTIONS</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Two Large Side-by-Side Rounded Lifestyle Photography Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <button
            type="button"
            onClick={() => onNavigateWithCategory('Custom Hoodies')}
            className="group relative aspect-[16/11] rounded-3xl overflow-hidden border border-[#111111]/20 bg-[#E6E0CA] shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer text-left"
          >
            <ResilientImage
              src={BRAND_IMAGES.heroCampus}
              alt="Group of students wearing oversized hoodies in authentic school environment"
              className="w-full h-full object-cover vintage-photo group-hover:scale-[1.04] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/70 via-transparent to-transparent" />
            <div className="absolute top-4 left-4 w-10 h-10 rounded-2xl bg-[#F2EEDB]/92 p-1.5 shadow-sm">
              <TlbStackedCrestSvg className="w-full h-full text-[#123D32]" />
            </div>
            <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-3 text-[#F2EEDB]">
              <div>
                <div className="font-heading text-[11px] uppercase tracking-[0.16em] text-[#D6B99A]">
                  420 GSM Heavy Fleece
                </div>
                <div className="font-display uppercase text-2xl sm:text-3xl leading-none mt-1">
                  OVERSIZED BATCH HOODIES
                </div>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#F2EEDB] text-[#111111] flex items-center justify-center shrink-0 group-hover:bg-[#123D32] group-hover:text-[#F2EEDB] transition-colors">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateWithCategory('Varsity Jackets')}
            className="group relative aspect-[16/11] rounded-3xl overflow-hidden border border-[#111111]/20 bg-[#E6E0CA] shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer text-left"
          >
            <ResilientImage
              src={BRAND_IMAGES.varsityJacket}
              alt="Student wearing THE LAST BENCH varsity jacket in vintage editorial composition"
              className="w-full h-full object-cover vintage-photo group-hover:scale-[1.04] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/70 via-transparent to-transparent" />
            <div className="absolute top-4 left-4 w-10 h-10 rounded-2xl bg-[#F2EEDB]/92 p-1.5 shadow-sm">
              <TlbStackedCrestSvg className="w-full h-full text-[#123D32]" />
            </div>
            <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-3 text-[#F2EEDB]">
              <div>
                <div className="font-heading text-[11px] uppercase tracking-[0.16em] text-[#D6B99A]">
                  Melton &amp; Chenille Craft
                </div>
                <div className="font-display uppercase text-2xl sm:text-3xl leading-none mt-1">
                  HERITAGE VARSITY JACKETS
                </div>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#F2EEDB] text-[#111111] flex items-center justify-center shrink-0 group-hover:bg-[#123D32] group-hover:text-[#F2EEDB] transition-colors">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* =====================================================================
          SECTION A — COLLECTIONS: FIND YOUR CREW. FIND YOUR STYLE.
      ===================================================================== */}
      <section className="border-t border-[#111111]/20 pt-10 sm:pt-12 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
              01 / COLLECTIONS
            </div>
            <h2
              className="font-display uppercase text-[#111111] leading-[0.94] mt-1"
              style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.8rem)' }}
            >
              FIND YOUR CREW. FIND YOUR STYLE.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="px-6 py-2.5 rounded-full border border-[#111111]/30 hover:bg-[#111111] hover:text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer self-start sm:self-auto"
          >
            VIEW ALL COLLECTIONS →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-5 sm:gap-6">
          {TLB_COLLECTIONS.map((col, idx) => {
            const spanClass =
              idx < 2 ? 'md:col-span-3 aspect-[16/10]' : 'md:col-span-2 aspect-[4/3]';
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => onNavigateWithCategory(col.categoryFilter)}
                className={`${spanClass} group relative rounded-3xl overflow-hidden border border-[#111111]/20 bg-[#111111] text-left shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer`}
              >
                <ResilientImage
                  src={col.imageUrl}
                  alt={col.name}
                  className="w-full h-full object-cover vintage-photo opacity-85 group-hover:scale-[1.05] group-hover:opacity-100 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/80 via-[#000000]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-3">
                  <div>
                    <div className="font-heading text-[11px] uppercase tracking-[0.16em] text-[#D6B99A]">
                      {col.subtitle}
                    </div>
                    <h3 className="font-display uppercase text-2xl sm:text-3xl text-[#F2EEDB] mt-1 leading-none">
                      {col.name}
                    </h3>
                  </div>
                  <span className="w-10 h-10 rounded-full bg-[#123D32] text-[#F2EEDB] flex items-center justify-center shrink-0 group-hover:bg-[#F2EEDB] group-hover:text-[#111111] transition-colors">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION B — FEATURED PRODUCTS: THE CLASSICS NEVER LEAVE.
      ===================================================================== */}
      <section className="border-t border-[#111111]/20 pt-10 sm:pt-12 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
              02 / FEATURED MERCHANDISE
            </div>
            <h2
              className="font-display uppercase text-[#111111] leading-[0.94] mt-1"
              style={{ fontSize: 'clamp(2.2rem, 4.6vw, 3.8rem)' }}
            >
              THE CLASSICS NEVER LEAVE.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="px-6 py-2.5 rounded-full border border-[#111111]/30 hover:bg-[#111111] hover:text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer self-start lg:self-auto"
          >
            SHOP ALL ({products.length}) →
          </button>
        </div>

        {/* Rounded Category Filter Tabs */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {HOME_FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-full font-heading text-xs uppercase tracking-[0.12em] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-[#111111] text-[#F2EEDB] shadow-xs'
                  : 'bg-[#FAF7EC] text-[#111111]/80 border border-[#111111]/15 hover:border-[#111111]'
              }`}
            >
              {tab === 'All' ? 'ALL CLASSICS' : tab}
            </button>
          ))}
        </div>

        {/* Rounded Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {displayedProducts.map((product) => {
            const maxDiscount = product.bulkTiers.reduce(
              (max, t) => Math.max(max, t.discountPercent),
              0,
            );
            return (
              <article
                key={product.id}
                className="group rounded-3xl bg-[#FAF7EC] border border-[#111111]/12 p-4 sm:p-5 flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
              >
                <div>
                  <div
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#E7E1CC] cursor-pointer"
                  >
                    <ResilientImage
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover vintage-photo group-hover:scale-[1.04] transition-transform duration-500"
                    />
                    {maxDiscount > 0 && (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#123D32] text-[#F2EEDB] font-heading text-[10px] uppercase tracking-wider">
                        Up to {maxDiscount}% Off Bulk
                      </span>
                    )}
                  </div>

                  <div className="pt-4 px-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-[11px] uppercase tracking-[0.14em] text-[#777777]">
                        {product.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {product.colors.slice(0, 3).map((c) => (
                          <span
                            key={c}
                            title={c}
                            className="w-3 h-3 rounded-full border border-[#111111]/25"
                            style={{ backgroundColor: SWATCH_COLORS[c] || '#123D32' }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left font-heading text-lg uppercase font-semibold text-[#111111] group-hover:text-[#123D32] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <span className="font-mono text-sm font-bold text-[#111111] tabular-nums shrink-0">
                        ৳{product.basePriceBdt.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-[#111111]/70 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 px-1 border-t border-[#111111]/10 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[#777777]">MOQ {product.moq} PCS</span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="px-5 py-2 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    CUSTOMIZE &amp; BUY
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION C — BRAND STORY: EVERY LAST BENCH HAS A STORY.
      ===================================================================== */}
      <section className="border-t border-[#111111]/20 pt-10 sm:pt-12">
        <div className="rounded-3xl border border-[#111111]/15 bg-[#FAF7EC] p-6 sm:p-10 lg:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#E7E1CC]">
              <ResilientImage
                src={BRAND_IMAGES.atelierCraft}
                alt="THE LAST BENCH embroidery studio and garment craftsmanship"
                className="w-full h-full object-cover vintage-photo"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <TlbDeskLockupSvg className="w-36 sm:w-44 h-auto text-[#123D32]" />
            <div className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
              03 / BRAND STORY
            </div>
            <h2
              className="font-display uppercase text-[#111111] leading-[0.94]"
              style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)' }}
            >
              EVERY LAST BENCH HAS A STORY.
            </h2>
            <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed">
              The best friendships, inside jokes, shared lunches, and defining school memories
              rarely happen in the front row—they belong to the last bench.
            </p>
            <p className="text-sm text-[#111111]/75 leading-relaxed">
              THE LAST BENCH transforms batch identity into garments worth keeping for life—built
              with Dhaka&apos;s heavyweight fleece, crisp school crest embroidery, and honest bulk
              pricing for crews across Bangladesh.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="px-6 py-3 rounded-full border border-[#111111]/30 hover:bg-[#111111] hover:text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              READ OUR FULL STORY →
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION D & E — CUSTOM MERCHANDISE & SCHOOL AMBASSADOR PROGRAM
      ===================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-7">
        {/* SECTION D — CUSTOM MERCHANDISE */}
        <div className="rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-7 sm:p-10 flex flex-col justify-between gap-8 shadow-sm">
          <div className="space-y-4">
            <div className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
              04 / CUSTOM MERCHANDISE
            </div>
            <h2
              className="font-display uppercase text-[#111111] leading-[0.94]"
              style={{ fontSize: 'clamp(2.2rem, 4vw, 3.4rem)' }}
            >
              YOUR BATCH. YOUR RULES.
            </h2>
            <p className="text-sm text-[#111111]/80 leading-relaxed">
              Organizing SSC, HSC, O-Level, A-Level, farewell, or club apparel? Configure custom
              GSM fleece, chenille crests, XS–XXL size distributions, and individual student names
              with tiered bulk pricing.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('custom-order')}
            className="w-full py-4 px-7 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-heading text-xs sm:text-sm uppercase tracking-[0.16em] flex items-center justify-between transition-colors cursor-pointer"
          >
            <span>START YOUR CUSTOM ORDER</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* SECTION E — SCHOOL AMBASSADOR PROGRAM */}
        <div className="rounded-3xl bg-[#E4D6B9] border border-[#111111]/10 p-7 sm:p-10 flex flex-col justify-between gap-8 shadow-sm">
          <div className="space-y-4">
            <div className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
              05 / SCHOOL AMBASSADOR PROGRAM
            </div>
            <h2
              className="font-display uppercase text-[#111111] leading-[0.94]"
              style={{ fontSize: 'clamp(2.2rem, 4vw, 3.4rem)' }}
            >
              REPRESENT YOUR SCHOOL.
            </h2>
            <p className="text-sm text-[#111111]/80 leading-relaxed">
              Become an official TLB School Ambassador. Receive your unique referral code,
              coordinate batch and club orders at your campus, and earn{' '}
              <span className="font-bold">
                {settings.starterCommissionRate}%–{settings.topPerformerCommissionRate}%
              </span>{' '}
              verified commission on collected orders.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('ambassadors')}
            className="w-full py-4 px-7 rounded-full bg-[#111111] hover:bg-[#123D32] text-[#F2EEDB] font-heading text-xs sm:text-sm uppercase tracking-[0.16em] flex items-center justify-between transition-colors cursor-pointer"
          >
            <span>JOIN THE NETWORK</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* =====================================================================
          REAL VERIFIED FEEDBACK (Rounded Cards, Real Reviews Only)
      ===================================================================== */}
      <section className="border-t border-[#111111]/20 pt-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="font-heading text-xs uppercase tracking-[0.16em] text-[#123D32]">
              COMMUNITY NOTES
            </div>
            <h2 className="font-display uppercase text-2xl sm:text-3xl text-[#111111] mt-1">
              {reviews.length > 0 ? 'VERIFIED BATCH REVIEWS' : 'SHARE YOUR BATCH EXPERIENCE'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowReviewForm((p) => !p)}
            className="px-5 py-2.5 rounded-full border border-[#111111]/30 hover:bg-[#111111] hover:text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer self-start"
          >
            {showReviewForm ? 'CLOSE FORM' : 'SUBMIT BATCH REVIEW'}
          </button>
        </div>

        {reviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-6 space-y-3 shadow-xs"
              >
                <div className="font-mono text-xs text-[#123D32]">{'★'.repeat(r.rating)}</div>
                <p className="text-sm text-[#111111]/85 leading-relaxed">“{r.quote}”</p>
                <div className="pt-1">
                  <div className="text-xs font-bold text-[#111111]">{r.authorName}</div>
                  <div className="text-[11px] text-[#777777]">{r.roleSchool}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showReviewForm && (
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-3xl border border-[#111111]/15 bg-[#FAF7EC] p-6 sm:p-8 space-y-4 max-w-xl shadow-xs"
          >
            {revSent ? (
              <p className="text-sm font-medium text-[#123D32]">
                Thank you! Your batch review has been submitted for verification.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    className="px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="School & Batch *"
                    value={revSchool}
                    onChange={(e) => setRevSchool(e.target.value)}
                    className="px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Tell us about your batch order..."
                  value={revQuote}
                  onChange={(e) => setRevQuote(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#111111]/20 bg-white"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#123D32] text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.14em] cursor-pointer"
                >
                  SUBMIT REVIEW
                </button>
              </>
            )}
          </form>
        )}
      </section>

      {/* =====================================================================
          SECTION F — FINAL BRAND STATEMENT: SCHOOL DAYS END. MEMORIES DON'T.
      ===================================================================== */}
      <section className="ink-texture text-[#F2EEDB] rounded-3xl p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-md">
        <div className="space-y-3">
          <TlbDeskLockupSvg className="w-40 sm:w-52 h-auto text-[#D6B99A]" />
          <div className="font-heading text-xs uppercase tracking-[0.22em] text-[#D6B99A]">
            MADE FOR EVERY MEMORY
          </div>
          <h2
            className="font-display uppercase leading-[0.9] text-[#F2EEDB]"
            style={{ fontSize: 'clamp(2.6rem, 6vw, 4.8rem)' }}
          >
            SCHOOL DAYS END.
            <br />
            MEMORIES DON&apos;T.
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('custom-order')}
            className="px-7 py-4 rounded-full bg-[#123D32] hover:bg-[#195243] text-[#F2EEDB] font-heading text-xs sm:text-sm uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap"
          >
            START YOUR CUSTOM ORDER →
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="px-7 py-4 rounded-full border border-[#F2EEDB]/40 hover:bg-[#F2EEDB] hover:text-[#111111] text-[#F2EEDB] font-heading text-xs sm:text-sm uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap"
          >
            SHOP CLASSICS
          </button>
        </div>
      </section>
    </div>
  );
};
