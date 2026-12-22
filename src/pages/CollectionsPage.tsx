import React from 'react';
import { ArrowRight, ArrowUpRight, Layers, Scissors, Shirt, ShoppingBag, Sparkles, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import { DirectorySkeletonList } from '../components/motion/PremiumInteractions';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { BRAND_IMAGES, CATEGORY_IMAGES } from '../data/foundingCatalog';
import { routeToPath } from '../lib/seo';
import { CategoryRecord, PRODUCT_CATEGORIES } from '../types/domain';

interface CollectionsPageProps {
  categories: CategoryRecord[];
  loadingCatalog?: boolean;
  onSelectCollectionCategory: (category: string) => void;
  onStartCustomOrder: (category?: string) => void;
}

const DEFAULT_CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Custom Hoodies':
    'Heavyweight brushed fleece or French terry hoodies tailored for schools, colleges, and student cohorts.',
  'Oversized T-Shirts':
    'Relaxed drop-shoulder combed cotton tees built for everyday campus lifestyle wear.',
  'Regular T-Shirts':
    'Classic unisex cotton jersey fits suited for large institutional runs, fests, and orientations.',
  'Varsity Jackets':
    'Structured wool-blend and fleece varsity outerwear with chenille patches and custom embroidery.',
  Sweatshirts:
    'Clean crewneck fleece layers ideal for departments, societies, and winter campus events.',
  'Batch Merchandise':
    'Coordinated hoodies, tees, and keepsakes crafted to celebrate graduating school and college batches.',
  'Farewell T-Shirts':
    'Memorable farewell apparel with batch names, inside jokes, and custom back artwork.',
  'Graduation Merchandise':
    'Durable commemorative pieces built for convocation, rag day, and final-year milestones.',
  'Departmental Hoodies':
    'Distinctive department crests, batch years, and individual student names or roll numbers.',
  'Club & Event Merchandise':
    'Rapid-turnaround tees, hoodies, and kits for fests, hackathons, medical/engineering clubs, and debates.',
  'Custom Institutional Apparel':
    'Tailored apparel solutions built around your university, college, or organization guidelines.',
};

export const CollectionsPage: React.FC<CollectionsPageProps> = ({
  categories,
  loadingCatalog = false,
  onSelectCollectionCategory,
  onStartCustomOrder,
}) => {
  const displayList: Array<{ id: string; name: string; description: string }> =
    categories.length > 0
      ? categories
      : PRODUCT_CATEGORIES.map((name, i) => ({
          id: `core-${i}`,
          name,
          description: DEFAULT_CATEGORY_DESCRIPTIONS[name] || '',
        }));

  return (
    <div className="w-full bg-[#FFFFFF]">
      {/* Full-Bleed Photographic Editorial Hero */}
      <section className="relative w-full bg-[#001F19] text-[#F5F4DC] overflow-hidden">
        <ResilientImage
          src={BRAND_IMAGES.garmentLine}
          alt="Curated student merchandise apparel line"
          className="absolute inset-0 w-full h-full object-cover opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#001F19] via-[#001F19]/88 to-[#001F19]/65" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-2xl space-y-5">
            <TlbDeskLockupSvg variant="dark" className="w-28 sm:w-32 h-auto" />
            <span className="tlb-eyebrow-dark">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              Merchandise Editions · Directory
            </span>
            <h1
              className="font-serif font-medium text-[#FFFFFF] leading-[1.04] tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.5rem)' }}
            >
              Find your crew.{' '}
              <span className="font-editorial-italic text-[#C8F34A]">Find your silhouette.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#F5F4DC]/85 max-w-xl leading-relaxed">
              Every custom apparel line we produce in Bangladesh—organized visually so your batch
              committee can compare fits or jump straight into a custom quotation.
            </p>
          </div>

          <a
            href={routeToPath('custom-order')}
            onClick={(e) => {
              e.preventDefault();
              onStartCustomOrder();
            }}
            className="inline-flex items-center gap-2 px-7 py-3.5 tlb-btn-primary text-xs self-start lg:self-auto whitespace-nowrap"
          >
            <Scissors className="w-4 h-4" aria-hidden="true" />
            <span>Request Custom Quote</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Editorial Visual Grid of All Editions */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        {loadingCatalog ? (
          <DirectorySkeletonList rows={6} />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {displayList.map((cat, idx) => {
              const imgSrc =
                CATEGORY_IMAGES[cat.name] || BRAND_IMAGES.batchHoodie;
              return (
                <article
                  key={cat.id}
                  className="group tlb-card-lux flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-[#F5F4DC]">
                    <ResilientImage
                      src={imgSrc}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#001F19]/85 border border-[#C8F34A]/30 backdrop-blur-sm text-[#C8F34A] px-3 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.14em]">
                      <Tag className="w-3 h-3" aria-hidden="true" />
                      Edition <span className="font-mono">{String(idx + 1).padStart(2, '0')}</span>
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                    <div className="space-y-2">
                      <h2 className="flex items-center gap-2.5 font-serif text-2xl font-medium text-[#001F19] leading-snug">
                        <span className="tlb-icon-box-sm">
                          <Shirt className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span>{cat.name}</span>
                      </h2>
                      {cat.description && (
                        <p className="text-xs sm:text-sm text-[#43544B] leading-relaxed">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#D9DFCE]">
                      <a
                        href={routeToPath('shop')}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectCollectionCategory(cat.name);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 tlb-btn-secondary text-[11px] uppercase whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Browse Shop</span>
                      </a>
                      <a
                        href={routeToPath('custom-order')}
                        onClick={(e) => {
                          e.preventDefault();
                          onStartCustomOrder(cat.name);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 tlb-btn-dark text-[11px] uppercase whitespace-nowrap"
                      >
                        <Scissors className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
                        <span>Order Custom</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </motion.div>
        )}
      </section>

      {/* Warm Ivory Bottom Editorial Callout */}
      <section className="w-full bg-[#F5F4DC] tlb-bg-dot-ivory border-t border-[#D9DFCE] py-16 sm:py-20 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#063D30] text-[#C8F34A] font-heading text-[10px] font-bold uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              150+ Hoodie Design Perk
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#001F19] leading-tight">
              Need help creating your{' '}
              <span className="font-editorial-italic text-[#063D30]">batch artwork?</span>
            </h2>
            <p className="text-sm sm:text-base text-[#43544B] leading-relaxed max-w-xl">
              Confirmed hoodie batches exceeding 150 pieces include professional custom design
              support free of charge — from crest digitization to final mockup approval.
            </p>
          </div>
          <div className="lg:col-span-5 aspect-[16/10] rounded-[18px] overflow-hidden bg-[#001F19] border border-[#063D30]/15 shadow-[0_18px_40px_-22px_rgba(0,31,25,0.45)]">
            <ResilientImage
              src={BRAND_IMAGES.heroCampus}
              alt="The Last Bench hoodie and oversized tee models"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
