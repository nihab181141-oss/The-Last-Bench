import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Building2,
  Calculator,
  Camera,
  CheckCircle2,
  Eye,
  GraduationCap,
  HelpCircle,
  Layers,
  MapPin,
  Minus,
  PackageCheck,
  Palette,
  Quote,
  Ruler,
  Scissors,
  ShieldCheck,
  Shirt,
  Star,
  Tag,
  Truck,
  Users,
} from 'lucide-react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { AppRoute } from '../components/Layout';
import {
  CatalogSkeletonGrid,
  LiquidHeartButton,
  ProgressSubmitButton,
} from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { WpAccordion, WpDivider, WpReveal, type WpAccordionItem } from '../components/WordPressBlocks';
import {
  APPAREL_WHEEL_SLICES,
  BRAND_IMAGES,
  CURATED_SPOTLIGHT_SLIDES,
  HERO_MOSAIC_IMAGES,
  INSTITUTION_SEGMENTS,
  LOOKBOOK_GALLERY,
} from '../data/foundingCatalog';
import { useSavedProducts } from '../hooks/useSavedProducts';
import { routeToPath } from '../lib/seo';
import { submitReviewForModeration } from '../services/firestoreService';
import { Product, Review, SiteSettings } from '../types/domain';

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
  'Forest Green': '#063D30',
  'Forest Green / Cream': '#063D30',
  'Forest / Gold': '#063D30',
  'Cream / Forest': '#F5F4DC',
  'Vintage Cream': '#F5F4DC',
  'Bone Cream': '#F5F4DC',
  'Ink Black': '#111614',
  'Ink Black / Bone': '#111614',
  'Ink Black / Tan': '#111614',
  'Ink Black / Brass': '#111614',
  'Washed Black': '#2B2F2D',
  'Black / Tan': '#111614',
  'Vintage Tan': '#D6B99A',
  'Vintage Tan / Black': '#D6B99A',
  'Forest Green / Gold': '#063D30',
};

/**
 * Generates an SVG annular wedge path with clean radial gaps, matching the
 * signature circular collage composition of the editorial reference.
 */
