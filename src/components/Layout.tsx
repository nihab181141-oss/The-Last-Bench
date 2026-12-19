import React, { useEffect, useState } from 'react';
import { Award, Heart, LogOut, Menu, PackageCheck, Shield, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useFirebase } from '../contexts/FirebaseContext';
import { OFFICIAL_SOCIAL_LINKS, routeToPath, SeoRouteId } from '../lib/seo';
import { SiteSettings } from '../types/domain';
import { MagneticButton, OriginDropdown, OriginDropdownItem } from './motion/PremiumInteractions';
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
  savedCount?: number;
  onOpenSaved?: () => void;
  settings: SiteSettings;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  route,
  onNavigate,
  cartCount,
  onOpenCart,
  savedCount = 0,
  onOpenSaved,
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
    <div className="min-h-screen w-full bg-[#F2FBF6] text-[#0F1A16] flex flex-col">
      {/* Slim Optional Announcement Strip (Controlled from Admin CMS) */}
      {settings.announcementEnabled && settings.announcementText && (
        <div className="bg-[#073D30] text-[#FFFFFF] text-center px-4 py-2 text-[11px] sm:text-xs font-sugo tracking-[0.06em]">
          {settings.announcementText}
        </div>
      )}

      {/* Top Sticky Editorial Utility Bar */}
      <div className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#D4E5DC]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-8 h-14 flex items-center justify-between gap-4 text-[11px] font-sugo font-bold uppercase tracking-[0.07em]">
          <div className="flex items-center gap-5 sm:gap-7 min-w-0">
            <a
              href={routeToPath('home')}
              onClick={(e) => handleLinkClick(e, 'home')}
              className="inline-flex items-center gap-2 text-[#0F1A16] hover:text-[#073D30] transition-colors cursor-pointer min-w-0 whitespace-nowrap"
            >
              <TlbStackedCrestSvg className="w-6 h-6 shrink-0 text-[#073D30]" />
              <span className="truncate font-ethnocentric text-[10px] sm:text-[11px]">
                THE LAST BENCH
              </span>
            </a>

            <div className="hidden md:flex items-center gap-5">
              <a
                href={routeToPath('schools')}
                onClick={(e) => handleLinkClick(e, 'schools')}
                className={`whitespace-nowrap transition-colors cursor-pointer py-1 ${
                  route === 'schools'
                    ? 'text-[#073D30] underline decoration-2 underline-offset-4'
                    : 'text-[#4D5E57] hover:text-[#0F1A16]'
                }`}
              >
                SCHOOLS
              </a>
              <a
                href={routeToPath('ambassadors')}
                onClick={(e) => handleLinkClick(e, 'ambassadors')}
                className={`whitespace-nowrap transition-colors cursor-pointer py-1 ${
                  route === 'ambassadors'
                    ? 'text-[#073D30] underline decoration-2 underline-offset-4'
                    : 'text-[#4D5E57] hover:text-[#0F1A16]'
                }`}
              >
                AMBASSADORS
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <a
              href={routeToPath('track')}
              onClick={(e) => handleLinkClick(e, 'track')}
              className={`hidden sm:inline-block whitespace-nowrap px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                route === 'track'
                  ? 'bg-[#D2EFE0] text-[#073D30]'
                  : 'text-[#4D5E57] hover:text-[#0F1A16]'
              }`}
            >
              TRACK ORDER
            </a>

            {isAdmin && (
              <a
                href={routeToPath('admin')}
                rel="nofollow"
                onClick={(e) => handleLinkClick(e, 'admin')}
                className={`hidden md:inline-block whitespace-nowrap px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                  route === 'admin'
                    ? 'bg-[#073D30] border-[#073D30] text-[#FFFFFF]'
                    : 'border-[#D4E5DC] bg-[#FFFFFF] text-[#0F1A16] hover:border-[#073D30] hover:text-[#073D30]'
                }`}
              >
                ADMIN
              </a>
            )}

            {user ? (
              <div className="hidden md:inline-block">
                <OriginDropdown
                  align="right"
                  ariaLabel="Open account menu"
                  triggerLabel={
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#073D30]" aria-hidden="true" />
                      <span>
                        {user.displayName?.split(' ')[0] ||
                          (ambassadorProfile ? 'AMBASSADOR' : 'ACCOUNT')}
                      </span>
                    </span>
                  }
                  triggerClassName="px-3 py-1.5 rounded-full border border-[#D4E5DC] bg-[#F2FBF6] text-[#0F1A16] hover:border-[#073D30]/40 hover:bg-[#E1F6EA] transition-colors"
                  items={
                    [
                      {
                        id: 'track',
                        label: 'Track Orders',
                        href: routeToPath('track'),
                        active: route === 'track',
                        icon: <PackageCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
                        onSelect: () => handleNav('track'),
                      },
                      {
                        id: 'ambassadors',
                        label: 'Ambassador Portal',
                        href: routeToPath('ambassadors'),
                        active: route === 'ambassadors',
                        icon: <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
                        onSelect: () => handleNav('ambassadors'),
                      },
                      ...(isAdmin
                        ? [
                            {
                              id: 'admin',
                              label: 'Admin Console',
                              href: routeToPath('admin'),
                              active: route === 'admin',
                              icon: <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
                              onSelect: () => handleNav('admin'),
                            },
                          ]
                        : []),
                      {
                        id: 'signout',
                        label: 'Sign Out',
                        danger: true,
                        icon: <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
                        onSelect: () => void signOutUser(),
                      },
                    ] satisfies OriginDropdownItem[]
                  }
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="hidden md:inline-block whitespace-nowrap px-4 py-1.5 rounded-full tlb-btn-secondary text-[11px] font-sugo font-bold cursor-pointer"
              >
                SIGN IN
              </button>
            )}

            {onOpenSaved && (
              <button
                type="button"
                onClick={onOpenSaved}
                aria-label={`Open saved items (${savedCount})`}
                className="relative min-w-[38px] min-h-[38px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full border border-[#D4E5DC] bg-[#FFFFFF] hover:bg-[#E1F6EA] hover:border-[#073D30]/40 text-[#0F1A16] transition-colors cursor-pointer shrink-0"
              >
                <Heart
                  className={`w-3.5 h-3.5 shrink-0 ${
                    savedCount > 0 ? 'fill-[#073D30] text-[#073D30]' : 'text-[#073D30]'
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline font-sugo text-[11px] font-bold">
                  SAVED{savedCount > 0 ? ` (${savedCount})` : ''}
                </span>
                {savedCount > 0 && (
                  <span className="sm:hidden absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#073D30] text-[#FFFFFF] font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {savedCount}
                  </span>
                )}
              </button>
            )}

            <MagneticButton
              type="button"
              onClick={onOpenCart}
              strength={3.5}
              labelStrength={5.5}
              className="min-h-[38px] inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full tlb-btn-primary font-newmotor text-[11px] font-bold tracking-wider cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">BAG ({cartCount})</span>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col max-w-[1360px] w-full mx-auto px-3 sm:px-6 md:px-8 pt-4 sm:pt-6 min-w-0">
        {/* =====================================================================
            HEADER — Preserved Giant Signature Brand Banner + Refined Navigation
        ===================================================================== */}
        <header className="space-y-3 sm:space-y-4">
          {/* Preserved Giant Deep Forest Green Brand Masthead Block */}
          <div className="bg-[#033724] text-[#FFFFFF] rounded-2xl sm:rounded-3xl min-h-[140px] sm:min-h-[210px] md:min-h-[270px] lg:min-h-[330px] px-3.5 sm:px-7 md:px-10 lg:px-12 py-6 sm:py-9 md:py-11 lg:py-12 flex items-center justify-between gap-2.5 sm:gap-5 md:gap-7">
            <a
              href={routeToPath('home')}
              onClick={(e) => handleLinkClick(e, 'home')}
              className="flex-1 min-w-0 flex items-center gap-2 sm:gap-4 md:gap-6 text-left cursor-pointer group focus-visible:outline-none"
              aria-label="THE LAST BENCH Home"
            >
              <TlbBenchLogoSvg
                preserveAspectRatio="none"
                className="shrink-0 h-[52px] w-[68px] sm:h-[96px] sm:w-[124px] md:h-[132px] md:w-[172px] lg:h-[176px] lg:w-[228px] xl:h-[224px] xl:w-[288px] block text-[#FFFFFF] group-hover:text-[#D2EFE0] transition-colors select-none"
              />
              <TlbWordmarkSvg
                preserveAspectRatio="none"
                className="flex-1 min-w-0 w-full h-[52px] sm:h-[96px] md:h-[132px] lg:h-[176px] xl:h-[224px] block text-[#FFFFFF] group-hover:text-[#D2EFE0] transition-colors select-none"
              />
            </a>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="shrink-0 w-11 h-11 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 xl:w-28 xl:h-28 rounded-full border-[3px] sm:border-[5px] border-[#FFFFFF] bg-transparent hover:bg-[#FFFFFF]/15 hover:border-[#D2EFE0] flex items-center justify-center text-[#FFFFFF] transition-all cursor-pointer"
            >
              <Menu className="w-5 h-5 sm:w-8 sm:h-8 md:w-10 md:h-10 lg:w-12 lg:h-12" aria-hidden="true" />
            </button>
          </div>

          {/* Desktop 6-Column Clean Editorial Navigation Bar */}
          <LayoutGroup id="tlb-desktop-nav">
            <nav
              className="hidden lg:grid grid-cols-6 bg-[#FFFFFF] border border-[#D4E5DC] rounded-2xl p-1.5 gap-1 shadow-[0_1px_2px_rgba(15,26,22,0.03)]"
              aria-label="Primary Navigation"
            >
              {primaryNav.map((item) => {
                const isActive = route === item.id;
                return (
                  <a
                    key={item.id}
                    href={routeToPath(item.id)}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative min-h-[44px] py-2.5 px-3 rounded-xl text-center font-newmotor text-xs xl:text-[13px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center ${
                      isActive
                        ? 'text-[#FFFFFF]'
                        : 'text-[#0F1A16] hover:bg-[#E1F6EA]/70 hover:text-[#073D30]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="tlb-desktop-nav-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
                        className="absolute inset-0 rounded-xl bg-[#073D30] shadow-[0_3px_10px_-3px_rgba(7,61,48,0.35)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* Compact Mobile & Tablet Quick Navigation Bar */}
          <LayoutGroup id="tlb-mobile-nav">
            <nav
              className="lg:hidden grid grid-cols-4 bg-[#FFFFFF] border border-[#D4E5DC] rounded-2xl p-1 gap-1"
              aria-label="Mobile Quick Navigation"
            >
              {[
                { id: 'shop' as AppRoute, label: 'SHOP' },
                { id: 'collections' as AppRoute, label: 'CATALOG' },
                { id: 'custom-order' as AppRoute, label: 'CUSTOM' },
                { id: 'track' as AppRoute, label: 'TRACK' },
              ].map((item) => {
                const isActive = route === item.id;
                return (
                  <a
                    key={item.id}
                    href={routeToPath(item.id)}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative min-h-[44px] py-2 px-1.5 rounded-xl text-center font-sugo text-[11px] sm:text-xs font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer truncate flex items-center justify-center ${
                      isActive ? 'text-[#FFFFFF]' : 'text-[#0F1A16] hover:bg-[#E1F6EA]/70'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="tlb-mobile-nav-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
                        className="absolute inset-0 rounded-xl bg-[#073D30]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 truncate">{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </LayoutGroup>
        </header>

        {/* Right-to-Left Slide-Over Hamburger Drawer (Velocity Drag-to-Dismiss) */}
        <AnimatePresence>
          {drawerOpen && (
            <div
              className="fixed inset-0 z-50 flex justify-end"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation drawer"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setDrawerOpen(false)}
                className="fixed inset-0 bg-[#0F1A16]/40 backdrop-blur-xs"
              />

              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 32, stiffness: 340 }}
                drag="x"
                dragDirectionLock
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={{ left: 0.04, right: 0.45 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x > 85 || info.velocity.x > 420) {
                    setDrawerOpen(false);
                  }
                }}
                className="relative z-10 w-80 max-w-[88vw] h-[100dvh] bg-[#FFFFFF] border-l border-[#D4E5DC] rounded-l-3xl shadow-2xl flex flex-col justify-between overflow-hidden touch-pan-y"
              >
                <div className="overflow-y-auto flex-1">
                  <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-[#073D30] text-[#FFFFFF]">
                    <TlbDeskLockupSvg className="w-32 sm:w-36 h-auto text-[#FFFFFF]" />
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Close navigation menu"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#FFFFFF]/25 text-[#FFFFFF] hover:bg-[#FFFFFF]/10 transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <nav className="p-4 space-y-1" aria-label="Full Site Navigation">
                    {allNav.map((item) => (
                      <a
                        key={item.id}
                        href={routeToPath(item.id)}
                        rel={item.id === 'admin' ? 'nofollow' : undefined}
                        onClick={(e) => handleLinkClick(e, item.id)}
                        className={`w-full min-h-[44px] text-left px-4 py-2.5 rounded-xl font-sugo text-sm sm:text-base font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer flex items-center ${
                          route === item.id
                            ? 'bg-[#E1F6EA] text-[#073D30] border border-[#D2EFE0]'
                            : 'text-[#0F1A16] hover:bg-[#F2FBF6]'
                        }`}
                      >
                        {item.label}
                      </a>
                    ))}
                    {onOpenSaved && (
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          onOpenSaved();
                        }}
                        className="w-full min-h-[44px] text-left px-4 py-2.5 rounded-xl font-sugo text-sm sm:text-base font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer flex items-center justify-between text-[#0F1A16] hover:bg-[#F2FBF6]"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Heart
                            className={`w-4 h-4 ${
                              savedCount > 0 ? 'fill-[#073D30] text-[#073D30]' : 'text-[#073D30]'
                            }`}
                            aria-hidden="true"
                          />
                          SAVED ITEMS
                        </span>
                        <span className="font-mono text-xs text-[#073D30] tabular-nums">
                          {savedCount}
                        </span>
                      </button>
                    )}
                  </nav>
                </div>

                <div className="p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#D4E5DC] space-y-2.5 bg-[#F2FBF6]">
                  <a
                    href={routeToPath('custom-order')}
                    onClick={(e) => handleLinkClick(e, 'custom-order')}
                    className="w-full min-h-[44px] py-3 px-5 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-[0.08em] cursor-pointer flex items-center justify-center"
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
                      className="w-full min-h-[44px] py-3 px-5 rounded-full tlb-btn-secondary text-xs font-sugo font-bold uppercase tracking-[0.08em] cursor-pointer"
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
                      className="w-full min-h-[44px] py-3 px-5 rounded-full tlb-btn-secondary text-xs font-sugo font-bold uppercase tracking-[0.08em] cursor-pointer"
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

      {/* Full-Width Refined Editorial Footer */}
      <footer className="mt-16 sm:mt-24 w-full bg-[#073D30] text-[#FFFFFF] border-t border-[#063227]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 md:px-10 pt-12 sm:pt-16 pb-10 space-y-10">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-8 lg:gap-10">
            <div className="col-span-2 md:col-span-5 space-y-4">
              <a
                href={routeToPath('home')}
                onClick={(e) => handleLinkClick(e, 'home')}
                aria-label="THE LAST BENCH Home"
                className="block text-left cursor-pointer group w-fit"
              >
                <TlbDeskLockupSvg className="w-44 sm:w-52 h-auto text-[#FFFFFF] group-hover:text-[#D2EFE0] transition-colors" />
              </a>
              <p className="font-ethnocentric text-[11px] uppercase tracking-[0.12em] text-[#D2EFE0]">
                MADE FOR EVERY MEMORY.
              </p>
              <p className="text-sm text-[#FFFFFF]/80 leading-relaxed max-w-sm">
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
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D2EFE0]/30 hover:border-[#FFFFFF] hover:bg-[#FFFFFF]/10 text-[#FFFFFF] font-sugo text-xs font-bold uppercase tracking-[0.06em] transition-colors"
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
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D2EFE0]/30 hover:border-[#FFFFFF] hover:bg-[#FFFFFF]/10 text-[#FFFFFF] font-sugo text-xs font-bold uppercase tracking-[0.06em] transition-colors"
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

            <div className="col-span-1 md:col-span-2 space-y-3">
              <h3 className="font-sugo text-sm font-bold uppercase tracking-[0.08em] text-[#D2EFE0]">
                Navigation
              </h3>
              <div className="space-y-1.5">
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
                    className="block py-1 font-sugo text-sm tracking-[0.03em] text-[#FFFFFF]/85 hover:text-[#FFFFFF] transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-3">
              <h3 className="font-sugo text-sm font-bold uppercase tracking-[0.08em] text-[#D2EFE0]">
                Network
              </h3>
              <div className="space-y-1.5">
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
                    className="block py-1 font-sugo text-sm tracking-[0.03em] text-[#FFFFFF]/85 hover:text-[#FFFFFF] transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="col-span-2 md:col-span-3 space-y-3 text-sm">
              <h3 className="font-sugo text-sm font-bold uppercase tracking-[0.08em] text-[#D2EFE0]">
                Studio Desk
              </h3>
              <div className="space-y-1 text-[#FFFFFF]/85">
                <p className="break-all">{settings.contactEmail}</p>
                {settings.whatsappNumber && (
                  <p className="font-mono text-xs">{settings.whatsappNumber}</p>
                )}
                <p className="text-xs text-[#D2EFE0]/85">Dhaka, Bangladesh</p>
              </div>
              <a
                href={routeToPath('custom-order')}
                onClick={(e) => handleLinkClick(e, 'custom-order')}
                className="mt-2 w-full min-h-[44px] py-3 px-5 rounded-full bg-[#FFFFFF] hover:bg-[#E1F6EA] text-[#073D30] font-newmotor text-xs font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer flex items-center justify-center"
              >
                START YOUR CUSTOM ORDER →
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-[#FFFFFF]/15 flex flex-col sm:flex-row items-center justify-between gap-3 font-ethnocentric text-[10px] uppercase tracking-[0.1em] text-[#D2EFE0]/85 text-center sm:text-left">
            <div className="inline-flex items-center gap-2.5">
              <TlbStackedCrestSvg className="w-6 h-6 shrink-0 text-[#D2EFE0]" />
              <span>© {new Date().getFullYear()} THE LAST BENCH (TLB). ALL RIGHTS RESERVED.</span>
            </div>
            <span>MADE FOR EVERY MEMORY</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
