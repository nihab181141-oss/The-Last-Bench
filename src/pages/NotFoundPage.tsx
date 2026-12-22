import React from 'react';
import { ArrowLeft, ArrowUpRight, Compass, ShoppingBag } from 'lucide-react';
import { AppRoute } from '../components/Layout';
import { ResilientImage } from '../components/ResilientImage';
import { TlbDeskLockupSvg } from '../components/TlbDeskLockupSvg';
import { BRAND_IMAGES } from '../data/foundingCatalog';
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
    <section className="relative w-full min-h-[76vh] bg-[#001F19] tlb-bg-grid-dark text-[#F5F4DC] overflow-hidden flex items-center justify-center px-4 sm:px-6 py-24">
      <ResilientImage
        src={BRAND_IMAGES.spotlightLifestyle}
        alt="Students celebrating together outdoors"
        className="absolute inset-0 w-full h-full object-cover opacity-22"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#001F19] via-[#001F19]/82 to-[#001F19]/88" />

      <div className="relative z-10 max-w-2xl mx-auto text-center space-y-6">
        <TlbDeskLockupSvg variant="dark" className="w-36 sm:w-44 h-auto mx-auto" />

        <span className="tlb-eyebrow-dark">
          <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          Error 404 · Page Not Found
        </span>

        <h1
          className="font-serif font-medium text-[#FFFFFF] leading-[1.05] tracking-[-0.03em]"
          style={{ fontSize: 'clamp(2.4rem, 5.2vw, 4.5rem)' }}
        >
          Wrong bench.{' '}
          <span className="font-editorial-italic text-[#C8F34A]">Page not found.</span>
        </h1>

        <p className="text-sm sm:text-base text-[#F5F4DC]/80 leading-relaxed max-w-lg mx-auto">
          The page you&rsquo;re looking for has moved or doesn&rsquo;t exist. Explore our latest
          student lifestyle collection or start a custom batch order for your campus.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
          <a
            href={routeToPath('home')}
            onClick={(e) => go(e, 'home')}
            className="w-full sm:w-auto px-7 py-3.5 tlb-btn-primary text-xs inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </a>
          <a
            href={routeToPath('shop')}
            onClick={(e) => go(e, 'shop')}
            className="w-full sm:w-auto px-7 py-3.5 tlb-btn-ghost-dark text-xs uppercase inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-[#C8F34A]" aria-hidden="true" />
            <span>Explore Collection</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};
