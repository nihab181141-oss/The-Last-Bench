import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFirebase } from '../contexts/FirebaseContext';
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
  route: AppRoute;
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

  // Exact 5 primary nav items from DUNK-DWELL reference recreation spec
  const primaryNav: { id: AppRoute; label: string }[] = [
    { id: 'about', label: 'ABOUT' },
    { id: 'shop', label: 'SHOP' },
    { id: 'collections', label: 'COLLECTIONS' },
    { id: 'custom-order', label: 'CUSTOM ORDERS' },
    { id: 'contact', label: 'CONTACT' },
  ];

  const allNav: { id: AppRoute; label: string }[] = [
    { id: 'home', label: 'HOME' },
    ...primaryNav,
    { id: 'schools', label: 'SCHOOL NETWORK' },
    { id: 'ambassadors', label: 'AMBASSADORS' },
    { id: 'track', label: 'TRACK ORDER' },
    ...(isAdmin ? [{ id: 'admin' as AppRoute, label: 'ADMIN CONSOLE' }] : []),
  ];

  const handleNav = (target: AppRoute) => {
    onNavigate(target);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    /* Thick Black Outer Website Frame — Flush at viewport edge (no cream outer layer) */
    <div className="min-h-screen w-full border-[6px] sm:border-[10px] border-[#000000] paper-texture text-[#111111] flex flex-col">
      {/* Thin Cream Inset Frame Padding */}
      <div className="flex-1 flex flex-col p-2 sm:p-3.5 md:p-4 max-w-[1440px] w-full mx-auto">
        {/* Top Hairline Utility Strip */}
        <div className="sticky top-0 z-40 bg-[#F2EEDB]/95 backdrop-blur-sm border-b border-[#111111]/20 mb-2.5 sm:mb-3 flex items-center justify-between gap-2 py-2 px-2 text-[11px] font-heading uppercase tracking-[0.12em]">
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="inline-flex items-center gap-2 font-bold text-[#111111] hover:text-[#123D32] transition-colors cursor-pointer"
            >
              <TlbStackedCrestSvg className="w-6 h-6 shrink-0 text-[#123D32]" />
              <span>THE LAST BENCH · MADE FOR EVERY MEMORY</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('schools')}
              className={`hidden md:inline-block transition-colors cursor-pointer ${
                route === 'schools'
                  ? 'text-[#123D32] font-bold underline underline-offset-4'
                  : 'text-[#111111]/75 hover:text-[#111111]'
              }`}
            >
              SCHOOLS
            </button>
            <button
              type="button"
              onClick={() => handleNav('ambassadors')}
              className={`hidden md:inline-block transition-colors cursor-pointer ${
                route === 'ambassadors'
                  ? 'text-[#123D32] font-bold underline underline-offset-4'
                  : 'text-[#111111]/75 hover:text-[#111111]'
              }`}
            >
              AMBASSADORS
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3.5">
            <button
              type="button"
              onClick={() => handleNav('track')}
              className={`hidden sm:inline-block px-3 py-1 rounded-full transition-colors cursor-pointer ${
                route === 'track'
                  ? 'bg-[#111111] text-[#F2EEDB]'
                  : 'text-[#111111]/80 hover:bg-[#111111]/8'
              }`}
            >
              TRACK ORDER
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`hidden md:inline-block px-3 py-1 rounded-full border border-[#111111]/30 transition-colors cursor-pointer ${
                  route === 'admin'
                    ? 'bg-[#111111] text-[#F2EEDB]'
                    : 'hover:bg-[#111111] hover:text-[#F2EEDB]'
                }`}
              >
                ADMIN
              </button>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="hidden md:inline-block px-3 py-1 rounded-full text-[#111111]/80 hover:bg-[#111111]/8 transition-colors cursor-pointer"
              >
                SIGN OUT ({user.displayName?.split(' ')[0] || (ambassadorProfile ? 'AMBASSADOR' : 'USER')})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="hidden md:inline-block px-3.5 py-1 rounded-full border border-[#111111]/25 text-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] transition-colors cursor-pointer"
              >
                SIGN IN
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#123D32] hover:bg-[#0D2E25] text-[#F2EEDB] font-bold tracking-wider transition-all shadow-xs cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">BAG ({cartCount})</span>
            </button>

            {/* Standard Hamburger Icon (Opens Right-to-Left Drawer) */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 rounded-xl text-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* =====================================================================
            DUNK-DWELL REFERENCE HEADER (Rounded Editorial Blocks)
        ===================================================================== */}
        <header className="space-y-2.5">
          {/* Giant Black-Framed Masthead Block */}
          <div className="ink-texture text-[#F2EEDB] rounded-2xl sm:rounded-3xl px-4 sm:px-9 md:px-14 py-8 sm:py-14 md:py-20 shadow-sm flex items-center justify-between gap-3 sm:gap-7">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex-1 min-w-0 flex items-center gap-2 sm:gap-4 md:gap-6 text-left cursor-pointer group focus-visible:outline-none"
              aria-label="THE LAST BENCH Home"
            >
              <TlbBenchLogoSvg className="shrink-0 w-10 sm:w-20 md:w-28 lg:w-36 xl:w-40 h-auto block text-[#F2EEDB] group-hover:text-[#D6B99A] transition-colors select-none" />
              <TlbWordmarkSvg className="flex-1 min-w-0 w-full h-auto block text-[#F2EEDB] group-hover:text-[#D6B99A] transition-colors select-none" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="shrink-0 w-10 h-10 sm:w-18 sm:h-18 md:w-24 md:h-24 rounded-full border-[2.5px] sm:border-[5px] border-[#F2EEDB] bg-transparent hover:bg-[#123D32] hover:border-[#123D32] flex items-center justify-center text-[#F2EEDB] transition-all cursor-pointer"
            >
              <Menu className="w-5 h-5 sm:w-9 sm:h-9 md:w-11 md:h-11" aria-hidden="true" />
            </button>
          </div>

          {/* Compact Dark Black Navigation Bar Directly Underneath */}
          <nav
            className="hidden lg:grid grid-cols-5 ink-texture text-[#F2EEDB] rounded-2xl overflow-hidden shadow-xs"
            aria-label="Primary Navigation"
          >
            {primaryNav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`py-3 px-3 text-center font-heading text-xs sm:text-sm font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  route === item.id
                    ? 'bg-[#123D32] text-[#F2EEDB]'
                    : 'text-[#F2EEDB]/90 hover:bg-[#F2EEDB] hover:text-[#111111]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Compact Mobile Navigation Bar */}
          <nav
            className="lg:hidden grid grid-cols-3 ink-texture text-[#F2EEDB] rounded-2xl overflow-hidden divide-x divide-[#F2EEDB]/15"
            aria-label="Mobile Quick Navigation"
          >
            {[
              { id: 'shop' as AppRoute, label: 'SHOP' },
              { id: 'collections' as AppRoute, label: 'COLLECTIONS' },
              { id: 'custom-order' as AppRoute, label: 'CUSTOM ORDERS' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`py-2.5 px-2 text-center font-heading text-[11px] font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  route === item.id
                    ? 'bg-[#123D32] text-[#F2EEDB]'
                    : 'text-[#F2EEDB]/90'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        {/* Right-to-Left Slide-Over Hamburger Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <div className="fixed inset-0 z-50 flex justify-end">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setDrawerOpen(false)}
                className="fixed inset-0 bg-black/55 backdrop-blur-xs"
              />

              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                className="relative z-10 w-80 max-w-[85vw] h-full paper-texture border-l-[6px] border-[#000000] rounded-l-3xl shadow-2xl flex flex-col justify-between overflow-hidden"
              >
                <div className="overflow-y-auto flex-1">
                  <div className="flex items-center justify-between px-6 py-4 ink-texture text-[#F2EEDB]">
                    <TlbDeskLockupSvg className="w-36 h-auto text-[#F2EEDB]" />
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Close navigation menu"
                      className="p-1.5 rounded-full border border-[#F2EEDB]/35 text-[#F2EEDB] hover:bg-[#123D32] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <nav className="p-4 space-y-1.5" aria-label="Mobile Navigation">
                    {allNav.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className={`w-full text-left px-4 py-3 rounded-2xl font-heading text-sm font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                          route === item.id
                            ? 'bg-[#123D32] text-[#F2EEDB]'
                            : 'text-[#111111] hover:bg-[#111111]/8'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </nav>
                </div>

                <div className="p-5 border-t border-[#111111]/15 space-y-2.5 bg-[#FAF7EC]">
                  <button
                    type="button"
                    onClick={() => handleNav('custom-order')}
                    className="w-full py-3.5 px-5 rounded-full bg-[#123D32] hover:bg-[#0D2E25] text-[#F2EEDB] font-heading text-xs font-medium uppercase tracking-[0.14em] cursor-pointer"
                  >
                    START YOUR CUSTOM ORDER →
                  </button>
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        void signOutUser();
                        setDrawerOpen(false);
                      }}
                      className="w-full py-3 px-5 rounded-full border border-[#111111]/30 text-xs font-heading uppercase tracking-[0.12em] text-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] cursor-pointer"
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
                      className="w-full py-3 px-5 rounded-full border border-[#111111]/30 text-xs font-heading uppercase tracking-[0.12em] text-[#111111] hover:bg-[#111111] hover:text-[#F2EEDB] cursor-pointer"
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
        <main className="flex-1 w-full">{children}</main>
      </div>

      {/* Full-Width Unified Footer (No Rounded Corners, No Divider Lines) */}
      <footer className="mt-16 sm:mt-24 w-full ink-texture text-[#F2EEDB]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 pt-12 sm:pt-16 pb-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
            <div className="md:col-span-5 space-y-3">
              <button
                type="button"
                onClick={() => handleNav('home')}
                aria-label="THE LAST BENCH Home"
                className="block text-left cursor-pointer group"
              >
                <TlbDeskLockupSvg className="w-48 sm:w-60 h-auto text-[#F2EEDB] group-hover:text-[#D6B99A] transition-colors" />
              </button>
              <p className="font-heading text-xs uppercase tracking-[0.18em] text-[#D6B99A]">
                MADE FOR EVERY MEMORY.
              </p>
              <p className="text-sm text-[#F2EEDB]/75 leading-relaxed max-w-sm">
                Student lifestyle apparel and custom batch merchandise crafted in Dhaka for
                graduating classes, school clubs, and campus crews across Bangladesh.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-heading text-xs uppercase tracking-[0.16em] text-[#D6B99A]">
                NAVIGATION
              </h3>
              <div className="space-y-2">
                {[
                  { id: 'about' as AppRoute, label: 'About' },
                  { id: 'shop' as AppRoute, label: 'Shop' },
                  { id: 'collections' as AppRoute, label: 'Collections' },
                  { id: 'custom-order' as AppRoute, label: 'Custom Orders' },
                ].map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNav(link.id)}
                    className="block text-sm text-[#F2EEDB]/80 hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-heading text-xs uppercase tracking-[0.16em] text-[#D6B99A]">
                NETWORK
              </h3>
              <div className="space-y-2">
                {[
                  { id: 'schools' as AppRoute, label: 'School Network' },
                  { id: 'ambassadors' as AppRoute, label: 'Ambassadors' },
                  { id: 'track' as AppRoute, label: 'Track Order' },
                  { id: 'contact' as AppRoute, label: 'Contact' },
                ].map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNav(link.id)}
                    className="block text-sm text-[#F2EEDB]/80 hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 space-y-3 text-sm">
              <h3 className="font-heading text-xs uppercase tracking-[0.16em] text-[#D6B99A]">
                STUDIO DESK
              </h3>
              <div className="space-y-1 text-[#F2EEDB]/80">
                <p>{settings.contactEmail}</p>
                {settings.whatsappNumber && (
                  <p className="font-mono text-xs">{settings.whatsappNumber}</p>
                )}
                <p className="text-xs text-[#F2EEDB]/60">Dhaka, Bangladesh</p>
              </div>
              <button
                type="button"
                onClick={() => handleNav('custom-order')}
                className="mt-2 w-full py-3 px-5 rounded-full bg-[#123D32] hover:bg-[#195243] text-[#F2EEDB] font-heading text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                START YOUR CUSTOM ORDER →
              </button>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 font-heading text-[11px] uppercase tracking-[0.14em] text-[#F2EEDB]/60">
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