function wedgePath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
): string {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const p1 = { x: cx + rOuter * Math.cos(rad(startDeg)), y: cy + rOuter * Math.sin(rad(startDeg)) };
  const p2 = { x: cx + rOuter * Math.cos(rad(endDeg)), y: cy + rOuter * Math.sin(rad(endDeg)) };
  const p3 = { x: cx + rInner * Math.cos(rad(endDeg)), y: cy + rInner * Math.sin(rad(endDeg)) };
  const p4 = { x: cx + rInner * Math.cos(rad(startDeg)), y: cy + rInner * Math.sin(rad(startDeg)) };
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

interface HeroWedge {
  id: string;
  start: number;
  end: number;
  rIn: number;
  rOut: number;
  kind: 'photo' | 'lime' | 'leaf';
  photoIdx?: number;
  icon?: 'award' | 'scissors' | 'layers' | 'cap';
}

const HERO_RING_OUTER: HeroWedge[] = [
  { id: 'w1', start: 6, end: 36, rIn: 270, rOut: 470, kind: 'photo', photoIdx: 1 },
  { id: 'w2', start: 40, end: 68, rIn: 270, rOut: 470, kind: 'lime', icon: 'award' },
  { id: 'w3', start: 72, end: 108, rIn: 270, rOut: 470, kind: 'photo', photoIdx: 0 },
  { id: 'w4', start: 112, end: 140, rIn: 270, rOut: 470, kind: 'leaf', icon: 'scissors' },
  { id: 'w5', start: 144, end: 174, rIn: 270, rOut: 470, kind: 'photo', photoIdx: 2 },
  { id: 'w6', start: 186, end: 216, rIn: 270, rOut: 470, kind: 'photo', photoIdx: 3 },
  { id: 'w7', start: 220, end: 248, rIn: 270, rOut: 470, kind: 'lime', icon: 'layers' },
  { id: 'w8', start: 252, end: 288, rIn: 270, rOut: 470, kind: 'photo', photoIdx: 4 },
  { id: 'w9', start: 292, end: 320, rIn: 270, rOut: 470, kind: 'leaf', icon: 'cap' },
  { id: 'w10', start: 324, end: 354, rIn: 270, rOut: 470, kind: 'photo', photoIdx: 5 },
];

const HERO_RING_INNER: HeroWedge[] = [
  { id: 'i1', start: 22, end: 58, rIn: 215, rOut: 262, kind: 'leaf' },
  { id: 'i2', start: 64, end: 102, rIn: 215, rOut: 262, kind: 'photo', photoIdx: 6 },
  { id: 'i3', start: 110, end: 148, rIn: 215, rOut: 262, kind: 'lime' },
  { id: 'i4', start: 210, end: 246, rIn: 215, rOut: 262, kind: 'lime' },
  { id: 'i5', start: 254, end: 294, rIn: 215, rOut: 262, kind: 'photo', photoIdx: 7 },
  { id: 'i6', start: 300, end: 338, rIn: 215, rOut: 262, kind: 'leaf' },
];

const WHEEL_ARC_PATHS = [
  { id: 'custom-hoodies', start: 274, end: 356, labelAngle: 315 },
  { id: 'varsity-jackets', start: 4, end: 86, labelAngle: 45 },
  { id: 'oversized-tees', start: 94, end: 176, labelAngle: 135 },
  { id: 'batch-farewell', start: 184, end: 266, labelAngle: 225 },
];

export const HomePage: React.FC<HomePageProps> = ({
  products,
  loadingCatalog = false,
  reviews,
  settings,
  onNavigate,
  onSelectProduct,
  onOrderCategory,
}) => {
  const prefersReduced = useReducedMotion();
  const { isSaved, toggleSaved } = useSavedProducts();

  // Parallax refs
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroRingRotate = useTransform(heroProgress, [0, 1], [0, prefersReduced ? 0 : 12]);
  const heroScale = useTransform(heroProgress, [0, 1], [1, prefersReduced ? 1 : 1.05]);

  // Interactive 4-segment circular collection state
  const [activeSliceId, setActiveSliceId] = useState(APPAREL_WHEEL_SLICES[0].id);
  const activeSlice =
    APPAREL_WHEEL_SLICES.find((s) => s.id === activeSliceId) ?? APPAREL_WHEEL_SLICES[0];

  // Featured catalog filter
  const [activeCategory, setActiveCategory] = useState('All');
  const availableCategories = useMemo(() => {
    const uniq = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...uniq.slice(0, 5)];
  }, [products]);
  const filteredProducts = useMemo(() => {
    const list =
      activeCategory === 'All'
        ? products
        : products.filter((p) => p.category === activeCategory);
    return list.slice(0, 6);
  }, [products, activeCategory]);

  // Asymmetric Editorial Carousel (real Firestore reviews when available, else curated TLB stories)
  const spotlightSlides = useMemo(() => {
    if (reviews.length > 0) {
      return reviews.slice(0, 5).map((r, i) => ({
        id: r.id,
        eyebrow: 'Verified Student Voice',
        quote: r.quote,
        author: r.authorName,
        meta: r.roleSchool,
        image:
          HERO_MOSAIC_IMAGES[(i + 1) % HERO_MOSAIC_IMAGES.length]?.src ||
          BRAND_IMAGES.spotlightLifestyle,
        tag: `${r.rating}/5 RATING`,
      }));
    }
    return CURATED_SPOTLIGHT_SLIDES;
  }, [reviews]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  useEffect(() => {
    if (carouselPaused || prefersReduced || spotlightSlides.length <= 1) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % spotlightSlides.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [carouselPaused, prefersReduced, spotlightSlides.length]);

  const activeSlide = spotlightSlides[slideIdx % spotlightSlides.length] ?? spotlightSlides[0];

  // Review submission form
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !schoolName.trim() || !comment.trim()) return;
    setReviewBusy(true);
    try {
      await submitReviewForModeration({
        authorName: reviewerName.trim(),
        roleSchool: schoolName.trim(),
        rating,
        quote: comment.trim(),
      });
      setReviewSubmitted(true);
      setReviewerName('');
      setSchoolName('');
      setComment('');
      setTimeout(() => setReviewFormOpen(false), 1800);
    } finally {
      setReviewBusy(false);
    }
  };

  // Immersive Product Showcase Interactive Console
  const [consoleTab, setConsoleTab] = useState<'estimator' | 'tracker' | 'fit'>('estimator');
  const [estQty, setEstQty] = useState(120);
  const [estGarment, setEstGarment] = useState<'hoodie' | 'varsity' | 'tee'>('hoodie');
  const freeDesignUnlocked = estGarment === 'hoodie' && estQty > 150;
  const estTierLabel =
    estQty >= 200 ? 'Institutional Tier' : estQty >= 150 ? 'Batch Pro Tier' : estQty >= 75 ? 'Crew Tier' : 'Starter Batch';

  const renderWedgeIcon = (icon: HeroWedge['icon'], cx: number, cy: number, color: string) => {
    const props = { x: cx - 18, y: cy - 18, width: 36, height: 36, stroke: color, strokeWidth: 1.75 };
    if (icon === 'award') return <Award {...props} />;
    if (icon === 'scissors') return <Scissors {...props} />;
    if (icon === 'layers') return <Layers {...props} />;
    if (icon === 'cap') return <GraduationCap {...props} />;
    return null;
  };

  const heroTitle = settings.heroHeadline?.trim() || 'More than a school memory.';

  return (
    <div className="w-full overflow-x-clip bg-[#FFFFFF]">
      {/* ====================================================================
          BAND 1 — SIGNATURE CIRCULAR COLLAGE HERO (Midnight #001F19)
          ==================================================================== */}
      <section
        ref={heroRef}
        className="relative w-full min-h-[600px] sm:min-h-[700px] lg:min-h-[820px] bg-[#001F19] overflow-hidden flex items-center justify-center"
      >
        {/* Subtle ambient sage radial glow behind circular collage */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(57,185,107,0.18)_0%,rgba(6,61,48,0.22)_38%,rgba(0,31,25,1)_72%)]"
          aria-hidden="true"
        />

        {/* Giant Radial Circular Collage SVG */}
        <motion.div
          style={{ rotate: heroRingRotate, scale: heroScale }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1000 1000"
            className="w-[140vw] max-w-[1180px] sm:w-[112vw] lg:w-[980px] xl:w-[1060px] h-auto opacity-95"
          >
            <defs>
              {HERO_RING_OUTER.filter((w) => w.kind === 'photo').map((w) => (
                <clipPath key={`cp-${w.id}`} id={`clip-${w.id}`}>
                  <path d={wedgePath(500, 500, w.rIn, w.rOut, w.start, w.end)} />
                </clipPath>
              ))}
              {HERO_RING_INNER.filter((w) => w.kind === 'photo').map((w) => (
                <clipPath key={`cpi-${w.id}`} id={`clip-${w.id}`}>
                  <path d={wedgePath(500, 500, w.rIn, w.rOut, w.start, w.end)} />
                </clipPath>
              ))}
            </defs>

            {/* Outer Radial Collage Ring */}
            {HERO_RING_OUTER.map((w) => {
              const d = wedgePath(500, 500, w.rIn, w.rOut, w.start, w.end);
              const midRad = ((((w.start + w.end) / 2) - 90) * Math.PI) / 180;
              const rMid = (w.rIn + w.rOut) / 2;
              const cx = 500 + rMid * Math.cos(midRad);
              const cy = 500 + rMid * Math.sin(midRad);

              if (w.kind === 'photo' && typeof w.photoIdx === 'number') {
                const img = HERO_MOSAIC_IMAGES[w.photoIdx % HERO_MOSAIC_IMAGES.length];
                return (
                  <g key={w.id} clipPath={`url(#clip-${w.id})`}>
                    <rect x="0" y="0" width="1000" height="1000" fill="#063D30" />
                    <image
                      href={img.src}
                      x={cx - 175}
                      y={cy - 175}
                      width="350"
                      height="350"
                      preserveAspectRatio="xMidYMid slice"
                    />
                    <path d={d} fill="rgba(0,31,25,0.22)" />
                  </g>
                );
              }

              return (
                <g key={w.id}>
                  <path
                    d={d}
                    fill={w.kind === 'lime' ? '#C8F34A' : '#39B96B'}
                    opacity={w.kind === 'lime' ? 0.92 : 0.72}
                  />
                  {w.icon &&
                    renderWedgeIcon(
                      w.icon,
                      cx,
                      cy,
                      w.kind === 'lime' ? '#063D30' : '#001F19',
                    )}
                </g>
              );
            })}

            {/* Inner Accent Ring */}
            {HERO_RING_INNER.map((w) => {
              const d = wedgePath(500, 500, w.rIn, w.rOut, w.start, w.end);
              const midRad = ((((w.start + w.end) / 2) - 90) * Math.PI) / 180;
              const rMid = (w.rIn + w.rOut) / 2;
              const cx = 500 + rMid * Math.cos(midRad);
              const cy = 500 + rMid * Math.sin(midRad);

              if (w.kind === 'photo' && typeof w.photoIdx === 'number') {
                const img = HERO_MOSAIC_IMAGES[w.photoIdx % HERO_MOSAIC_IMAGES.length];
                return (
                  <g key={w.id} clipPath={`url(#clip-${w.id})`}>
                    <image
                      href={img.src}
                      x={cx - 120}
                      y={cy - 120}
                      width="240"
                      height="240"
                      preserveAspectRatio="xMidYMid slice"
                    />
                    <path d={d} fill="rgba(0,31,25,0.18)" />
                  </g>
                );
              }
              return (
                <path
                  key={w.id}
                  d={d}
                  fill={w.kind === 'lime' ? '#A5C99A' : '#063D30'}
                  opacity={w.kind === 'lime' ? 0.48 : 0.95}
                />
              );
            })}
          </svg>
        </motion.div>

        {/* Central Deep Forest Circle Holding Official Brand Identity + Editorial Headline */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-[332px] h-[332px] sm:w-[476px] sm:h-[476px] lg:w-[548px] lg:h-[548px] rounded-full bg-[#022C23]/96 border border-[#C8F34A]/28 shadow-[0_36px_100px_-14px_rgba(0,0,0,0.86),inset_0_1px_0_rgba(200,243,74,0.28)] flex flex-col items-center justify-center text-center px-7 sm:px-12"
        >
          <TlbDeskLockupSvg variant="dark" className="w-28 sm:w-40 lg:w-48 h-auto mb-2.5 sm:mb-4" />

          <h1
            className="font-serif font-medium text-[#FFFFFF] leading-[1.04] tracking-[-0.03em]"
            style={{ fontSize: 'clamp(1.48rem, 2.8vw, 2.6rem)' }}
          >
            {heroTitle}
          </h1>

          <p className="mt-2.5 sm:mt-3.5 text-[12px] sm:text-[14px] text-[#F5F4DC]/85 leading-relaxed max-w-[30ch]">
            Wear the moments that <span className="font-editorial-italic text-[#C8F34A] text-[1.16em]">last forever.</span>
          </p>

          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={routeToPath('shop')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('shop');
              }}
              className="inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 tlb-btn-primary text-[10px] sm:text-[11px]"
            >
              <Shirt className="w-3.5 h-3.5" strokeWidth={2.1} aria-hidden="true" />
              <span>Explore Collection</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate('custom-order')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-3 tlb-btn-ghost-dark text-[10px] uppercase cursor-pointer"
            >
              <Scissors className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
              <span>Custom Batch</span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* ====================================================================
          BAND 2 — THREE-COLUMN WARM IVORY EDITORIAL STRIP (#F5F4DC)
          ==================================================================== */}
      <section className="w-full bg-[#001F19] py-4 sm:py-5 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              num: '01',
              icon: GraduationCap,
              title: 'Made for your batch',
              desc: 'Custom hoodies, varsity jackets, and tees designed around your batch identity.',
            },
            {
              num: '02',
              icon: Palette,
              title: 'Your design. Your identity.',
              desc: 'Bring your own creative ideas or collaborate directly with our studio designers.',
            },
            {
              num: '03',
              icon: ShieldCheck,
              title: 'Quality that lasts',
              desc: 'Thoughtful fabric selection, durable detailing, and quality-focused inspection.',
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <WpReveal key={card.num} variant="fade-up" delay={idx * 0.08}>
                <div className="group tlb-card-ivory wp-card-lift h-full px-7 sm:px-9 py-7 flex items-start gap-4">
                  <div className="tlb-icon-box">
                    <Icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-[#063D30]/75">
                      <span className="font-mono text-[#063D30]">{card.num}</span>
                      <span>·</span>
                      <span>{card.title}</span>
                    </p>
                    <p className="text-[13px] font-medium text-[#063D30] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              </WpReveal>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          BAND 3 — EDITORIAL BRAND STORY (Midnight #001F19)
          ==================================================================== */}
      <section className="w-full bg-[#001F19] tlb-bg-grid-dark text-[#F5F4DC] py-24 sm:py-32 lg:py-36 px-6">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mx-auto text-center space-y-8 sm:space-y-9"
        >
          <p className="tlb-kicker-dark">The Last Bench Manifesto</p>

          <h2
            className="font-serif font-medium text-[#FFFFFF] leading-[1.1] tracking-[-0.03em]"
            style={{ fontSize: 'clamp(2.1rem, 4.6vw, 3.85rem)' }}
          >
            School ends. The memories{' '}
            <span className="font-editorial-italic text-[#C8F34A] text-[1.15em]">
              don&rsquo;t.
            </span>
          </h2>

          <p className="font-serif text-lg sm:text-2xl text-[#F5F4DC]/90 leading-[1.58] font-normal max-w-2xl mx-auto">
            Long after the last bell rings and corridors fall quiet, the friendships forged on the
            back bench stay with you. Every batch deserves something real to hold onto — not a
            forgettable print, but a piece worth wearing years later.
          </p>

          <p className="font-serif text-base sm:text-xl text-[#A5C99A] leading-[1.65] max-w-xl mx-auto">
            THE LAST BENCH transforms class stories, institutional pride, and farewell nights into
            carefully crafted hoodies, varsity jackets, and everyday essentials students actually
            love to wear.
          </p>

          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            {[
              { icon: Shirt, label: 'Heavyweight Fabrics' },
              { icon: Scissors, label: 'Custom Embroidery' },
              { icon: ShieldCheck, label: 'Inspected Quality' },
              { icon: Truck, label: 'All Bangladesh' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="tlb-card-dark px-4 py-3.5 flex items-center gap-2.5"
                >
                  <Icon className="w-4 h-4 text-[#C8F34A] shrink-0" strokeWidth={1.85} aria-hidden="true" />
                  <span className="text-[11px] font-heading font-semibold uppercase tracking-[0.08em] text-[#F5F4DC]">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* ====================================================================
          BAND 4 — SIGNATURE 4-SEGMENT CIRCULAR COLLECTION PANEL (White)
          ==================================================================== */}
      <section className="relative w-full tlb-radial-ivory py-24 sm:py-32 px-4 sm:px-6 lg:px-10 overflow-hidden">
        {/* Subtle organic corner leaf accents (pure CSS) */}
        <div
          className="pointer-events-none absolute -top-10 -left-10 w-36 h-36 rounded-full bg-[#C8F34A]/25 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -right-8 w-52 h-32 rotate-[-24deg] rounded-[100%_0_100%_0] bg-[#39B96B]/22"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-8 right-12 w-36 h-20 rotate-[18deg] rounded-[100%_0_100%_0] bg-[#063D30]/14"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1360px] mx-auto flex flex-col items-center">
          {/* Circular Wheel Row with Flanking Side Preview Circles */}
          <div className="w-full flex items-center justify-center gap-6 lg:gap-14">
            {/* Left Side Preview Circles (Desktop) */}
            <div className="hidden md:flex items-center gap-5 shrink-0">
              {APPAREL_WHEEL_SLICES.slice(0, 2).map((s) => (
                <button
                  key={`left-${s.id}`}
                  type="button"
                  onClick={() => setActiveSliceId(s.id)}
                  className={`group relative w-20 h-20 lg:w-24 lg:h-24 rounded-full overflow-hidden border-2 transition-all duration-300 cursor-pointer ${
                    activeSliceId === s.id
                      ? 'border-[#063D30] scale-110 shadow-[0_14px_30px_-10px_rgba(6,61,48,0.45)]'
                      : 'border-[#D9DFCE] opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`Select ${s.label}`}
                >
                  <ResilientImage
                    src={s.image}
                    alt={s.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </button>
              ))}
            </div>

            {/* Central 4-Segment Circular Collection Ring */}
            <div className="relative w-[310px] h-[310px] sm:w-[410px] sm:h-[410px] lg:w-[460px] lg:h-[460px] shrink-0">
              <svg viewBox="0 0 460 460" className="w-full h-full">
                {WHEEL_ARC_PATHS.map((arc) => {
                  const slice = APPAREL_WHEEL_SLICES.find((s) => s.id === arc.id)!;
                  const isActive = activeSliceId === slice.id;
                  const d = wedgePath(230, 230, isActive ? 128 : 134, isActive ? 216 : 204, arc.start, arc.end);
                  const rad = ((arc.labelAngle - 90) * Math.PI) / 180;
                  const lx = 230 + 170 * Math.cos(rad);
                  const ly = 230 + 170 * Math.sin(rad);
                  const rot =
                    arc.labelAngle > 90 && arc.labelAngle < 270
                      ? arc.labelAngle - 180
                      : arc.labelAngle;

                  return (
                    <g
                      key={arc.id}
                      onClick={() => setActiveSliceId(slice.id)}
                      className="cursor-pointer transition-all duration-300"
                      role="button"
                      tabIndex={0}
                      aria-label={slice.label}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveSliceId(slice.id);
                        }
                      }}
                    >
                      <path
                        d={d}
                        fill={slice.color}
                        opacity={isActive ? 1 : 0.78}
                        className="transition-all duration-300 hover:opacity-100"
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${rot} ${lx} ${ly})`}
                        fill="#FFFFFF"
                        className="font-heading text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.16em] pointer-events-none select-none"
                      >
                        {slice.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Center Photo Window */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-[156px] h-[156px] sm:w-[208px] sm:h-[208px] lg:w-[234px] lg:h-[234px] rounded-full bg-[#FFFFFF] p-2.5 shadow-[0_18px_48px_-14px_rgba(0,31,25,0.28)]">
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-[#063D30]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeSlice.id}
                        initial={{ opacity: 0, scale: 1.06 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35 }}
                        className="w-full h-full"
                      >
                        <ResilientImage
                          src={activeSlice.image}
                          alt={activeSlice.label}
                          className="w-full h-full object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side Preview Circles (Desktop) */}
            <div className="hidden md:flex items-center gap-5 shrink-0">
              {APPAREL_WHEEL_SLICES.slice(2, 4).map((s) => (
                <button
                  key={`right-${s.id}`}
                  type="button"
                  onClick={() => setActiveSliceId(s.id)}
                  className={`group relative w-20 h-20 lg:w-24 lg:h-24 rounded-full overflow-hidden border-2 transition-all duration-300 cursor-pointer ${
                    activeSliceId === s.id
                      ? 'border-[#063D30] scale-110 shadow-[0_14px_30px_-10px_rgba(6,61,48,0.45)]'
                      : 'border-[#D9DFCE] opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`Select ${s.label}`}
                >
                  <ResilientImage
                    src={s.image}
                    alt={s.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Mobile segment pills */}
          <div className="flex md:hidden flex-wrap justify-center gap-2 mt-6">
            {APPAREL_WHEEL_SLICES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSliceId(s.id)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-heading font-semibold uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
                  activeSliceId === s.id
                    ? 'bg-[#063D30] text-[#F5F4DC] border-[#063D30]'
                    : 'bg-[#FFFFFF] text-[#063D30] border-[#D9DFCE]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Below-Wheel Editorial Title & Dynamic Active Slice Details */}
          <WpReveal variant="fade-up" className="mt-10 sm:mt-12 text-center max-w-2xl mx-auto">
            <p className="tlb-kicker-light">{activeSlice.eyebrow}</p>
            <h2
              className="font-serif font-medium text-[#001F19] leading-[1.06] tracking-[-0.03em] mt-3"
              style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.5rem)' }}
            >
              Every batch. <span className="font-editorial-italic text-[#063D30]">Its own identity.</span>
            </h2>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className="mt-4 space-y-5"
              >
                <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
                  {activeSlice.description}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onOrderCategory(activeSlice.categoryQuery)}
                    className="inline-flex items-center gap-2 px-6 py-3 tlb-btn-dark text-[11px] uppercase cursor-pointer"
                  >
                    <Shirt className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                    <span>Explore {activeSlice.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F5F4DC] border border-[#D9DFCE] text-[11px] font-heading font-semibold uppercase tracking-[0.11em] text-[#063D30]">
                    <Ruler className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
                    {activeSlice.spec}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </WpReveal>
        </div>
      </section>

      {/* ====================================================================
          BAND 5 — COMMUNITY / STUDENT SEGMENT STRIP (Deep Forest #063D30)
          ==================================================================== */}
      <section className="w-full bg-[#063D30] tlb-bg-grid-dark py-12 sm:py-14 overflow-hidden">
        <p className="flex items-center justify-center gap-2 text-center font-heading text-[10px] font-bold uppercase tracking-[0.24em] text-[#C8F34A] mb-7 px-4">
          <Users className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          Behind every batch is a community that wears it together
        </p>
        <div className="tlb-marquee-wrap w-full overflow-hidden">
          <div className="tlb-marquee-track gap-4 px-2">
            {[...INSTITUTION_SEGMENTS, ...INSTITUTION_SEGMENTS].map((seg, i) => (
              <div
                key={`${seg.name}-${i}`}
                className="w-[228px] sm:w-[260px] h-[94px] shrink-0 tlb-card px-5 flex items-center gap-3.5 text-left"
              >
                <div className="tlb-icon-box-sm">
                  {i % 2 === 0 ? (
                    <GraduationCap className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                  ) : (
                    <Building2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <span className="block font-serif font-medium text-base text-[#001F19] leading-tight truncate">
                    {seg.name}
                  </span>
                  <span className="block font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-[#43544B] mt-1 truncate">
                    {seg.subtitle}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          BAND 6 — ASYMMETRIC LIFESTYLE EDITORIAL GRID (7/5 Split)
          ==================================================================== */}
      <section
        className="w-full bg-[#001F19] py-10 sm:py-14 px-4 sm:px-6 lg:px-10"
        onMouseEnter={() => setCarouselPaused(true)}
        onMouseLeave={() => setCarouselPaused(false)}
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left 7 Columns — Large Authentic Lifestyle Photograph */}
          <div className="lg:col-span-7 relative min-h-[360px] sm:min-h-[480px] lg:min-h-[560px] rounded-[22px] overflow-hidden bg-[#022C23] border border-[#A5C99A]/18 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0.3, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.3 }}
                transition={{ duration: 0.55 }}
                className="absolute inset-0"
              >
                <ResilientImage
                  src={activeSlide.image}
                  alt={activeSlide.eyebrow}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#001F19]/65 via-transparent to-transparent" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-[#C8F34A] bg-[#001F19]/82 border border-[#C8F34A]/30 rounded-full backdrop-blur-md px-3.5 py-1.5">
                <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                {activeSlide.tag}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 font-serif-editorial text-sm text-[#F5F4DC]/95">
                <MapPin className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                {activeSlide.meta}
              </span>
            </div>
          </div>

          {/* Right 5 Columns — Contrasting Warm Ivory Editorial Panel */}
          <div className="lg:col-span-5 tlb-card-ivory text-[#063D30] p-8 sm:p-12 lg:p-14 flex flex-col justify-between min-h-[360px] lg:min-h-[560px]">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-[#063D30]">
                  <Quote className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
                  {activeSlide.eyebrow}
                </span>
                <div className="flex items-center gap-0.5 text-[#063D30]" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-[#063D30] text-[#063D30]" />
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-5"
                >
                  <blockquote className="font-serif font-medium text-2xl sm:text-[30px] leading-[1.28] text-[#001F19]">
                    &ldquo;{activeSlide.quote}&rdquo;
                  </blockquote>
                  <p className="inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#063D30]">
                    <GraduationCap className="w-4 h-4 text-[#39B96B]" aria-hidden="true" />
                    <span>{activeSlide.author}</span>
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="pt-8 flex items-center justify-between gap-4 border-t border-[#063D30]/15 mt-8">
              <div className="flex items-center gap-2">
                {spotlightSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Show story ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === slideIdx % spotlightSlides.length
                        ? 'w-8 bg-[#063D30]'
                        : 'w-2 bg-[#063D30]/25 hover:bg-[#063D30]/55'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + spotlightSlides.length) % spotlightSlides.length)
                  }
                  aria-label="Previous story"
                  className="w-9 h-9 rounded-[10px] border border-[#063D30]/25 bg-[#FFFFFF] flex items-center justify-center text-[#063D30] hover:bg-[#063D30] hover:text-[#C8F34A] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % spotlightSlides.length)}
                  aria-label="Next story"
                  className="w-9 h-9 rounded-[10px] border border-[#063D30]/25 bg-[#FFFFFF] flex items-center justify-center text-[#063D30] hover:bg-[#063D30] hover:text-[#C8F34A] transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFormOpen((v) => !v)}
                  className="ml-1 inline-flex items-center gap-1.5 px-3 py-2 tlb-btn-secondary text-[10px] uppercase cursor-pointer"
                >
                  <Quote className="w-3 h-3" aria-hidden="true" />
                  <span>{reviewFormOpen ? 'Close' : 'Share'}</span>
                </button>
              </div>
            </div>

            {/* Expandable Real Firestore Review Form */}
            <AnimatePresence>
              {reviewFormOpen && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  onSubmit={handleReviewSubmit}
                  className="overflow-hidden"
                >
                  <div className="pt-6 space-y-3 border-t border-[#063D30]/15 mt-6">
                    {reviewSubmitted ? (
                      <div className="flex items-center gap-2 text-sm text-[#063D30] font-medium">
                        <CheckCircle2 className="w-4 h-4 text-[#39B96B]" />
                        Thank you. Your review was submitted for moderation.
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="Your name"
                            value={reviewerName}
                            onChange={(e) => setReviewerName(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs tlb-input"
                          />
                          <input
                            type="text"
                            required
                            placeholder="School / Batch"
                            value={schoolName}
                            onChange={(e) => setSchoolName(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs tlb-input"
                          />
                        </div>
                        <textarea
                          rows={2}
                          required
                          placeholder="Share your experience with THE LAST BENCH..."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-xs tlb-input"
                        />
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-1 text-xs text-[#063D30]">
                            <span className="mr-1 font-semibold">Rating:</span>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => setRating(n)}
                                aria-label={`Rate ${n} stars`}
                                className="p-0.5 cursor-pointer"
                              >
                                <Star
                                  className={`w-4 h-4 transition-colors ${
                                    rating >= n
                                      ? 'fill-[#063D30] text-[#063D30]'
                                      : 'text-[#063D30]/30'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <ProgressSubmitButton
                            type="submit"
                            loading={reviewBusy}
                            loadingLabel="Sending..."
                            className="px-4 py-2 tlb-btn-dark text-[11px] uppercase cursor-pointer"
                          >
                            Submit
                          </ProgressSubmitButton>
                        </div>
                      </>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ====================================================================
          BAND 7 — SPLIT CUSTOMIZATION COMPARISON (50/50 Ivory vs Midnight)
          ==================================================================== */}
      <section className="w-full grid grid-cols-1 lg:grid-cols-2">
        {/* Left: Warm Ivory Editorial Narrative */}
        <div className="bg-[#F5F4DC] tlb-bg-dot-ivory text-[#001F19] px-8 sm:px-14 lg:px-20 py-20 sm:py-28 flex flex-col justify-center">
          <WpReveal variant="fade-left" className="max-w-lg space-y-6">
            <p className="tlb-kicker-light">From concept to batch handover</p>
            <WpDivider tone="light" />
            <h2
              className="font-serif font-medium text-[#001F19] leading-[1.06] tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.45rem)' }}
            >
              From low-key ideas to your own <span className="font-editorial-italic text-[#063D30]">batch identity.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#202823]/82 leading-relaxed">
              Most batch orders get stuck chasing scattered printers, inconsistent sizing, and
              watered-down mockups. THE LAST BENCH brings design direction, fabric sourcing,
              embroidery, and milestone tracking into one thoughtful workflow.
            </p>
            <p className="text-sm text-[#43544B] leading-relaxed">
              Every taka of your batch budget goes into apparel students feel proud wearing on
              campus — and keeping long after graduation.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('custom-order')}
                className="inline-flex items-center gap-2 px-6 py-3 tlb-btn-dark text-[11px] uppercase cursor-pointer"
              >
                <Scissors className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                <span>Start Custom Batch</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-2 px-6 py-3 tlb-btn-secondary text-[11px] uppercase cursor-pointer"
              >
                <Shirt className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Browse Silhouettes</span>
              </button>
            </div>
          </WpReveal>
        </div>

        {/* Right: Midnight Visual Stage Contrasting Standard vs TLB Fresh Lime Pillar */}
        <div className="bg-[#001F19] tlb-bg-grid-dark px-6 sm:px-12 lg:px-16 py-20 sm:py-24 flex items-end justify-center gap-5 sm:gap-8">
          {/* Muted Traditional Printer Box */}
          <div className="w-36 sm:w-44 pb-3 flex flex-col items-center">
            <div className="w-full rounded-[16px] bg-[#3A433E]/55 border border-[#A5C99A]/15 px-4 py-7 text-center text-[#F5F4DC]/75">
              <Minus className="w-4 h-4 mx-auto mb-3 opacity-60" aria-hidden="true" />
              <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] leading-relaxed">
                Generic bulk prints with zero design direction
              </p>
            </div>
            <span className="mt-3 font-heading text-[9px] font-medium uppercase tracking-[0.16em] text-[#A5C99A]/60 text-center">
              Standard Print Shop
            </span>
          </div>

          {/* Towering Fresh Lime THE LAST BENCH Column */}
          <div className="w-56 sm:w-72 flex flex-col items-center">
            <div className="w-full rounded-[22px] bg-gradient-to-b from-[#D9FA70] to-[#C2EF3E] text-[#001F19] p-6 sm:p-7 shadow-[0_26px_64px_-18px_rgba(200,243,74,0.5),inset_0_1px_0_rgba(255,255,255,0.75)] space-y-4">
              <p className="flex items-center justify-center gap-2 font-heading text-[10px] font-extrabold uppercase tracking-[0.16em] border-b border-[#001F19]/20 pb-3">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Included With Every Batch
              </p>
              <ul className="space-y-2.5 text-[11px] font-heading font-bold uppercase tracking-[0.05em]">
                {[
                  { icon: Shirt, label: 'Custom Hoodies & Fleece' },
                  { icon: Award, label: 'Varsity & Outerwear' },
                  { icon: Layers, label: 'Oversized Campus Tees' },
                  { icon: Palette, label: 'Free Design on 150+ Hoodies' },
                  { icon: Eye, label: 'Digital Mockup Approval' },
                  { icon: Tag, label: 'Individual Names & Rolls' },
                  { icon: Scissors, label: 'High-Density Embroidery' },
                  { icon: ShieldCheck, label: 'Full Quality Inspection' },
                  { icon: PackageCheck, label: 'Live Order Tracking' },
                  { icon: Truck, label: 'Nationwide BD Delivery' },
                ].map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-2.5 leading-tight">
                    <span className="w-5 h-5 rounded-[6px] bg-[#001F19]/10 flex items-center justify-center shrink-0">
                      <Icon className="w-3 h-3 text-[#063D30]" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-center">
              <TlbDeskLockupSvg variant="dark" layout="wordmark" className="w-40 sm:w-48 h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          BAND 8 — IMMERSIVE PRODUCT SHOWCASE (Rich Emerald Gradient)
          ==================================================================== */}
      <section className="relative w-full tlb-emerald-gradient py-24 sm:py-32 px-4 sm:px-6 lg:px-10 overflow-hidden text-[#FFFFFF]">
        {/* Organic CSS leaf shapes behind the floating showcase frame */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[340px] rotate-[-16deg] rounded-[100%_0_100%_0] bg-[#39B96B]/28 blur-sm"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-[54%] right-[14%] w-52 h-32 rotate-[28deg] rounded-[100%_0_100%_0] bg-[#C8F34A]/22"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-5xl mx-auto">
          {/* Editorial Tablet & Mobile Floating Showcase Frame */}
          <div className="relative mx-auto max-w-3xl">
            <div className="rounded-[24px] bg-[#001F19] p-3 sm:p-4 border border-[#A5C99A]/25 shadow-[0_38px_80px_-20px_rgba(0,0,0,0.65)]">
              <div className="rounded-[16px] bg-[#FFFFFF] text-[#202823] overflow-hidden">
                {/* Browser-style minimalist header */}
                <div className="bg-[#F5F4DC] border-b border-[#D9DFCE] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#063D30]/25" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#063D30]/25" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#39B96B]" />
                    <span className="ml-2 inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-[#063D30]">
                      <Scissors className="w-3 h-3 text-[#39B96B]" aria-hidden="true" />
                      THE LAST BENCH · Batch Studio
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-[#FFFFFF] p-1 rounded-full border border-[#D9DFCE]">
                    {(
                      [
                        ['estimator', 'Estimator', Calculator],
                        ['tracker', 'Tracker', PackageCheck],
                        ['fit', 'Fit Matrix', Ruler],
                      ] as const
                    ).map(([id, label, Icon]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setConsoleTab(id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-heading font-bold uppercase tracking-[0.1em] transition-all cursor-pointer ${
                          consoleTab === id
                            ? 'bg-[#063D30] text-[#C8F34A] shadow-sm'
                            : 'text-[#43544B] hover:text-[#063D30]'
                        }`}
                      >
                        <Icon className="w-3 h-3" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Interactive Body */}
                <div className="p-5 sm:p-8 min-h-[280px] flex flex-col justify-between">
                  {consoleTab === 'estimator' && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-7 space-y-5">
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              ['hoodie', 'Batch Hoodie'],
                              ['varsity', 'Varsity Jacket'],
                              ['tee', 'Oversized Tee'],
                            ] as const
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setEstGarment(id)}
                              className={`px-3.5 py-1.5 rounded-[3px] text-[11px] font-heading font-semibold uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                                estGarment === id
                                  ? 'bg-[#063D30] text-[#F5F4DC] border-[#063D30]'
                                  : 'bg-[#FAF9EC] text-[#063D30] border-[#D9DFCE]'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-medium text-[#43544B] mb-2">
                            <span>Estimated Batch Quantity</span>
                            <span className="font-bold text-[#063D30] tabular-nums">{estQty} pcs</span>
                          </div>
                          <input
                            type="range"
                            min={25}
                            max={250}
                            step={5}
                            value={estQty}
                            onChange={(e) => setEstQty(Number(e.target.value))}
                            className="w-full accent-[#063D30] cursor-pointer"
                            aria-label="Estimated batch quantity"
                          />
                          <div className="flex justify-between text-[10px] text-[#43544B]/70 mt-1 tabular-nums">
                            <span>25 pcs</span>
                            <span>150+ Free Hoodie Design</span>
                            <span>250 pcs</span>
                          </div>
                        </div>
                      </div>
                      <div className="md:col-span-5 tlb-card-ivory p-5 space-y-3">
                        <p className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-[#063D30]/75">
                          <BadgeCheck className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
                          Batch Eligibility
                        </p>
                        <p className="font-serif text-2xl font-medium text-[#001F19]">
                          {estTierLabel}
                        </p>
                        <p className="text-xs text-[#43544B] leading-relaxed">
                          {freeDesignUnlocked
                            ? 'Unlocked: Free professional design service on your confirmed hoodie batch.'
                            : 'Request a custom quote tailored to your fabric, print, and embroidery choices.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('custom-order')}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 tlb-btn-dark text-[10px] uppercase cursor-pointer"
                        >
                          <Calculator className="w-3 h-3 text-[#C8F34A]" aria-hidden="true" />
                          <span>Request Exact Quote</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {consoleTab === 'tracker' && (
                    <div className="space-y-5">
                      <p className="font-serif text-xl text-[#001F19]">
                        Transparent production milestones, from mockup to handover.
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          { icon: Palette, label: '01 · Design Mockup', desc: 'Artwork & crest approval' },
                          { icon: Scissors, label: '02 · Cutting', desc: 'Fabric & size batching' },
                          { icon: PackageCheck, label: '03 · QC Check', desc: 'Stitch & print inspection' },
                          { icon: Truck, label: '04 · Dispatch', desc: 'Nationwide BD delivery' },
                        ].map((step) => {
                          const Icon = step.icon;
                          return (
                            <div
                              key={step.label}
                              className="bg-[#FAF9EC] border border-[#D9DFCE] p-4 space-y-2"
                            >
                              <Icon className="w-4 h-4 text-[#063D30]" aria-hidden="true" />
                              <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.08em] text-[#001F19]">
                                {step.label}
                              </p>
                              <p className="text-[11px] text-[#43544B]">{step.desc}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {consoleTab === 'fit' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                      <div className="aspect-[16/10] overflow-hidden bg-[#063D30]">
                        <ResilientImage
                          src={BRAND_IMAGES.heroCampus}
                          alt="The Last Bench hoodie and oversized tee silhouettes"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-3">
                        <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#063D30]">
                          Unisex Campus Sizing
                        </p>
                        <p className="font-serif text-xl text-[#001F19]">
                          Balanced relaxed cuts from XS to XXL.
                        </p>
                        <p className="text-xs text-[#43544B] leading-relaxed">
                          Collect batch sizes effortlessly across every classmate with consistent
                          garment measurements across hoodies, jackets, and oversized tees.
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('shop')}
                          className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold uppercase tracking-[0.12em] text-[#063D30] underline underline-offset-4 cursor-pointer"
                        >
                          View All Silhouettes
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Centered Editorial Heading Beneath Showcase */}
          <div className="text-center max-w-2xl mx-auto mt-14 space-y-4">
            <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8F34A]">
              Designed Around Your Batch
            </p>
            <h2
              className="font-serif font-medium text-[#FFFFFF] leading-[1.1] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.6rem)' }}
            >
              Your identity. Your style.
            </h2>
            <p className="text-sm sm:text-base text-[#F5F4DC]/85 leading-relaxed">
              Designed around the people and moments that make your batch unique — bringing
              discovery, custom mockups, bulk coordination, and tracking into one calm experience.
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================================
          BAND 9 — LIVE CATALOG / EDITORIAL COLLECTION PREVIEW (White)
          ==================================================================== */}
      <section className="w-full bg-[#FFFFFF] py-20 sm:py-24 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1360px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D9DFCE] pb-6">
            <div className="space-y-2.5">
              <p className="tlb-kicker-light">The Collection</p>
              <h2
                className="font-serif font-medium text-[#001F19] leading-[1.06]"
                style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}
              >
                Pieces made to <span className="font-editorial-italic text-[#063D30]">keep.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {products.length > 0 && (
                <LayoutGroup id="tlb-home-cat-filter">
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-heading font-bold uppercase tracking-[0.09em] border transition-all cursor-pointer ${
                        activeCategory === cat
                          ? 'bg-[#063D30] text-[#C8F34A] border-[#063D30] shadow-sm'
                          : 'bg-[#FFFFFF] text-[#063D30] border-[#D9DFCE] hover:border-[#063D30]'
                      }`}
                    >
                      <Tag className="w-3 h-3" aria-hidden="true" />
                      <span>{cat}</span>
                    </button>
                  ))}
                </LayoutGroup>
              )}
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="ml-1 inline-flex items-center gap-1.5 px-4 py-2 tlb-btn-secondary text-[11px] uppercase cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {loadingCatalog ? (
            <CatalogSkeletonGrid count={3} />
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col tlb-card-lux wp-card-lift overflow-hidden"
                >
                  <div className="relative wp-img-zoom aspect-[4/5] overflow-hidden bg-[#F5F4DC]">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="w-full h-full block cursor-pointer"
                      aria-label={`View ${product.name}`}
                    >
                      <ResilientImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </button>
                    <div className="absolute top-3 right-3">
                      <LiquidHeartButton
                        saved={isSaved(product.id)}
                        onToggle={() => toggleSaved(product.id)}
                        label={`Save ${product.name}`}
                      />
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[10px] font-heading font-bold uppercase tracking-[0.13em] text-[#43544B]">
                        <span className="inline-flex items-center gap-1">
                          <Shirt className="w-3 h-3 text-[#39B96B]" aria-hidden="true" />
                          {product.category}
                        </span>
                        <div className="flex items-center gap-1">
                          {product.colors.slice(0, 3).map((c) => (
                            <span
                              key={c}
                              className="w-2.5 h-2.5 rounded-full border border-[#001F19]/25"
                              style={{ backgroundColor: SWATCH_COLORS[c] || '#063D30' }}
                              title={c}
                            />
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="mt-1.5 text-left font-serif text-xl font-medium text-[#001F19] group-hover:text-[#063D30] cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#D9DFCE]">
                      <span className="font-mono text-sm font-bold text-[#063D30]">
                        ৳{product.basePriceBdt.toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F4DC] text-[10px] font-heading font-bold uppercase tracking-[0.1em] text-[#063D30]">
                        <Layers className="w-3 h-3 text-[#39B96B]" aria-hidden="true" />
                        MOQ {product.moq}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'Batch Hoodies',
                  sub: 'Heavyweight fleece · Custom crest embroidery',
                  img: BRAND_IMAGES.batchHoodie,
                  cat: 'Custom Hoodies',
                },
                {
                  title: 'Varsity Jackets',
                  sub: 'Structured outerwear · Batch colors',
                  img: BRAND_IMAGES.varsityJacket,
                  cat: 'Varsity Jackets',
                },
                {
                  title: 'Oversized T-Shirts',
                  sub: 'Breathable cotton · Rag day & club drops',
                  img: BRAND_IMAGES.farewellTee,
                  cat: 'Oversized T-Shirts',
                },
              ].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onOrderCategory(item.cat)}
                  className="group text-left tlb-card-lux overflow-hidden cursor-pointer"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-[#F5F4DC]">
                    <ResilientImage
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-medium text-[#001F19]">{item.title}</h3>
                      <p className="text-xs text-[#43544B] mt-1">{item.sub}</p>
                    </div>
                    <span className="tlb-icon-box-sm">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          BAND 9.5 — EDITORIAL LOOKBOOK GALLERY (Warm Ivory #F5F4DC)
          ==================================================================== */}
      <section className="w-full bg-[#F5F4DC] tlb-bg-dot-ivory py-20 sm:py-28 px-4 sm:px-6 lg:px-10 border-t border-[#D9DFCE]">
        <div className="max-w-[1440px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <p className="tlb-kicker-light">Visual Journal · Authentic Moments</p>
              <h2
                className="font-serif font-medium text-[#001F19] leading-[1.06]"
                style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
              >
                Worn on campus.{' '}
                <span className="font-editorial-italic text-[#063D30]">Kept for life.</span>
              </h2>
            </div>
            <p className="text-sm text-[#43544B] max-w-md leading-relaxed">
              From late-night batch designs to farewell evenings and campus corridors — real fabrics,
              real silhouettes, and stories meant to outlast the final bell.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {LOOKBOOK_GALLERY.map((item, idx) => (
              <figure
                key={item.src}
                className={`group wp-img-zoom wp-card-lift relative overflow-hidden rounded-[18px] bg-[#001F19] border border-[#063D30]/12 shadow-[0_14px_34px_-20px_rgba(0,31,25,0.4)] ${
                  idx === 0 || idx === 5
                    ? 'col-span-2 aspect-[16/10]'
                    : 'aspect-[4/5]'
                }`}
              >
                <ResilientImage
                  src={item.src}
                  alt={item.alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#001F19]/82 via-[#001F19]/12 to-transparent opacity-92 group-hover:opacity-100 transition-opacity" />
                <figcaption className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-[#F5F4DC]">
                  <span className="inline-flex items-center gap-1.5 font-heading text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] text-[#C8F34A]">
                    <Camera className="w-3 h-3" aria-hidden="true" />
                    <span className="font-mono">{String(idx + 1).padStart(2, '0')}</span>
                    <span>· {item.label}</span>
                  </span>
                  <span className="block font-serif text-base sm:text-lg leading-snug mt-1">
                    {item.caption}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          BAND 9.8 — WORDPRESS-STYLE INTERACTIVE FAQ ACCORDION (#FFFFFF)
          ==================================================================== */}
      <section className="w-full bg-[#FFFFFF] py-20 sm:py-28 px-4 sm:px-6 lg:px-10 border-t border-[#D9DFCE]">
        <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <WpReveal variant="fade-left" className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
            <p className="tlb-kicker-light">Questions &amp; Answers</p>
            <h2
              className="font-serif font-medium text-[#001F19] leading-[1.06] tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}
            >
              Clear details before your batch{' '}
              <span className="font-editorial-italic text-[#063D30]">begins.</span>
            </h2>
            <WpDivider tone="light" />
            <p className="text-sm sm:text-[15px] text-[#43544B] leading-relaxed">
              Straightforward answers on minimums, design support, sizing, individual names, and
              nationwide delivery from our Dhaka studio.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('custom-order')}
                className="inline-flex items-center gap-2 px-6 py-3 tlb-btn-dark text-[11px] uppercase cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                <span>Ask Our Team</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 px-6 py-3 tlb-btn-secondary text-[11px] uppercase cursor-pointer"
              >
                <span>Contact Studio</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </WpReveal>

          <WpReveal variant="fade-right" delay={0.1} className="lg:col-span-7">
            <WpAccordion
              tone="light"
              defaultOpenIndex={0}
              items={
                [
                  {
                    id: 'faq-moq',
                    tag: 'Minimum Order',
                    question: 'What is the minimum order quantity for custom batch merch?',
                    answer:
                      'Minimums vary by silhouette — typically starting from lower batch sizes for tees and scaling smoothly for custom hoodies and varsity jackets. Every product card displays its exact MOQ, and you can also request a tailored batch quote.',
                  },
                  {
                    id: 'faq-design',
                    tag: 'Design Service',
                    question: 'Do you help design our batch crest and mockups?',
                    answer:
                      'Yes. You can send your own sketch, logo, or batch theme and our Dhaka studio will prepare clean digital mockups before production starts. Confirmed custom hoodie batches over 150 pieces unlock complimentary design service.',
                  },
                  {
                    id: 'faq-names',
                    tag: 'Personalization',
                    question: 'Can each classmate add their own name, nickname, or roll number?',
                    answer:
                      'Yes. We support individual student names, roll numbers, house tags, and custom sleeve or back embroidery across batch orders. Any personalization fee is shown transparently when you customize.',
                  },
                  {
                    id: 'faq-sizing',
                    tag: 'Fit & Sizes',
                    question: 'Which sizes are available across your silhouettes?',
                    answer:
                      'We offer consistent relaxed unisex campus sizing from XS to XXL across hoodies, varsity jackets, and oversized tees, so batch committees can collect sizes confidently using our Size Chart.',
                  },
                  {
                    id: 'faq-payment',
                    tag: 'Payment & Delivery',
                    question: 'How do payments and nationwide delivery work?',
                    answer:
                      'You can submit an order reservation or custom quote online, then confirm payment via bKash, Nagad, Bank Transfer, or Cash on Delivery options as noted on your invoice. We track every milestone live and deliver across Bangladesh.',
                  },
                  {
                    id: 'faq-track',
                    tag: 'Order Tracking',
                    question: 'How can our batch committee follow production progress?',
                    answer:
                      'Every confirmed order receives a reference code and 4-digit tracking PIN so your committee can check live stages — from mockup approval and cutting to quality inspection and dispatch — inside the Track Order page.',
                  },
                ] as WpAccordionItem[]
              }
            />
          </WpReveal>
        </div>
      </section>

      {/* ====================================================================
          BAND 10 — FINAL INVERTED SEMICIRCULAR COLLAGE CTA (Midnight #001F19)
          ==================================================================== */}
      <section className="relative w-full bg-[#001F19] text-[#F5F4DC] overflow-hidden pt-20 sm:pt-28 pb-10">
        {/* Semicircular photographic collage arc across the upper half */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[140vw] max-w-[1220px] sm:w-[1050px] opacity-85"
          aria-hidden="true"
        >
          <svg viewBox="0 0 1000 540" className="w-full h-auto">
            <defs>
              {HERO_RING_OUTER.filter((w) => w.kind === 'photo' && (w.start >= 240 || w.end <= 120)).map(
                (w) => (
                  <clipPath key={`cpb-${w.id}`} id={`clipb-${w.id}`}>
                    <path d={wedgePath(500, 520, 290, 485, w.start, w.end)} />
                  </clipPath>
                ),
              )}
            </defs>
            {HERO_RING_OUTER.filter((w) => w.start >= 240 || w.end <= 120).map((w) => {
              const d = wedgePath(500, 520, 290, 485, w.start, w.end);
              const midRad = ((((w.start + w.end) / 2) - 90) * Math.PI) / 180;
              const cx = 500 + 388 * Math.cos(midRad);
              const cy = 520 + 388 * Math.sin(midRad);

              if (w.kind === 'photo' && typeof w.photoIdx === 'number') {
                const img = HERO_MOSAIC_IMAGES[(w.photoIdx + 2) % HERO_MOSAIC_IMAGES.length];
                return (
                  <g key={`bot-${w.id}`} clipPath={`url(#clipb-${w.id})`}>
                    <image
                      href={img.src}
                      x={cx - 170}
                      y={cy - 170}
                      width="340"
                      height="340"
                      preserveAspectRatio="xMidYMid slice"
                    />
                    <path d={d} fill="rgba(0,31,25,0.32)" />
                  </g>
                );
              }
              return (
                <path
                  key={`bot-${w.id}`}
                  d={d}
                  fill={w.kind === 'lime' ? '#39B96B' : '#063D30'}
                  opacity={0.7}
                />
              );
            })}
          </svg>
        </div>

        {/* Uncluttered Central Arch CTA */}
        <WpReveal variant="zoom-in" className="relative z-10 max-w-2xl mx-auto text-center px-6 pt-28 sm:pt-44 pb-16 space-y-6">
          <p className="tlb-kicker-dark">Ready to Begin?</p>
          <h2
            className="font-serif font-medium text-[#C8F34A] leading-[1.06] tracking-[-0.03em]"
            style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4.1rem)' }}
          >
            Make your last days <span className="font-editorial-italic text-[#FFFFFF]">last forever.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#F5F4DC]/85 leading-relaxed max-w-lg mx-auto">
            Turn your batch memories into something you can wear, share, and keep. We collaborate
            with your committee from first sketch to final campus handover.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('custom-order')}
              className="inline-flex items-center gap-2 px-7 py-3.5 tlb-btn-primary text-xs cursor-pointer"
            >
              <Scissors className="w-4 h-4" aria-hidden="true" />
              <span>Start Your Batch Collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('track')}
              className="inline-flex items-center gap-2 px-6 py-3.5 tlb-btn-ghost-dark text-xs uppercase cursor-pointer"
            >
              <PackageCheck className="w-4 h-4 text-[#C8F34A]" aria-hidden="true" />
              <span>Track an Order</span>
            </button>
          </div>
        </WpReveal>

        {/* Quiet Oversized Brand Wordmark Across the Bottom Edge */}
        <div
          className="relative z-0 w-full overflow-hidden select-none pointer-events-none leading-[0.82] text-center pt-4"
          aria-hidden="true"
        >
          <span
            className="block font-serif font-medium tracking-[-0.04em] text-[#063D30]/55 whitespace-nowrap"
            style={{ fontSize: 'clamp(3.6rem, 13.5vw, 13.5rem)' }}
          >
            the last bench
          </span>
        </div>
      </section>
    </div>
  );
};
