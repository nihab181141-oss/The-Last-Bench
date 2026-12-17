import React, { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFirebase } from '../contexts/FirebaseContext';
import { OFFICIAL_SOCIAL_LINKS, routeToPath, SeoRouteId } from '../lib/seo';
import { SiteSettings } from '../types/domain';
import { TlbBenchLogoSvg } from './TlbBenchLogoSvg';
import { TlbDeskLockupSvg } from './TlbDeskLockupSvg';
import { TlbStackedCrestSvg } from './TlbStackedCrestSvg';
import { TlbWordmarkSvg } from './TlbWordmarkSvg';

export type AppRoute =
  | 'home'
  | 'about'
  | 'shop'
  | 'collections'
  | 'custom-order'
  | 'schools'
  | 'ambassadors'
  | 'track'
  | 'contact'
  | 'admin';

interface LayoutProps {
  route: SeoRouteId;
  onNavigate: (route: AppRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  settings: SiteSettings;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  route,
  onNavigate,
  cartCount,
  onOpenCart,
  settings,
  children,
}) => {
  const { user, isAdmin, ambassadorProfile, signInWithGoogle, signOutUser } = useFirebase();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const primaryNav: { id: AppRoute; label: string }[] = [
    { id: 'shop', label: 'SHOP' },
    { id: 'collections', label: 'COLLECTIONS' },
    { id: 'custom-order', label: 'CUSTOM ORDERS' },
    { id: 'track', label: 'TRACK ORDER' },
    { id: 'about', label: 'ABOUT & FAQ' },
    { id: 'contact', label: 'CONTACT' },
  ];

  const allNav: { id: AppRoute; label: string }[] = [
    { id: 'home', label: 'HOME' },
    { id: 'shop', label: 'SHOP' },
    { id: 'collections', label: 'COLLECTIONS' },
    { id: 'custom-order', label: 'CUSTOM ORDERS' },
    { id: 'track', label: 'TRACK ORDER' },
    { id: 'schools', label: 'SCHOOL NETWORK' },
    { id: 'ambassadors', label: 'AMBASSADORS' },
    { id: 'about', label: 'ABOUT & FAQ' },
    { id: 'contact', label: 'CONTACT' },
    ...(isAdmin ? [{ id: 'admin' as AppRoute, label: 'ADMIN CONSOLE' }] : []),
  ];

  const handleNav = (target: AppRoute) => {
    onNavigate(target);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    handleNav(target);
  };

  return (
    /* Thick Black Outer Website Frame — Flush at viewport edge */
    <div className="min-h-screen w-full border-[5px] sm:border-[10px] border-[#000000] paper-texture text-[#111111] flex flex-col">
      {/* Thin Cream Inset Frame Padding */}
      <div className="flex-1 flex flex-col p-2 sm:p-3.5 md:p-4 max-w-[1440px] w-full mx-auto min-w-0">
        {/* Top Slim Sticky Utility Bar */}
        <div className="sticky top-0 z-40 bg-[#F2EEDB]/95 backdrop-blur-sm border-b-2 border-[#111111]/25 mb-2 sm:mb-3 flex items-center justify-between gap-2 py-1.5 px-1.5 sm:px-2 text-[11px] font-sugo font-bold uppercase tracking-[0.08em]">
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <a
              href={routeToPath('home')}
              onClick={(e) => handleLinkClick(e, 'home')}
              className="min-h-[36px] inline-flex items-center gap-2 font-bold text-[#111111] hover:text-[#123D32] transition-colors cursor-pointer min-w-0"
            >
              <TlbStackedCrestSvg className="w-6 h-6 shrink-0 text-[#123D32]" />
              <span className="truncate font-ethnocentric text-[10px] sm:text-[11px]">
                THE LAST BENCH
                <span className="hidden sm:inline font-sugo text-xs tracking-[0.06em]">
                  {' '}
                  · MADE FOR EVERY MEMORY
                </span>
              </span>
            </a>
            <a
              href={routeToPath('schools')}
              onClick={(e) => handleLinkClick(e, 'schools')}
              className={`hidden md:inline-block whitespace-nowrap transition-colors cursor-pointer ${
                route === 'schools'
                  ? 'text-[#123D32] font-bold underline underline-offset-4'
                  : 'text-[#111111]/80 hover:text-[#111111]'
              }`}
            >
              SCHOOLS
            </a>
            <a
              href={routeToPath('ambassadors')}
              onClick={(e) => handleLinkClick(e, 'ambassadors')}
              className={`hidden md:inline-block whitespace-nowrap transition-colors cursor-pointer ${
                route === 'ambassadors'
                  ? 'text-[#123D32] font-bold underline underline-offset-4'
                  : 'text-[#111111]/80 hover:text-[#111111]'
              }`}
            >
              AMBASSADORS
            </a>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <a
              href={routeToPath('track')}
              onClick={(e) => handleLinkClick(e, 'track')}
              className={`hidden sm:inline-block whitespace-nowrap px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                route === 'track'
                  ? 'bg-[#111111] text-[#F2EEDB]'
                  : 'text-[#111111]/85 hover:bg-[#111111]/10'
              }`}
            >
              TRACK ORDER
            </a>

            {isAdmin && (
              <a
                href={routeToPath('admin')}
                rel="nofollow"
                onClick={(e) => handleLinkClick(e, 'admin')}
                className={`hidden md:inline-block whitespace-nowrap px-3 py-1.5 rounded-full border-2 border-[#111111]/35 transition-colors cursor-pointer ${
                  route === 'admin'
                    ? 'bg-[#111111] text-[#F2EEDB]'
                    : 'hover:bg-[#111111] hover:text-[#F2EEDB]'
                }`}
              >
                ADMIN
              </a>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="hidden md:inline-block whitespace-nowrap px-3 py-1.5 rounded-full text-[#111111]/85 hover:bg-[#111111]/10 transition-colors cursor-pointer"
              >
                SIGN OUT ({user.displayName?.split(' ')[0] || (ambassadorProfile ? 'AMBASSADOR' : 'USER')})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="hidden md:inline-block whitespace-nowrap px-3.5 py-1.5 rounded-full border-2 border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] transition-colors cursor-pointer"
              >
                SIGN IN
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#123D32] hover:bg-[#0D2E25] text-[#F2EEDB] font-newmotor text-[11px] font-bold tracking-wider playful-btn cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">BAG ({cartCount})</span>
            </button>
          </div>
        </div>

        {/* =====================================================================
            HEADER — One-Line Masthead + Navigation
        ===================================================================== */}
        <header className="space-y-2.5">
          {/* Giant Black-Framed Masthead Block */}
          <div className="ink-texture text-[#F2EEDB] rounded-2xl sm:rounded-3xl min-h-[140px] sm:min-h-[210px] md:min-h-[270px] lg:min-h-[330px] px-3.5 sm:px-7 md:px-10 lg:px-12 py-6 sm:py-9 md:py-11 lg:py-12 shadow-sm flex items-center justify-between gap-2.5 sm:gap-5 md:gap-7">
            <a
              href={routeToPath('home')}
              onClick={(e) => handleLinkClick(e, 'home')}
              className="flex-1 min-w-0 flex items-center gap-2 sm:gap-4 md:gap-6 text-left cursor-pointer group focus-visible:outline-none"
              aria-label="THE LAST BENCH Home"
            >
              <TlbBenchLogoSvg
                preserveAspectRatio="none"
                className="shrink-0 h-[52px] w-[68px] sm:h-[96px] sm:w-[124px] md:h-[132px] md:w-[172px] lg:h-[176px] lg:w-[228px] xl:h-[224px] xl:w-[288px] block text-[#F2EEDB] group-hover:text-[#D6B99A] transition-colors select-none"
              />
              <TlbWordmarkSvg
                preserveAspectRatio="none"
                className="flex-1 min-w-0 w-full h-[52px] sm:h-[96px] md:h-[132px] lg:h-[176px] xl:h-[224px] block text-[#F2EEDB] group-hover:text-[#D6B99A] transition-colors select-none"
              />
            </a>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="shrink-0 w-11 h-11 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 xl:w-28 xl:h-28 rounded-full border-[3px] sm:border-[5px] border-[#F2EEDB] bg-transparent hover:bg-[#123D32] hover:border-[#123D32] flex items-center justify-center text-[#F2EEDB] transition-all cursor-pointer"
            >
              <Menu className="w-5 h-5 sm:w-8 sm:h-8 md:w-10 md:h-10 lg:w-12 lg:h-12" aria-hidden="true" />
            </button>
          </div>

          {/* Desktop 6-Column Dark Navigation Bar */}
          <nav
            className="hidden lg:grid grid-cols-6 ink-texture text-[#F2EEDB] rounded-2xl overflow-hidden border-2 border-[#000000] shadow-[4px_4px_0px_#123D32]"
            aria-label="Primary Navigation"
          >
            {primaryNav.map((item) => (
              <a
                key={item.id}
                href={routeToPath(item.id)}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`min-h-[48px] py-3 px-2.5 text-center font-newmotor text-xs xl:text-sm font-bold uppercase tracking-[0.07em] transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center ${
                  route === item.id
                    ? 'bg-[#123D32] text-[#F2EEDB]'
                    : 'text-[#F2EEDB]/95 hover:bg-[#F2EEDB] hover:text-[#111111]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Compact Mobile & Tablet Quick Navigation Bar */}
          <nav
            className="lg:hidden grid grid-cols-4 ink-texture text-[#F2EEDB] rounded-2xl overflow-hidden divide-x divide-[#F2EEDB]/20 border-2 border-[#000000]"
            aria-label="Mobile Quick Navigation"
          >
            {[
              { id: 'shop' as AppRoute, label: 'SHOP' },
              { id: 'collections' as AppRoute, label: 'CATALOG' },
              { id: 'custom-order' as AppRoute, label: 'CUSTOM' },
              { id: 'track' as AppRoute, label: 'TRACK' },
            ].map((item) => (
              <a
                key={item.id}
                href={routeToPath(item.id)}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`min-h-[44px] py-2.5 px-1.5 text-center font-sugo text-[11px] sm:text-xs font-bold uppercase tracking-[0.07em] transition-colors cursor-pointer truncate flex items-center justify-center ${
                  route === item.id
                    ? 'bg-[#123D32] text-[#F2EEDB]'
                    : 'text-[#F2EEDB]/95'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        {/* Right-to-Left Slide-Over Hamburger Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Site navigation drawer">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setDrawerOpen(false)}
                className="fixed inset-0 bg-black/55 backdrop-blur-xs"
              />

              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 320 }}
                className="relative z-10 w-80 max-w-[88vw] h-full paper-texture border-l-[6px] border-[#000000] rounded-l-3xl shadow-2xl flex flex-col justify-between overflow-hidden"
              >
                <div className="overflow-y-auto flex-1">
                  <div className="flex items-center justify-between px-5 sm:px-6 py-4 ink-texture text-[#F2EEDB]">
                    <TlbDeskLockupSvg className="w-32 sm:w-36 h-auto text-[#F2EEDB]" />
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Close navigation menu"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#F2EEDB]/35 text-[#F2EEDB] hover:bg-[#123D32] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <nav className="p-4 space-y-1.5" aria-label="Full Site Navigation">
                    {allNav.map((item) => (
                      <a
                        key={item.id}
                        href={routeToPath(item.id)}
                        rel={item.id === 'admin' ? 'nofollow' : undefined}
                        onClick={(e) => handleLinkClick(e, item.id)}
                        className={`w-full min-h-[44px] text-left px-4 py-2.5 rounded-2xl font-sans text-base sm:text-lg font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer flex items-center ${
                          route === item.id
                            ? 'bg-[#123D32] text-[#F2EEDB]'
                            : 'text-[#111111] hover:bg-[#111111]/10'
                        }`}
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>
                </div>

                <div className="p-4 sm:p-5 border-t-2 border-[#111111]/20 space-y-2.5 bg-[#FAF7EC]">
                  <a
                    href={routeToPath('custom-order')}
                    onClick={(e) => handleLinkClick(e, 'custom-order')}
                    className="w-full min-h-[44px] py-3 px-5 rounded-full bg-[#123D32] hover:bg-[#0D2E25] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] playful-btn cursor-pointer flex items-center justify-center"
                  >
                    START YOUR CUSTOM ORDER →
                  </a>
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        void signOutUser();
                        setDrawerOpen(false);
                      }}
                      className="w-full min-h-[44px] py-3 px-5 rounded-full border-2 border-[#111111] text-xs font-sugo font-bold uppercase tracking-[0.1em] text-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] cursor-pointer"
                    >
                      SIGN OUT ({user.displayName?.split(' ')[0] || 'USER'})
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        void signInWithGoogle();
                        setDrawerOpen(false);
                      }}
                      className="w-full min-h-[44px] py-3 px-5 rounded-full border-2 border-[#111111] text-xs font-sugo font-bold uppercase tracking-[0.1em] text-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] cursor-pointer"
                    >
                      SIGN IN WITH GOOGLE
                    </button>
                  )}
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Editorial Content */}
        <main className="flex-1 w-full min-w-0">{children}</main>
      </div>

      {/* Full-Width Unified Footer */}
      <footer className="mt-14 sm:mt-20 w-full ink-texture text-[#F2EEDB]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 md:px-14 pt-10 sm:pt-14 pb-8 space-y-10">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-8 lg:gap-10">
            <div className="col-span-2 md:col-span-5 space-y-3">
              <a
                href={routeToPath('home')}
                onClick={(e) => handleLinkClick(e, 'home')}
                aria-label="THE LAST BENCH Home"
                className="block text-left cursor-pointer group"
              >
                <TlbDeskLockupSvg className="w-44 sm:w-56 h-auto text-[#F2EEDB] group-hover:text-[#D6B99A] transition-colors" />
              </a>
              <p className="font-ethnocentric text-[11px] uppercase tracking-[0.12em] text-[#D6B99A]">
                MADE FOR EVERY MEMORY.
              </p>
              <p className="text-sm text-[#F2EEDB]/80 leading-relaxed max-w-sm">
                Student lifestyle apparel and custom institutional merchandise crafted in Bangladesh
                for schools, colleges, universities, medical and engineering institutions, clubs,
                and campus crews.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={OFFICIAL_SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="THE LAST BENCH on Facebook"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#F2EEDB]/35 hover:border-[#D6B99A] hover:bg-[#123D32] text-[#F2EEDB] font-sugo text-xs font-bold uppercase tracking-[0.06em] transition-colors"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.5l.5-3H13v-1.5c0-.28.22-.5.5-.5Z" />
                  </svg>
                  <span>Facebook</span>
                </a>
                <a
                  href={OFFICIAL_SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="THE LAST BENCH on Instagram"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#F2EEDB]/35 hover:border-[#D6B99A] hover:bg-[#123D32] text-[#F2EEDB] font-sugo text-xs font-bold uppercase tracking-[0.06em] transition-colors"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2.5">
              <h3 className="font-sugo text-base font-bold uppercase tracking-[0.06em] text-[#D6B99A]">
                Navigation
              </h3>
              <div className="space-y-1">
                {[
                  { id: 'about' as AppRoute, label: 'About' },
                  { id: 'shop' as AppRoute, label: 'Shop' },
                  { id: 'collections' as AppRoute, label: 'Collections' },
                  { id: 'custom-order' as AppRoute, label: 'Custom Orders' },
                ].map((link) => (
                  <a
                    key={link.id}
                    href={routeToPath(link.id)}
                    onClick={(e) => handleLinkClick(e, link.id)}
                    className="block py-1 font-sugo text-sm tracking-[0.04em] text-[#F2EEDB]/85 hover:text-[#D6B99A] transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2.5">
              <h3 className="font-sugo text-base font-bold uppercase tracking-[0.06em] text-[#D6B99A]">
                Network
              </h3>
              <div className="space-y-1">
                {[
                  { id: 'schools' as AppRoute, label: 'School Network' },
                  { id: 'ambassadors' as AppRoute, label: 'Ambassadors' },
                  { id: 'track' as AppRoute, label: 'Track Order' },
                  { id: 'contact' as AppRoute, label: 'Contact' },
                ].map((link) => (
                  <a
                    key={link.id}
                    href={routeToPath(link.id)}
                    onClick={(e) => handleLinkClick(e, link.id)}
                    className="block py-1 font-sugo text-sm tracking-[0.04em] text-[#F2EEDB]/85 hover:text-[#D6B99A] transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="col-span-2 md:col-span-3 space-y-3 text-sm">
              <h3 className="font-sugo text-base font-bold uppercase tracking-[0.06em] text-[#D6B99A]">
                Studio Desk
              </h3>
              <div className="space-y-1 text-[#F2EEDB]/80">
                <p className="break-all">{settings.contactEmail}</p>
                {settings.whatsappNumber && (
                  <p className="font-mono text-xs">{settings.whatsappNumber}</p>
                )}
                <p className="text-xs text-[#F2EEDB]/60">Dhaka, Bangladesh</p>
              </div>
              <a
                href={routeToPath('custom-order')}
                onClick={(e) => handleLinkClick(e, 'custom-order')}
                className="mt-2 w-full min-h-[44px] py-3 px-5 rounded-full bg-[#123D32] hover:bg-[#195243] text-[#F2EEDB] font-newmotor text-xs font-bold uppercase tracking-[0.08em] border-2 border-[#D6B99A]/40 transition-colors cursor-pointer flex items-center justify-center"
              >
                START YOUR CUSTOM ORDER →
              </a>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 font-ethnocentric text-[10px] uppercase tracking-[0.1em] text-[#F2EEDB]/65 text-center sm:text-left">
            <div className="inline-flex items-center gap-2.5">
              <TlbStackedCrestSvg className="w-6 h-6 shrink-0 text-[#D6B99A]" />
              <span>© {new Date().getFullYear()} THE LAST BENCH (TLB). ALL RIGHTS RESERVED.</span>
            </div>
            <span>MADE FOR EVERY MEMORY</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
