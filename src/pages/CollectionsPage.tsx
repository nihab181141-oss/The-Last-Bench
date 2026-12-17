import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { DirectorySkeletonList } from '../components/motion/PremiumInteractions';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { routeToPath } from '../lib/seo';
import { CategoryRecord, PRODUCT_CATEGORIES } from '../types/domain';

interface CollectionsPageProps {
  categories: CategoryRecord[];
  loadingCatalog?: boolean;
  onSelectCollectionCategory: (category: string) => void;
  onStartCustomOrder: (category?: string) => void;
}

const DEFAULT_CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Custom Hoodies': 'Heavyweight brushed fleece or French terry hoodies tailored for schools, colleges, and student cohorts.',
  'Oversized T-Shirts': 'Relaxed drop-shoulder combed cotton tees built for everyday campus lifestyle wear.',
  'Regular T-Shirts': 'Classic unisex cotton jersey fits suited for large institutional runs, fests, and orientations.',
  'Varsity Jackets': 'Structured wool-blend and fleece varsity outerwear with chenille patches and custom embroidery.',
  Sweatshirts: 'Clean crewneck fleece layers ideal for departments, societies, and winter campus events.',
  'Batch Merchandise': 'Coordinated hoodies, tees, and keepsakes crafted to celebrate graduating school and college batches.',
  'Farewell T-Shirts': 'Memorable farewell apparel with batch names, inside jokes, and custom back artwork.',
  'Graduation Merchandise': 'Durable commemorative pieces built for convocation, rag day, and final-year milestones.',
  'Departmental Hoodies': 'Distinctive department crests, batch years, and individual student names or roll numbers.',
  'Club & Event Merchandise': 'Rapid-turnaround tees, hoodies, and kits for fests, hackathons, medical/engineering clubs, and debates.',
  'Custom Institutional Apparel': 'Tailored apparel solutions built around your university, college, or organization guidelines.',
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
    <div className="pt-8 sm:pt-10 space-y-8">
      <div className="tlb-surface-mint p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <TlbStackedCrestSvg className="w-9 h-9 shrink-0 text-[#073D30]" />
            <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#073D30]">
              THE LAST BENCH · MERCHANDISE DIRECTORY
            </span>
          </div>
          <h1
            className="font-bauhaus uppercase text-[#0F1A16] leading-[0.94] text-balance"
            style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4.1rem)' }}
          >
            FIND YOUR CREW.{' '}
            <span className="font-atomic text-[#073D30] inline-block">FIND YOUR STYLE.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#4D5E57] max-w-2xl font-medium">
            Every custom apparel and student merchandise line we make in Bangladesh—organized so you
            can browse storefront stock or jump straight into a custom batch quote.
          </p>
        </div>

        <a
          href={routeToPath('custom-order')}
          onClick={(e) => {
            e.preventDefault();
            onStartCustomOrder();
          }}
          className="min-h-[44px] px-6 py-2.5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer inline-flex items-center justify-center self-start lg:self-auto whitespace-nowrap"
        >
          REQUEST CUSTOM QUOTE →
        </a>
      </div>

      {loadingCatalog ? (
        <DirectorySkeletonList rows={5} />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="tlb-card divide-y divide-[#D4E5DC] overflow-hidden"
        >
          {displayList.map((cat, idx) => (
            <div
              key={cat.id}
              className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#E1F6EA]/50 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="font-mono text-xs font-bold text-[#073D30] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#0F1A16] leading-none">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-sm text-[#4D5E57] max-w-xl leading-relaxed">
                    {cat.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={routeToPath('shop')}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectCollectionCategory(cat.name);
                  }}
                  className="min-h-[44px] py-2.5 px-5 rounded-full tlb-btn-secondary font-sugo text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>VIEW IN SHOP</span>
                </a>
                <a
                  href={routeToPath('custom-order')}
                  onClick={(e) => {
                    e.preventDefault();
                    onStartCustomOrder(cat.name);
                  }}
                  className="min-h-[44px] py-2.5 px-5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>ORDER CUSTOM</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
};
