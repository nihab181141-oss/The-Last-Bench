import React from 'react';
import { ArrowUpRight } from 'lucide-react';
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
    <div className="pt-6 sm:pt-10 space-y-7 sm:space-y-8">
      <div className="border-b-2 border-[#111111]/20 pb-6 sm:pb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2.5">
            <TlbStackedCrestSvg className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 text-[#123D32]" />
            <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#123D32]">
              THE LAST BENCH · MERCHANDISE DIRECTORY
            </span>
          </div>
          <h1
            className="font-bauhaus uppercase text-[#111111] leading-[0.92] text-balance"
            style={{ fontSize: 'clamp(2.3rem, 5.2vw, 4.4rem)' }}
          >
            FIND YOUR CREW.{' '}
            <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-left">
              FIND YOUR STYLE.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-[#111111]/80 max-w-2xl font-medium">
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
          className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer inline-flex items-center justify-center self-start lg:self-auto whitespace-nowrap"
        >
          REQUEST CUSTOM QUOTE →
        </a>
      </div>

      {loadingCatalog ? (
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-8 text-sm font-sugo text-[#555555]">
          Loading merchandise directory...
        </div>
      ) : (
        <div className="divide-y-2 divide-[#111111]/15 rounded-3xl bg-[#FAF7EC] playful-card overflow-hidden">
          {displayList.map((cat, idx) => (
            <div
              key={cat.id}
              className="p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#E7E1CC]/45 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="font-sugo text-sm sm:text-base text-[#123D32] font-bold">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#111111] leading-none">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-sm text-[#111111]/80 max-w-xl">{cat.description}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={routeToPath('shop')}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectCollectionCategory(cat.name);
                  }}
                  className="min-h-[44px] py-2.5 px-5 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] text-[#111111] font-sugo text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-1.5 playful-btn cursor-pointer whitespace-nowrap"
                >
                  <span>VIEW IN SHOP</span>
                </a>
                <a
                  href={routeToPath('custom-order')}
                  onClick={(e) => {
                    e.preventDefault();
                    onStartCustomOrder(cat.name);
                  }}
                  className="min-h-[44px] py-2.5 px-5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2 playful-btn cursor-pointer whitespace-nowrap"
                >
                  <span>ORDER CUSTOM</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
