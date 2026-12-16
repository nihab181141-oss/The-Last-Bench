import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { routeToPath } from '../lib/seo';
import { CategoryRecord } from '../types/domain';

interface CollectionsPageProps {
  categories: CategoryRecord[];
  loadingCatalog?: boolean;
  onSelectCollectionCategory: (category: string) => void;
  onStartCustomOrder: () => void;
}

export const CollectionsPage: React.FC<CollectionsPageProps> = ({
  categories,
  loadingCatalog = false,
  onSelectCollectionCategory,
  onStartCustomOrder,
}) => {
  return (
    <div className="pt-6 sm:pt-10 space-y-7 sm:space-y-8">
      <div className="border-b-2 border-[#111111]/20 pb-6 sm:pb-7 space-y-2.5">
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
          Explore student clothing and institutional merchandise categories in Bangladesh—from batch
          hoodies and oversized t-shirts to varsity jackets and farewell apparel.
        </p>
      </div>

      {loadingCatalog ? (
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-8 text-sm font-sugo text-[#555555]">
          Loading active categories...
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-3xl bg-[#FAF7EC] playful-card p-8 sm:p-12 text-center space-y-4">
          <h2 className="font-bauhaus uppercase text-2xl sm:text-4xl text-[#111111]">
            NO COLLECTIONS PUBLISHED YET.
          </h2>
          <p className="text-sm text-[#111111]/80 max-w-lg mx-auto leading-relaxed">
            Merchandise collections will appear here once published from the admin console. Need
            custom apparel for your school or graduating batch? Request a custom quote below.
          </p>
          <div className="pt-2">
            <a
              href={routeToPath('custom-order')}
              onClick={(e) => {
                e.preventDefault();
                onStartCustomOrder();
              }}
              className="min-h-[48px] px-7 py-3.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer inline-flex items-center justify-center"
            >
              START CUSTOM ORDER →
            </a>
          </div>
        </div>
      ) : (
        <div className="divide-y-2 divide-[#111111]/15 rounded-3xl bg-[#FAF7EC] playful-card overflow-hidden">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#E7E1CC]/45 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="font-sugo text-sm sm:text-base text-[#123D32] font-bold">
                  0{idx + 1}
                </div>
                <h2 className="font-bauhaus uppercase text-2xl sm:text-3xl text-[#111111] leading-none">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-sm text-[#111111]/80 max-w-xl">{cat.description}</p>
                )}
              </div>

              <a
                href={routeToPath('shop')}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCollectionCategory(cat.name);
                }}
                className="min-h-[44px] py-2.5 px-6 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2 playful-btn cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span>BROWSE {cat.name}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
