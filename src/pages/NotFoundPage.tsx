import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { AppRoute } from '../components/Layout';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from '../components/TlbStackedCrestSvg';
import { routeToPath } from '../lib/seo';

interface NotFoundPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <div className="pt-8 sm:pt-12 pb-6">
      <section className="rounded-3xl bg-[#FAF7EC] playful-card p-6 sm:p-10 lg:p-12 max-w-3xl space-y-6">
        <div className="inline-flex items-center gap-2.5 text-[#123D32]">
          <TlbStackedCrestSvg className="w-10 h-10 shrink-0 text-[#123D32]" />
          <span className="font-ethnocentric text-[10px] sm:text-xs uppercase tracking-[0.14em]">
            ERROR 404 · PAGE NOT FOUND
          </span>
        </div>

        <h1
          className="font-bauhaus uppercase text-[#111111] leading-[0.94] text-balance"
          style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4rem)' }}
        >
          WRONG BENCH.{' '}
          <span className="font-atomic text-[#123D32] inline-block -rotate-1 origin-left">
            PAGE NOT FOUND.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-[#111111]/80 leading-relaxed max-w-xl font-medium">
          The page you are looking for has moved or does not exist. Explore our student merchandise
          storefront or start a custom order for your school, college, or campus group.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={routeToPath('home')}
            onClick={(e) => go(e, 'home')}
            className="min-h-[48px] px-6 py-3.5 rounded-full bg-[#123D32] hover:bg-[#0B2A22] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2.5 playful-btn whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>BACK TO HOME</span>
          </a>
          <a
            href={routeToPath('shop')}
            onClick={(e) => go(e, 'shop')}
            className="min-h-[48px] px-6 py-3.5 rounded-full bg-[#FAF7EC] hover:bg-[#111111] hover:text-[#F2EEDB] text-[#111111] font-sugo text-xs sm:text-sm font-bold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 playful-btn whitespace-nowrap"
          >
            <span>BROWSE MERCHANDISE</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div className="pt-4 border-t-2 border-[#111111]/15">
          <TlbDeskLockupSvg className="w-32 h-auto text-[#123D32]/80" />
        </div>
      </section>
    </div>
  );
};
