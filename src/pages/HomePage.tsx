import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AppRoute } from '../components/Layout';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { routeToPath } from '../lib/seo';
import { submitReviewForModeration } from '../services/firestoreService';
import { Product, PRODUCT_CATEGORIES, Review, SiteSettings } from '../types/domain';

interface HomePageProps {
  products: Product[];
  loadingCatalog?: boolean;
  reviews: Review[];
  settings: SiteSettings;
  onNavigate: (route: AppRoute) => void;
  onSelectProduct: (product: Product) => void;
  onOrderCategory: (category: string) => void;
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
  onOrderCategory,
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
    <div className="space-y-8 sm:space-y-10 pt-2 sm:pt-3">
      {/* =====================================================================
          HERO SECTION
      ===================================================================== */}
      <section className="py-3 sm:py-5 md:py-6 px-1 sm:px-3 lg:px-4 flex items-center">
        <div className="w-full max-w-4xl">
          <div className="min-w-0 text-center md:text-left flex flex-col items-center md:items-start space-y-3.5 sm:space-y-4 lg:space-y-5">
            <div className="inline-flex items-center justify-center md:justify-start gap-3 text-[#123D32]">
              <TlbStackedCrestSvg className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 text-[#123D32]" />
              <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
                CUSTOM MERCHANDISE FOR EVERY INSTITUTION
              </span>
            </div>

            <h1
              className="font-bauhaus uppercase text-[#111111] leading-[0.9] tracking-[-0.02em] text-balance"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 5.4rem)' }}
            >
              CUSTOM MERCH.
              <br />
              <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-center md:origin-left">
                EVERY CAMPUS.
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#111111]/85 leading-[1.6] max-w-2xl font-medium">
              {settings.heroSubheadline ||
                'THE LAST BENCH is a student lifestyle and custom merchandise brand in Bangladesh helping schools, colleges, universities, medical and engineering institutions, and student clubs create batch hoodies, varsity jackets, and custom apparel.'}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3 w-full sm:w-auto">
              <a
                href={routeToPath('custom-order')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('custom-order');
                }}
                className="w-full sm:w-auto min-h-[48px] sm:min-h-[52px] py-3.5 px-6 xl:px-7 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-3 playful-btn cursor-pointer whitespace-nowrap"
              >
                <span>START CUSTOM ORDER</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={routeToPath('shop')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('shop');
                }}
                className="w-full sm:w-auto min-h-[48px] sm:min-h-[52px] py-3.5 px-6 xl:px-7 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] text-[#111111] font-sugo text-sm sm:text-base font-bold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 playful-btn cursor-pointer whitespace-nowrap"
              >
                <span>BROWSE STORE</span>
              </a>
            </div>

            <div className="pt-3.5 border-t-2 border-[#111111]/15 w-full max-w-xl flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-[#111111]/70">
              <span>Quality Fabrics</span>
              <span aria-hidden="true">·</span>
              <span>Embroidery &amp; Printing</span>
              <span aria-hidden="true">·</span>
              <span>Free Design on 150+ Hoodies</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          QUICK GUIDE — FIND WHAT YOU NEED IN ONE CLICK
      ===================================================================== */}
      <section aria-label="Quick Visitor Guide" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            step: '01',
            title: 'Custom Batch Order',
            desc: 'Get a quote for school, college, club, or event apparel.',
            route: 'custom-order' as AppRoute,
            cta: 'Start Quote →',
            highlight: true,
          },
          {
            step: '02',
            title: 'Shop & Bulk Tiers',
            desc: 'Browse ready pieces and view batch tier discounts.',
            route: 'shop' as AppRoute,
            cta: 'Browse Store →',
            highlight: false,
          },
          {
            step: '03',
            title: 'Track Your Order',
            desc: 'Check live production, QC inspection & dispatch status.',
            route: 'track' as AppRoute,
            cta: 'Check Status →',
            highlight: false,
          },
          {
            step: '04',
            title: 'Campus & Ambassadors',
            desc: 'Onboard your institution or earn campus commissions.',
            route: 'ambassadors' as AppRoute,
            cta: 'Explore Program →',
            highlight: false,
          },
        ].map((card) => (
          <a
            key={card.step}
            href={routeToPath(card.route)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(card.route);
            }}
            className={`rounded-2xl p-5 flex flex-col justify-between gap-3 playful-card cursor-pointer ${
              card.highlight
                ? 'bg-[#123D32] text-[#F2EEDB]'
                : 'bg-[#FAF7EC] text-[#111111]'
            }`}
          >
            <div className="space-y-1.5">
              <div
                className={`font-mono text-[11px] font-bold ${
                  card.highlight ? 'text-[#D6B99A]' : 'text-[#123D32]'
                }`}
              >
                {card.step}
              </div>
              <div className="font-sugo uppercase text-lg font-bold leading-tight">
                {card.title}
              </div>
              <p
                className={`text-xs leading-relaxed ${
                  card.highlight ? 'text-[#F2EEDB]/85' : 'text-[#111111]/75'
                }`}
              >
                {card.desc}
              </p>
            </div>
            <div
              className={`font-newmotor text-[11px] font-bold uppercase tracking-[0.08em] ${
                card.highlight ? 'text-[#D6B99A]' : 'text-[#123D32]'
              }`}
            >
              {card.cta}
            </div>
          </a>
        ))}
      </section>

      {/* =====================================================================
          SECTION 01 — LIVE STOREFRONT MERCHANDISE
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
            <a
              href={routeToPath('shop')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('shop');
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.1em] playful-btn cursor-pointer self-start lg:self-auto whitespace-nowrap inline-flex items-center"
            >
              SHOP ALL ({products.length}) →
            </a>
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
                custom merchandise order for school batch hoodies, college hoodies, oversized or
                regular t-shirts, varsity jackets, sweatshirts, or club and farewell apparel anytime.
              </p>
            </div>
            <a
              href={routeToPath('custom-order')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('custom-order');
              }}
              className="min-h-[48px] px-7 py-3.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto inline-flex items-center justify-center"
            >
              START CUSTOM ORDER →
            </a>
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
              {displayedProducts.map((product, idx) => {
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
          </>
        )}
      </section>

      {/* =====================================================================
          SECTION 02 — HOW IT WORKS & DESIGN SERVICES
      ===================================================================== */}
      <section className="border-t-2 border-[#111111]/20 pt-8 sm:pt-12 space-y-6">
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <TlbDeskLockupSvg className="w-36 sm:w-48 h-auto text-[#123D32]" />
              <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
                02 / HOW IT WORKS
              </div>
              <h2
                className="font-bauhaus uppercase text-[#111111] leading-[0.94] text-balance"
                style={{ fontSize: 'clamp(2rem, 4.2vw, 3.4rem)' }}
              >
                FROM IDEA TO INSPECTION.
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <p className="text-sm sm:text-base text-[#111111]/85 leading-relaxed font-medium">
                Whether you represent a school, college, university, medical college, engineering
                institution, department, student club, organization, or simply have a custom
                merchandise idea, we make high-quality institutional apparel accessible to everyone.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
                {[
                  { step: '01', text: 'Share design ideas, references, or requirements' },
                  { step: '02', text: 'Choose product, quantity, fabric & options' },
                  { step: '03', text: 'Our team reviews & provides a quotation' },
                  { step: '04', text: 'After approval, we arrange production' },
                  { step: '05', text: 'Quality inspection before delivery' },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border-2 border-[#111111]/20 bg-[#F2EEDB] p-3.5 space-y-1"
                  >
                    <div className="font-mono text-xs font-bold text-[#123D32]">{item.step}</div>
                    <div className="text-xs text-[#111111]/85 leading-snug font-medium">
                      {item.text}
                    </div>
                  </div>
                ))}
              </div>
              <a
                href={routeToPath('about')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('about');
                }}
                className="min-h-[44px] px-6 py-3 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.1em] playful-btn cursor-pointer inline-flex items-center"
              >
                EXPLORE OUR QUALITY &amp; STORY →
              </a>
            </div>
          </div>

          <div className="border-t-2 border-[#111111]/15 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 space-y-3">
              <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
                DESIGN SERVICES · THREE WAYS TO CREATE
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    title: 'Ready-Made Design',
                    desc: 'Submit your own finalized artwork or print files.',
                  },
                  {
                    title: 'Hire Our Designers',
                    desc: 'Work with TLB designers to craft a custom concept.',
                  },
                  {
                    title: 'Customize Collection',
                    desc: 'Pick from our existing designs and tailor it to your batch.',
                  },
                ].map((opt) => (
                  <div
                    key={opt.title}
                    className="rounded-2xl border-2 border-[#111111]/20 bg-[#F2EEDB] p-4 space-y-1"
                  >
                    <div className="font-sugo uppercase text-sm font-bold text-[#111111]">
                      {opt.title}
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed">{opt.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl ink-texture text-[#F2EEDB] p-5 sm:p-6 flex flex-col justify-between border-2 border-[#000000] space-y-3">
              <div className="space-y-1.5">
                <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#D6B99A]">
                  FREE DESIGNER OFFER
                </div>
                <h3 className="font-bauhaus uppercase text-xl sm:text-2xl text-[#F2EEDB] leading-tight">
                  150+ CONFIRMED HOODIES = FREE DESIGN.
                </h3>
                <p className="text-xs text-[#F2EEDB]/80 leading-relaxed">
                  For confirmed hoodie orders exceeding 150 pieces, professional design services are
                  provided free of charge with no separate designer fee.
                </p>
              </div>
              <a
                href={routeToPath('custom-order')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('custom-order');
                }}
                className="min-h-[42px] px-5 py-2.5 rounded-full bg-[#123D32] hover:bg-[#195243] text-[#F2EEDB] font-newmotor text-[11px] font-bold uppercase tracking-[0.08em] border border-[#D6B99A]/40 cursor-pointer self-start whitespace-nowrap inline-flex items-center"
              >
                REQUEST A QUOTATION →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 03 & 04 — CUSTOM MERCHANDISE + AMBASSADOR PROGRAM
      ===================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-7">
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-3 sm:space-y-4">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              03 / CUSTOM INSTITUTIONAL MERCHANDISE
            </div>
            <h2
              className="font-atomic uppercase text-[#111111] leading-[0.96]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}
            >
              ANY BATCH. ANY INSTITUTION.
            </h2>
            <p className="text-sm text-[#111111]/80 leading-relaxed">
              Click any merchandise type below to jump straight into a custom order quotation for your
              school, college, university, club, or batch:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {PRODUCT_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => onOrderCategory(category)}
                  className="px-3.5 py-2 rounded-full border-2 border-[#111111] bg-[#F2EEDB] hover:bg-[#123D32] hover:text-[#F2EEDB] font-sugo text-xs font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                >
                  {category} →
                </button>
              ))}
            </div>
          </div>

          <a
            href={routeToPath('custom-order')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('custom-order');
            }}
            className="w-full min-h-[50px] py-4 px-6 sm:px-7 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] flex items-center justify-between playful-btn cursor-pointer"
          >
            <span>START YOUR CUSTOM ORDER</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div className="rounded-3xl bg-[#E7E1CC] playful-card p-6 sm:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-3 sm:space-y-4">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              04 / OUR AMBASSADOR PROGRAM
            </div>
            <h2
              className="font-bauhaus uppercase text-[#111111] leading-[0.96]"
              style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.5rem)' }}
            >
              REPRESENT YOUR INSTITUTION.
            </h2>
            <p className="text-sm text-[#111111]/80 leading-relaxed">
              We welcome students across schools, colleges, universities, medical colleges, and
              engineering institutions to connect their communities with THE LAST BENCH and earn{' '}
              <span className="font-bold">
                {settings.starterCommissionRate}%–{settings.topPerformerCommissionRate}%
              </span>{' '}
              commission on eligible completed orders.
            </p>
          </div>

          <a
            href={routeToPath('ambassadors')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('ambassadors');
            }}
            className="w-full min-h-[50px] py-4 px-6 sm:px-7 rounded-full bg-[#111111] hover:bg-[#123D32] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] flex items-center justify-between playful-btn cursor-pointer"
          >
            <span>JOIN THE NETWORK</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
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
                  <div className="font-sugo text-sm uppercase font-bold text-[#111111]">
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
          <a
            href={routeToPath('custom-order')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('custom-order');
            }}
            className="min-h-[48px] px-6 sm:px-7 py-3.5 rounded-full bg-[#123D32] hover:bg-[#195243] text-[#F2EEDB] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] border-2 border-[#D6B99A]/40 transition-colors cursor-pointer whitespace-nowrap text-center inline-flex items-center justify-center"
          >
            START YOUR CUSTOM ORDER →
          </a>
          <a
            href={routeToPath('shop')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('shop');
            }}
            className="min-h-[48px] px-6 sm:px-7 py-3.5 rounded-full border-2 border-[#F2EEDB]/50 hover:bg-[#F2EEDB] hover:text-[#111111] text-[#F2EEDB] font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap text-center inline-flex items-center justify-center"
          >
            BROWSE STORE
          </a>
        </div>
      </section>
    </div>
  );
};
