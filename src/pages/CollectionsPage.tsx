import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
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
      <div className="border-b border-[#111111]/20 pb-6 sm:pb-7 space-y-2">
        <div className="inline-flex items-center gap-2.5">
          <TlbStackedCrestSvg className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 text-[#123D32]" />
          <span className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
            THE LAST BENCH · MERCHANDISE DIRECTORY
          </span>
        </div>
        <h1
          className="font-display uppercase text-[#111111] leading-[0.92] text-balance"
          style={{ fontSize: 'clamp(2.2rem, 5vw, 4.2rem)' }}
        >
          FIND YOUR CREW. FIND YOUR STYLE.
        </h1>
        <p className="text-sm text-[#111111]/75 max-w-2xl">
          Active merchandise lines published directly by THE LAST BENCH studio team.
        </p>
      </div>

      {loadingCatalog ? (
        <div className="rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-8 text-sm text-[#777777]">
          Loading active categories...
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-3xl border border-[#111111]/15 bg-[#FAF7EC] p-8 sm:p-12 text-center space-y-4 shadow-xs">
          <h2 className="font-display uppercase text-2xl sm:text-3xl text-[#111111]">
            NO COLLECTIONS PUBLISHED YET.
          </h2>
          <p className="text-sm text-[#111111]/75 max-w-lg mx-auto leading-relaxed">
            Merchandise collections will appear here once published from the admin console. Need
            custom apparel for your school or graduating batch? Request a custom quote below.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartCustomOrder}
              className="min-h-[48px] px-7 py-3.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              START CUSTOM ORDER →
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#111111]/15 rounded-3xl border border-[#111111]/15 bg-[#FAF7EC] overflow-hidden shadow-xs">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/60 transition-colors"
            >
              <div className="space-y-1">
                <div className="font-mono text-xs text-[#123D32] font-bold">
                  0{idx + 1}
                </div>
                <h2 className="font-display uppercase text-2xl sm:text-3xl text-[#111111] leading-none">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-sm text-[#111111]/75 max-w-xl">{cat.description}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectCollectionCategory(cat.name)}
                className="min-h-[44px] py-2.5 px-6 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span>BROWSE {cat.name}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
