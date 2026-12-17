import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import { AppRoute } from '../components/Layout';
import {
  CatalogSkeletonGrid,
  LiquidHeartButton,
  MagneticLink,
  ProgressSubmitButton,
} from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { useSavedProducts } from '../hooks/useSavedProducts';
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
  'Forest Green': '#073D30',
  'Forest Green / Cream': '#073D30',
  'Forest / Gold': '#073D30',
  'Cream / Forest': '#F5F4E9',
  'Vintage Cream': '#F5F4E9',
  'Bone Cream': '#F5F4E9',
  'Ink Black': '#151713',
  'Ink Black / Bone': '#151713',
  'Ink Black / Tan': '#151713',
  'Ink Black / Brass': '#151713',
  'Washed Black': '#2B2B2B',
  'Black / Tan': '#151713',
  'Vintage Tan': '#D6B99A',
  'Vintage Tan / Black': '#D6B99A',
  'Forest Green / Gold': '#073D30',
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
  const { isSaved, toggleSaved } = useSavedProducts();
  const [activeTab, setActiveTab] = useState<string>('All');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState('');
  const [revSchool, setRevSchool] = useState('');
  const [revQuote, setRevQuote] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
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
    setRevSubmitting(true);
    try {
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
    } finally {
      setRevSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 sm:space-y-16 pt-6 sm:pt-8">
      {/* =====================================================================
          HERO SECTION — Gusto-Inspired Airy Editorial Surface
      ===================================================================== */}
      <section className="tlb-surface-mint px-6 sm:px-10 md:px-14 py-10 sm:py-14 lg:py-16">
        <div className="max-w-4xl mx-auto md:mx-0 text-center md:text-left flex flex-col items-center md:items-start space-y-5 sm:space-y-6">
          <div className="inline-flex items-center justify-center md:justify-start gap-3 text-[#073D30]">
            <TlbStackedCrestSvg className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 text-[#073D30]" />
            <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              CUSTOM MERCHANDISE FOR EVERY INSTITUTION
            </span>
          </div>

          <h1
            className="font-bauhaus uppercase text-[#0F1A16] leading-[0.94] tracking-[-0.02em] text-balance"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 5.25rem)' }}
          >
            CUSTOM MERCH.
            <br />
            <span className="font-atomic text-[#073D30] inline-block">
              EVERY CAMPUS.
            </span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-[#4D5E57] leading-[1.65] max-w-2xl font-medium">
            {settings.heroSubheadline ||
              'THE LAST BENCH is a student lifestyle and custom merchandise brand in Bangladesh helping schools, colleges, universities, medical and engineering institutions, and student clubs create batch hoodies, varsity jackets, and custom apparel.'}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3.5 w-full sm:w-auto pt-1">
            <MagneticLink
              href={routeToPath('custom-order')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('custom-order');
              }}
              wrapperClassName="w-full sm:w-auto"
              className="w-full sm:w-auto min-h-[48px] sm:min-h-[52px] py-3.5 px-7 rounded-full tlb-btn-primary font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.07em] inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
            >
              <span>START CUSTOM ORDER</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </MagneticLink>
            <MagneticLink
              href={routeToPath('shop')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('shop');
              }}
              strength={3.5}
              labelStrength={6}
              wrapperClassName="w-full sm:w-auto"
              className="w-full sm:w-auto min-h-[48px] sm:min-h-[52px] py-3.5 px-7 rounded-full tlb-btn-secondary font-sugo text-sm sm:text-base font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>BROWSE STORE</span>
            </MagneticLink>
          </div>

          {/* Refined Horizontal Editorial Benefit Strip */}
          <div className="pt-5 mt-2 border-t border-[#D4E5DC] w-full flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2 font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.1em] text-[#4D5E57]">
            <span className="text-[#0F1A16]">Quality Fabrics</span>
            <span className="text-[#073D30]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#0F1A16]">Embroidery &amp; Printing</span>
            <span className="text-[#073D30]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#073D30]">Free Design on 150+ Hoodies</span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          QUICK ACTION CARDS — Refined 4-Column System
      ===================================================================== */}
      <section aria-label="Quick Visitor Guide" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            step: '01',
            title: 'Custom Batch Order',
            desc: 'Get a quote for school, college, club, or event apparel.',
            route: 'custom-order' as AppRoute,
            cta: 'Start Quote →',
            variant: 'green' as const,
          },
          {
            step: '02',
            title: 'Shop & Bulk Tiers',
            desc: 'Browse ready pieces and view batch tier discounts.',
            route: 'shop' as AppRoute,
            cta: 'Browse Store →',
            variant: 'mint' as const,
          },
          {
            step: '03',
            title: 'Track Your Order',
            desc: 'Check live production, QC inspection & dispatch status.',
            route: 'track' as AppRoute,
            cta: 'Check Status →',
            variant: 'ivory' as const,
          },
          {
            step: '04',
            title: 'Campus & Ambassadors',
            desc: 'Onboard your institution or earn campus commissions.',
            route: 'ambassadors' as AppRoute,
            cta: 'Explore Program →',
            variant: 'soft' as const,
          },
        ].map((card) => {
          const surfaceClass =
            card.variant === 'green'
              ? 'bg-[#073D30] text-[#FFFFFF] border border-[#063227] hover:bg-[#0B5241]'
              : card.variant === 'mint'
                ? 'bg-[#E1F6EA] text-[#0F1A16] border border-[#D4E5DC] hover:border-[#073D30]/40'
                : card.variant === 'soft'
                  ? 'bg-[#D2EFE0]/60 text-[#0F1A16] border border-[#B9E4CC] hover:border-[#073D30]/40'
                  : 'bg-[#FFFFFF] text-[#0F1A16] border border-[#D4E5DC] hover:border-[#073D30]/40';

          return (
            <a
              key={card.step}
              href={routeToPath(card.route)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(card.route);
              }}
              className={`rounded-[20px] p-6 flex flex-col justify-between gap-5 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer ${surfaceClass}`}
            >
              <div className="space-y-2">
                <div
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    card.variant === 'green' ? 'text-[#D2EFE0]' : 'text-[#073D30]'
                  }`}
                >
                  {card.step}
                </div>
                <div className="font-sugo uppercase text-lg font-bold leading-snug">
                  {card.title}
                </div>
                <p
                  className={`text-sm leading-relaxed ${
                    card.variant === 'green' ? 'text-[#E1F6EA]/85' : 'text-[#4D5E57]'
                  }`}
                >
                  {card.desc}
                </p>
              </div>
              <div
                className={`font-newmotor text-xs font-bold uppercase tracking-[0.07em] ${
                  card.variant === 'green' ? 'text-[#FFFFFF]' : 'text-[#073D30]'
                }`}
              >
                {card.cta}
              </div>
            </a>
          );
        })}
      </section>

      {/* =====================================================================
          SECTION 01 — LIVE STOREFRONT MERCHANDISE
      ===================================================================== */}
      <section className="border-t border-[#D4E5DC] pt-10 sm:pt-14 space-y-6 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              01 · STOREFRONT MERCHANDISE
            </div>
            <h2
              className="font-sugo font-bold uppercase text-[#0F1A16] leading-[0.98] tracking-[0.02em] text-balance"
              style={{ fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)' }}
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
              className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-secondary font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.08em] cursor-pointer self-start lg:self-auto whitespace-nowrap inline-flex items-center"
            >
              SHOP ALL ({products.length}) →
            </a>
          )}
        </div>

        {loadingCatalog ? (
          <CatalogSkeletonGrid count={3} />
        ) : products.length === 0 ? (
          <div className="tlb-card p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
                CATALOG UPDATE IN PROGRESS
              </div>
              <h3 className="font-atomic uppercase text-2xl sm:text-3xl text-[#0F1A16] leading-tight">
                NO PRODUCTS LISTED YET.
              </h3>
              <p className="text-sm sm:text-base text-[#4D5E57] leading-relaxed">
                Ready-to-ship storefront items will appear here once published. You can place a
                custom merchandise order for school batch hoodies, college hoodies, oversized or
                regular t-shirts, varsity jackets, sweatshirts, or club and farewell apparel anytime.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={routeToPath('custom-order')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('custom-order');
                }}
                className="min-h-[48px] px-7 py-3.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
              >
                START CUSTOM ORDER →
              </a>
              <a
                href={routeToPath('collections')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('collections');
                }}
                className="min-h-[48px] px-6 py-3.5 rounded-full tlb-btn-secondary font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.08em] cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
              >
                VIEW CATEGORIES
              </a>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {availableCategories.length > 1 && (
              <LayoutGroup id="tlb-home-tabs">
                <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                  {availableCategories.map((tab) => {
                    const isActive = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveTab(tab)}
                        aria-pressed={isActive}
                        className={`relative min-h-[40px] px-4 sm:px-5 py-2 rounded-full font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                          isActive
                            ? 'text-[#FFFFFF] border-transparent'
                            : 'bg-[#FFFFFF] text-[#0F1A16] border-[#D4E5DC] hover:border-[#073D30]/40 hover:bg-[#E1F6EA]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="tlb-home-cat-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
                            className="absolute inset-0 rounded-full bg-[#073D30]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">
                          {tab === 'All' ? 'ALL CLASSICS' : tab}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedProducts.map((product, idx) => {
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
            </div>
          </motion.div>
        )}
      </section>

      {/* =====================================================================
          SECTION 02 — HOW IT WORKS & DESIGN SERVICES
      ===================================================================== */}
      <section className="border-t border-[#D4E5DC] pt-10 sm:pt-14 space-y-6">
        <div className="tlb-card p-6 sm:p-10 lg:p-12 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <TlbDeskLockupSvg className="w-36 sm:w-44 h-auto text-[#073D30]" />
              <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
                02 · HOW IT WORKS
              </div>
              <h2
                className="font-bauhaus uppercase text-[#0F1A16] leading-[0.96] text-balance"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.3rem)' }}
              >
                FROM IDEA TO INSPECTION.
              </h2>
              <p className="text-sm sm:text-base text-[#4D5E57] leading-relaxed font-medium">
                Whether you represent a school, college, university, medical college, engineering
                institution, department, student club, organization, or simply have a custom
                merchandise idea, we make high-quality institutional apparel accessible to everyone.
              </p>
              <div className="pt-1">
                <a
                  href={routeToPath('about')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('about');
                  }}
                  className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-secondary font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.08em] cursor-pointer inline-flex items-center"
                >
                  EXPLORE OUR QUALITY &amp; STORY →
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[
                { step: '01', text: 'Share design ideas, references, or requirements' },
                { step: '02', text: 'Choose product, quantity, fabric & options' },
                { step: '03', text: 'Our team reviews & provides a quotation' },
                { step: '04', text: 'After approval, we arrange production' },
                { step: '05', text: 'Quality inspection before delivery' },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#D4E5DC] bg-[#E1F6EA]/70 p-5 space-y-2 flex flex-col justify-between"
                >
                  <div className="font-mono text-xs font-bold text-[#073D30] tabular-nums">
                    STEP {item.step}
                  </div>
                  <div className="text-sm text-[#0F1A16] leading-snug font-medium">
                    {item.text}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#D4E5DC] pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 space-y-4">
              <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
                DESIGN SERVICES · THREE WAYS TO CREATE
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    className="rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] p-5 space-y-1.5"
                  >
                    <div className="font-sugo uppercase text-sm font-bold text-[#0F1A16]">
                      {opt.title}
                    </div>
                    <p className="text-xs text-[#4D5E57] leading-relaxed">{opt.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 tlb-surface-green p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#D2EFE0]">
                  FREE DESIGNER OFFER
                </div>
                <h3 className="font-bauhaus uppercase text-xl sm:text-2xl text-[#FFFFFF] leading-tight">
                  150+ CONFIRMED HOODIES = FREE DESIGN.
                </h3>
                <p className="text-xs sm:text-sm text-[#E1F6EA]/85 leading-relaxed">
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
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FFFFFF] hover:bg-[#E1F6EA] text-[#073D30] font-newmotor text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer self-start whitespace-nowrap inline-flex items-center"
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
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="tlb-card p-6 sm:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-4">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              03 · CUSTOM INSTITUTIONAL MERCHANDISE
            </div>
            <h2
              className="font-atomic uppercase text-[#0F1A16] leading-[0.98]"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
            >
              ANY BATCH. ANY INSTITUTION.
            </h2>
            <p className="text-sm text-[#4D5E57] leading-relaxed">
              Click any merchandise type below to jump straight into a custom order quotation for your
              school, college, university, club, or batch:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {PRODUCT_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => onOrderCategory(category)}
                  className="px-4 py-2.5 rounded-xl border border-[#D4E5DC] bg-[#F2FBF6] hover:bg-[#E1F6EA] hover:border-[#073D30]/40 hover:text-[#073D30] text-[#0F1A16] font-sugo text-xs font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer flex items-center justify-between text-left"
                >
                  <span className="truncate">{category}</span>
                  <span className="text-[#073D30] ml-2 shrink-0" aria-hidden="true">
                    →
                  </span>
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
            className="w-full min-h-[50px] py-3.5 px-7 rounded-full tlb-btn-primary font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] flex items-center justify-between cursor-pointer"
          >
            <span>START YOUR CUSTOM ORDER</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div className="tlb-surface-mint p-6 sm:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-4">
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              04 · OUR AMBASSADOR PROGRAM
            </div>
            <h2
              className="font-bauhaus uppercase text-[#0F1A16] leading-[0.98]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.3rem)' }}
            >
              REPRESENT YOUR INSTITUTION.
            </h2>
            <p className="text-sm sm:text-base text-[#4D5E57] leading-relaxed">
              We welcome students across schools, colleges, universities, medical colleges, and
              engineering institutions to connect their communities with THE LAST BENCH and earn{' '}
              <span className="font-bold text-[#073D30] font-mono tabular-nums">
                {settings.starterCommissionRate}%–{settings.topPerformerCommissionRate}%
              </span>{' '}
              commission on eligible completed orders.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#D4E5DC] p-4">
                <div className="font-sugo text-[11px] uppercase font-bold text-[#4D5E57]">
                  Starter
                </div>
                <div className="font-mono text-xl font-bold text-[#0F1A16] tabular-nums mt-1">
                  {settings.starterCommissionRate}%
                </div>
              </div>
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#D4E5DC] p-4">
                <div className="font-sugo text-[11px] uppercase font-bold text-[#073D30]">
                  Active
                </div>
                <div className="font-mono text-xl font-bold text-[#073D30] tabular-nums mt-1">
                  {settings.activeCommissionRate}%
                </div>
              </div>
              <div className="rounded-2xl bg-[#073D30] text-[#FFFFFF] p-4">
                <div className="font-sugo text-[11px] uppercase font-bold text-[#D2EFE0]">
                  Top Tier
                </div>
                <div className="font-mono text-xl font-bold text-[#FFFFFF] tabular-nums mt-1">
                  {settings.topPerformerCommissionRate}%
                </div>
              </div>
            </div>
          </div>

          <a
            href={routeToPath('ambassadors')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('ambassadors');
            }}
            className="w-full min-h-[50px] py-3.5 px-7 rounded-full tlb-btn-primary font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] flex items-center justify-between cursor-pointer"
          >
            <span>JOIN THE NETWORK</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* =====================================================================
          REAL VERIFIED FEEDBACK
      ===================================================================== */}
      <section className="border-t border-[#D4E5DC] pt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              COMMUNITY NOTES
            </div>
            <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#0F1A16] mt-1">
              {reviews.length > 0 ? 'VERIFIED BATCH REVIEWS' : 'SHARE YOUR BATCH EXPERIENCE'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowReviewForm((p) => !p)}
            className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-secondary font-sugo text-xs font-bold uppercase tracking-[0.08em] cursor-pointer self-start"
          >
            {showReviewForm ? 'CLOSE FORM' : 'SUBMIT BATCH REVIEW'}
          </button>
        </div>

        {reviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <div key={r.id} className="tlb-card p-6 space-y-3">
                <div className="font-mono text-xs text-[#073D30]">{'★'.repeat(r.rating)}</div>
                <p className="text-sm text-[#0F1A16] leading-relaxed">“{r.quote}”</p>
                <div className="pt-2 border-t border-[#D4E5DC]">
                  <div className="font-sugo text-sm uppercase font-bold text-[#0F1A16]">
                    {r.authorName}
                  </div>
                  <div className="font-sugo text-xs text-[#4D5E57]">{r.roleSchool}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showReviewForm && (
          <form onSubmit={handleReviewSubmit} className="tlb-card p-6 sm:p-8 space-y-4 max-w-xl">
            {revSent ? (
              <p className="text-sm font-medium text-[#073D30]">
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
                    className="px-4 py-2.5 text-sm tlb-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="School & Batch *"
                    value={revSchool}
                    onChange={(e) => setRevSchool(e.target.value)}
                    className="px-4 py-2.5 text-sm tlb-input"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Tell us about your batch order..."
                  value={revQuote}
                  onChange={(e) => setRevQuote(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm tlb-input"
                />
                <ProgressSubmitButton
                  type="submit"
                  loading={revSubmitting}
                  loadingLabel="SUBMITTING..."
                  className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
                >
                  SUBMIT REVIEW
                </ProgressSubmitButton>
              </>
            )}
          </form>
        )}
      </section>

      {/* =====================================================================
          FINAL BRAND STATEMENT
      ===================================================================== */}
      <section className="tlb-surface-green p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-3">
          <TlbDeskLockupSvg className="w-36 sm:w-44 h-auto text-[#FFFFFF]" />
          <div className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.16em] text-[#D2EFE0]">
            MADE FOR EVERY MEMORY
          </div>
          <h2
            className="font-atomic uppercase leading-[0.96] text-[#FFFFFF]"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)' }}
          >
            SCHOOL DAYS END.
            <br />
            <span className="font-bauhaus text-[#D2EFE0]">MEMORIES DON&apos;T.</span>
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3.5 shrink-0 w-full lg:w-auto">
          <MagneticLink
            href={routeToPath('custom-order')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('custom-order');
            }}
            wrapperClassName="w-full sm:w-auto"
            className="min-h-[48px] px-7 py-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#E1F6EA] text-[#073D30] font-newmotor text-xs sm:text-sm font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap text-center inline-flex items-center justify-center"
          >
            START YOUR CUSTOM ORDER →
          </MagneticLink>
          <a
            href={routeToPath('shop')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('shop');
            }}
            className="min-h-[48px] px-7 py-3.5 rounded-full border border-[#D2EFE0]/50 hover:bg-[#FFFFFF]/10 text-[#FFFFFF] font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap text-center inline-flex items-center justify-center"
          >
            BROWSE STORE
          </a>
        </div>
      </section>
    </div>
  );
};
