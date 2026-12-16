import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AppRoute } from '../components/Layout';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { submitReviewForModeration } from '../services/firestoreService';
import { Product, Review, SiteSettings } from '../types/domain';

interface HomePageProps {
  products: Product[];
  loadingCatalog?: boolean;
  reviews: Review[];
  settings: SiteSettings;
  onNavigate: (route: AppRoute) => void;
  onSelectProduct: (product: Product) => void;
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

export const HomePage: React.FC<HomePageProps> = ({
  products,
  loadingCatalog = false,
  reviews,
  settings,
  onNavigate,
  onSelectProduct,
}) => {
  const [activeTab, setActiveTab] = useState<string>('All');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState('');
  const [revSchool, setRevSchool] = useState('');
  const [revQuote, setRevQuote] = useState('');
  const [revSent, setRevSent] = useState(false);

  const availableCategories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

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
    <div className="space-y-12 sm:space-y-16 pt-5 sm:pt-8">
      {/* =====================================================================
          HERO SECTION — Editorial Left Copy + Right Campaign Models (54% Desktop)
      ===================================================================== */}
      <section className="py-8 sm:py-12 md:py-14 lg:py-16 px-2 sm:px-4 lg:px-6 min-h-[420px] sm:min-h-[500px] lg:min-h-[580px] flex items-center">
        <div className="w-full grid grid-cols-1 md:grid-cols-[minmax(0,47%)_minmax(0,53%)] lg:grid-cols-[minmax(0,46%)_minmax(0,54%)] gap-8 md:gap-6 lg:gap-10 items-center">
          <div className="min-w-0 text-center md:text-left flex flex-col items-center md:items-start space-y-5 sm:space-y-6 lg:space-y-7">
            <div className="inline-flex items-center justify-center md:justify-start gap-3.5 sm:gap-4 text-[#123D32]">
              <TlbStackedCrestSvg className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 shrink-0 text-[#123D32]" />
              <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
                THE LAST BENCH · OFFICIAL STORE
              </span>
            </div>

            <h1
              className="font-bauhaus uppercase text-[#111111] leading-[0.9] tracking-[-0.02em] text-balance"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 5.6rem)' }}
            >
              SCHOOL DAYS.
              <br />
              <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-center md:origin-left">
                FOREVER.
              </span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-[#111111]/85 leading-[1.7] max-w-xl font-medium">
              {settings.heroSubheadline ||
                'From the last bench to lifelong memories. Discover custom merchandise crafted for your batch, your crew, and every unforgettable moment.'}
            </p>

            <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row lg:flex-wrap xl:flex-nowrap items-stretch sm:items-center md:items-stretch lg:items-center justify-center md:justify-start gap-3.5 w-full sm:w-auto md:w-full lg:w-auto">
              <button
                type="button"
                onClick={() => onNavigate('custom-order')}
                className="w-full sm:w-auto md:w-full lg:w-auto min-h-[54px] sm:min-h-[58px] py-4 px-6 xl:px-8 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-3 playful-btn cursor-pointer whitespace-nowrap"
              >
                <span>START CUSTOM ORDER</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="w-full sm:w-auto md:w-full lg:w-auto min-h-[54px] sm:min-h-[58px] py-4 px-6 xl:px-8 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] text-[#111111] font-sugo text-sm sm:text-base font-bold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 playful-btn cursor-pointer whitespace-nowrap"
              >
                <span>BROWSE STORE</span>
              </button>
            </div>

            <div className="pt-5 border-t-2 border-[#111111]/15 w-full max-w-xl flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-[#111111]/70">
              <span>Heavyweight Fleece</span>
              <span aria-hidden="true">·</span>
              <span>Custom School Crests</span>
              <span aria-hidden="true">·</span>
              <span>Bangladesh Delivery</span>
            </div>
          </div>

          <div className="min-w-0 w-full flex items-end justify-center self-end">
            <img
              src="/assets/tlb-hero-models.png"
              alt="THE LAST BENCH campaign models wearing a black hoodie and oversized cream batch t-shirt"
              className="w-full h-auto max-h-[420px] sm:max-h-[500px] md:max-h-[520px] lg:max-h-[640px] object-contain object-bottom block select-none"
              style={{ objectFit: 'contain', objectPosition: 'center bottom' }}
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 01 — LIVE STOREFRONT MERCHANDISE (KAGE + KRISHA + SUGO)
      ===================================================================== */}
      <section className="border-t-2 border-[#111111]/20 pt-8 sm:pt-12 space-y-6 sm:space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              01 / STOREFRONT MERCHANDISE
            </div>
            <h2
              className="font-sugo font-bold uppercase text-[#111111] leading-[0.94] mt-1.5 tracking-[0.03em]"
              style={{ fontSize: 'clamp(2.3rem, 5vw, 4.1rem)' }}
            >
              THE CLASSICS NEVER LEAVE.
            </h2>
          </div>

          {products.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.1em] playful-btn cursor-pointer self-start lg:self-auto whitespace-nowrap"
            >
              SHOP ALL ({products.length}) →
            </button>
          )}
        </div>

        {loadingCatalog ? (
          <div className="rounded-3xl bg-[#FAF7EC] playful-card p-8 text-sm font-sugo text-[#555555]">
            Loading live storefront catalog...
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
                CATALOG UPDATE IN PROGRESS
              </div>
              <h3 className="font-atomic uppercase text-2xl sm:text-3xl text-[#111111]">
                NO PRODUCTS LISTED YET.
              </h3>
              <p className="text-sm text-[#111111]/80 leading-relaxed">
                Ready-to-ship storefront items will appear here once published. You can place a
                custom batch order for school hoodies, varsity jackets, tees, or event kits anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('custom-order')}
              className="min-h-[48px] px-7 py-3.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              START CUSTOM ORDER →
            </button>
          </div>
        ) : (
          <>
            {availableCategories.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-2 -mx-1 px-1">
                {availableCategories.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-all cursor-pointer border-2 border-[#111111] ${
                      activeTab === tab
                        ? 'bg-[#111111] text-[#F2EEDB] shadow-[2px_2px_0px_#123D32]'
                        : 'bg-[#FAF7EC] text-[#111111] hover:bg-[#E7E1CC]'
                    }`}
                  >
                    {tab === 'All' ? 'ALL CLASSICS' : tab}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {displayedProducts.map((product) => {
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
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                        />
                        {maxDiscount > 0 && (
                          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#123D32] text-[#F2EEDB] border border-[#111111] font-ethnocentric text-[9px] uppercase tracking-wider -rotate-2">
                            Up to {maxDiscount}% Off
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
                            className="text-left font-krisha text-lg sm:text-xl uppercase font-bold text-[#111111] group-hover:text-[#123D32] transition-colors cursor-pointer min-w-0 truncate"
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
          </>
        )}
      </section>

      {/* =====================================================================
          SECTION 02 — BRAND STORY (KAGE DISPLAY + SUGO PRO)
      ===================================================================== */}
      <section className="border-t-2 border-[#111111]/20 pt-8 sm:pt-12">
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <TlbDeskLockupSvg className="w-36 sm:w-48 h-auto text-[#123D32]" />
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              02 / BRAND STORY
            </div>
            <h2
              className="font-bauhaus uppercase text-[#111111] leading-[0.94]"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.5rem)' }}
            >
              EVERY LAST BENCH HAS A STORY.
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-sm sm:text-base text-[#111111]/85 leading-relaxed font-medium">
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
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.1em] playful-btn cursor-pointer"
            >
              READ OUR FULL STORY →
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 03 & 04 — ATOMIC BEERS + KRISHA DUAL FEATURE CARDS
      ===================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-7">
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-3 sm:space-y-4">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              03 / CUSTOM MERCHANDISE
            </div>
            <h2
              className="font-atomic uppercase text-[#111111] leading-[0.96]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}
            >
              YOUR BATCH. YOUR RULES.
            </h2>
            <p className="text-sm text-[#111111]/80 leading-relaxed">
              Organizing SSC, HSC, O-Level, A-Level, farewell, or club apparel? Configure custom
              GSM fleece, chenille crests, XS–XXL size distributions, and individual student names
              for your batch.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('custom-order')}
            className="w-full min-h-[50px] py-4 px-6 sm:px-7 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] flex items-center justify-between playful-btn cursor-pointer"
          >
            <span>START YOUR CUSTOM ORDER</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-3xl bg-[#E7E1CC] playful-card p-6 sm:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-3 sm:space-y-4">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              04 / SCHOOL AMBASSADOR PROGRAM
            </div>
            <h2
              className="font-krisha uppercase text-[#111111] leading-[0.96]"
              style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.5rem)' }}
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
            className="w-full min-h-[50px] py-4 px-6 sm:px-7 rounded-full bg-[#111111] hover:bg-[#123D32] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] flex items-center justify-between playful-btn cursor-pointer"
          >
            <span>JOIN THE NETWORK</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* =====================================================================
          REAL VERIFIED FEEDBACK
      ===================================================================== */}
      <section className="border-t-2 border-[#111111]/20 pt-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              COMMUNITY NOTES
            </div>
            <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#111111] mt-1">
              {reviews.length > 0 ? 'VERIFIED BATCH REVIEWS' : 'SHARE YOUR BATCH EXPERIENCE'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowReviewForm((p) => !p)}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] font-sugo text-xs font-bold uppercase tracking-[0.1em] playful-btn cursor-pointer self-start"
          >
            {showReviewForm ? 'CLOSE FORM' : 'SUBMIT BATCH REVIEW'}
          </button>
        </div>

        {reviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-3xl bg-[#FAF7EC] playful-card p-6 space-y-3"
              >
                <div className="font-mono text-xs text-[#123D32]">{'★'.repeat(r.rating)}</div>
                <p className="text-sm text-[#111111]/85 leading-relaxed">“{r.quote}”</p>
                <div className="pt-1">
                  <div className="font-krisha text-sm uppercase font-bold text-[#111111]">
                    {r.authorName}
                  </div>
                  <div className="font-sugo text-xs text-[#555555]">{r.roleSchool}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showReviewForm && (
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-8 space-y-4 max-w-xl"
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
                    className="px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/25 bg-[#F2EEDB]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="School & Batch *"
                    value={revSchool}
                    onChange={(e) => setRevSchool(e.target.value)}
                    className="px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/25 bg-[#F2EEDB]"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Tell us about your batch order..."
                  value={revQuote}
                  onChange={(e) => setRevQuote(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111]/25 bg-[#F2EEDB]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#123D32] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer"
                >
                  SUBMIT REVIEW
                </button>
              </>
            )}
          </form>
        )}
      </section>

      {/* =====================================================================
          FINAL BRAND STATEMENT (ATOMIC BEERS + BAUHAUS)
      ===================================================================== */}
      <section className="ink-texture text-[#F2EEDB] rounded-3xl p-6 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-7 border-2 border-[#000000] shadow-[6px_6px_0px_#123D32]">
        <div className="space-y-3">
          <TlbDeskLockupSvg className="w-36 sm:w-48 h-auto text-[#F2EEDB]" />
          <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.16em] text-[#D6B99A]">
            MADE FOR EVERY MEMORY
          </div>
          <h2
            className="font-atomic uppercase leading-[0.94] text-[#F2EEDB]"
            style={{ fontSize: 'clamp(2.3rem, 5.4vw, 4.3rem)' }}
          >
            SCHOOL DAYS END.
            <br />
            <span className="font-bauhaus text-[#D6B99A]">MEMORIES DON&apos;T.</span>
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => onNavigate('custom-order')}
            className="min-h-[48px] px-6 sm:px-7 py-3.5 rounded-full bg-[#123D32] hover:bg-[#195243] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] border-2 border-[#D6B99A]/40 transition-colors cursor-pointer whitespace-nowrap text-center"
          >
            START YOUR CUSTOM ORDER →
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="min-h-[48px] px-6 sm:px-7 py-3.5 rounded-full border-2 border-[#F2EEDB]/50 hover:bg-[#F2EEDB] hover:text-[#111111] text-[#F2EEDB] font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap text-center"
          >
            BROWSE STORE
          </button>
        </div>
      </section>
    </div>
  );
};
