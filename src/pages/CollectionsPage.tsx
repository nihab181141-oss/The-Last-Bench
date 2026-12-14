import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { TLB_COLLECTIONS } from '../data/foundingCatalog';

interface CollectionsPageProps {
  onSelectCollectionCategory: (category: string) => void;
  onStartCustomOrder: () => void;
}

export const CollectionsPage: React.FC<CollectionsPageProps> = ({
  onSelectCollectionCategory,
  onStartCustomOrder,
}) => {
  return (
    <div className="pt-8 sm:pt-10 space-y-8">
      <div className="border-b border-[#111111]/20 pb-7 space-y-2">
        <div className="inline-flex items-center gap-2.5">
          <TlbStackedCrestSvg className="w-10 h-10 shrink-0 text-[#123D32]" />
          <span className="font-heading text-xs uppercase tracking-[0.18em] text-[#123D32]">
            THE LAST BENCH · OFFICIAL LINES
          </span>
        </div>
        <h1
          className="font-display uppercase text-[#111111] leading-[0.92]"
          style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
        >
          FIND YOUR CREW. FIND YOUR STYLE.
        </h1>
        <p className="text-sm text-[#111111]/75 max-w-2xl">
          Five distinct merchandise lines built for everyday campus wear, graduating batch drops,
          and institutional school heritage.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
        {TLB_COLLECTIONS.map((col, idx) => {
          const isWide = idx < 2;
          return (
            <div
              key={col.id}
              className={`${
                isWide ? 'md:col-span-3' : 'md:col-span-2'
              } group rounded-3xl border border-[#111111]/12 bg-[#FAF7EC] p-4 sm:p-5 flex flex-col justify-between gap-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300`}
            >
              <div>
                <div
                  onClick={() => onSelectCollectionCategory(col.categoryFilter)}
                  className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#111111] cursor-pointer"
                >
                  <ResilientImage
                    src={col.imageUrl}
                    alt={col.name}
                    className="w-full h-full object-cover vintage-photo opacity-90 group-hover:scale-[1.04] transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-3.5 py-1 rounded-full bg-[#111111]/90 text-[#F2EEDB] font-heading text-xs uppercase tracking-wider">
                    LINE {col.code}
                  </span>
                </div>

                <div className="pt-5 px-1 space-y-2">
                  <div className="font-heading text-xs uppercase tracking-[0.14em] text-[#123D32]">
                    {col.subtitle}
                  </div>
                  <h2 className="font-display uppercase text-3xl text-[#111111] leading-none">
                    {col.name}
                  </h2>
                  <p className="text-sm text-[#111111]/75 leading-relaxed">{col.description}</p>
                </div>
              </div>

              <div className="px-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectCollectionCategory(col.categoryFilter)}
                  className="flex-1 py-3 px-5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.14em] inline-flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>SHOP {col.name}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
                {col.id === 'tlb-custom' && (
                  <button
                    type="button"
                    onClick={onStartCustomOrder}
                    className="py-3 px-5 rounded-full border border-[#111111]/30 hover:bg-[#111111] hover:text-[#F2EEDB] text-[#111111] font-heading text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    BULK QUOTE
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
