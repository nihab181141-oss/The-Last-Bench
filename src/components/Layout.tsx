import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Heart,
  LogOut,
  Menu,
  PackageCheck,
  Shield,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useFirebase } from '../contexts/FirebaseContext';
import { OFFICIAL_SOCIAL_LINKS, routeToPath, SeoRouteId } from '../lib/seo';
import { SiteSettings } from '../types/domain';
import { MagneticButton, OriginDropdown, OriginDropdownItem } from './motion/PremiumInteractions';
import { TlbDeskLockupSvg } from './TlbDeskLockupSvg';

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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const primaryNav: { id: AppRoute; label: string }[] = [
    { id: 'shop', label: 'Collection' },
    { id: 'collections', label: 'Editions' },
    { id: 'custom-order', label: 'Custom Batch' },
    { id: 'schools', label: 'Campuses' },
    { id: 'track', label: 'Track' },
  ];

  const allNav: { id: AppRoute; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Collection' },
    { id: 'collections', label: 'Editions' },
    { id: 'custom-order', label: 'Custom Orders' },
    { id: 'track', label: 'Track Order' },
    { id: 'schools', label: 'School Network' },
    { id: 'ambassadors', label: 'Ambassadors' },
    { id: 'about', label: 'About & FAQ' },
    { id: 'contact', label: 'Contact' },
    ...(isAdmin ? [{ id: 'admin' as AppRoute, label: 'Admin Console' }] : []),
  ];

  const handleNav = (target: AppRoute) => {
    onNavigate(target);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isHomeTop = route === 'home' && !scrolled;

  const accountItems: OriginDropdownItem[] = user
    ? [
        ...(isAdmin
          ? [
              {
                id: 'admin',
                label: 'Admin Console',
                icon: <Shield className="w-3.5 h-3.5" aria-hidden="true" />,
                onSelect: () => handleNav('admin'),
              },
            ]
          : []),
        {
          id: 'ambassadors',
          label: ambassadorProfile ? 'Ambassador Portal' : 'Become Ambassador',
          icon: <Award className="w-3.5 h-3.5" aria-hidden="true" />,
          onSelect: () => handleNav('ambassadors'),
        },
        {
          id: 'track',
          label: 'Track Orders',
          icon: <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />,
          onSelect: () => handleNav('track'),
        },
        {
          id: 'signout',
          label: 'Sign Out',
          icon: <LogOut className="w-3.5 h-3.5" aria-hidden="true" />,
          danger: true,
          onSelect: () => void signOutUser(),
        },
      ]
    : [
        {
          id: 'signin',
          label: 'Sign In with Google',
          icon: <User className="w-3.5 h-3.5" aria-hidden="true" />,
          onSelect: () => void signInWithGoogle(),
        },
        {
          id: 'track',
          label: 'Track Existing Order',
          icon: <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />,
          onSelect: () => handleNav('track'),
        },
      ];

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#001F19] text-[#202823] overflow-x-clip">
      {/* Optional Announcement Strip */}
      {settings.announcementEnabled && settings.announcementText && (
        <div className="w-full bg-[#C8F34A] text-[#001F19] px-4 py-1.5 text-center text-[11px] font-heading font-semibold uppercase tracking-[0.14em]">
          <span>{settings.announcementText}</span>
        </div>
      )}

      {/* Minimal Editorial Header */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isHomeTop
            ? 'bg-[#001F19]/80 backdrop-blur-md border-b border-transparent'
            : scrolled
              ? 'bg-[#001F19]/95 backdrop-blur-md border-b border-[#A5C99A]/15 shadow-[0_12px_36px_-22px_rgba(0,0,0,0.8)]'
              : 'bg-[#001F19] border-b border-[#A5C99A]/12'
        }`}
      >
        <div
          className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled ? 'h-20' : 'h-[92px]'
          }`}
        >
          {/* Official Transparent THE LAST BENCH Logo */}
          <a
            href={routeToPath('home')}
            onClick={(e) => {
              e.preventDefault();
              handleNav('home');
            }}
            className="group flex items-center gap-3 min-w-0 shrink-0 py-1"
            aria-label="THE LAST BENCH home"
          >
            <TlbDeskLockupSvg
              variant="dark"
              layout="wordmark"
              className="w-40 sm:w-52 lg:w-60 h-auto group-hover:scale-[1.03]"
            />
          </a>

          {/* Minimal Center Navigation */}
          <LayoutGroup id="tlb-editorial-nav">
            <nav
              aria-label="Primary"
              className="hidden lg:flex items-center gap-1"
            >
              {primaryNav.map((item) => {
                const active = route === item.id;
                return (
                  <a
                    key={item.id}
                    href={routeToPath(item.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(item.id);
                    }}
                    className={`relative px-4 py-2 text-[12px] font-heading font-medium uppercase tracking-[0.12em] whitespace-nowrap transition-colors ${
                      active ? 'text-[#C8F34A]' : 'text-[#F5F4DC]/80 hover:text-[#FFFFFF]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <motion.span
                        layoutId="tlb-nav-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute left-4 right-4 -bottom-0.5 h-[1.5px] bg-[#C8F34A]"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-heading font-semibold uppercase tracking-[0.1em] text-[#C8F34A] border border-[#C8F34A]/35 rounded-full hover:bg-[#C8F34A]/12 transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                Admin
              </button>
            )}

            <OriginDropdown
              triggerLabel={user ? user.displayName?.split(' ')[0] || 'Account' : 'Account'}
              items={accountItems}
              triggerClassName="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-heading font-medium uppercase tracking-[0.1em] text-[#F5F4DC]/85 hover:text-[#C8F34A] transition-colors cursor-pointer"
              align="right"
            />

            {onOpenSaved && (
              <button
                type="button"
                onClick={onOpenSaved}
                aria-label={`Saved items (${savedCount})`}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-full text-[#F5F4DC]/85 hover:text-[#C8F34A] hover:bg-[#FFFFFF]/8 transition-colors cursor-pointer"
              >
                <Heart className="w-4 h-4" aria-hidden="true" />
                {savedCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C8F34A] text-[#001F19] text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {savedCount}
                  </span>
                )}
              </button>
            )}

            <MagneticButton
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F5F4DC] hover:bg-[#C8F34A] text-[#001F19] text-[11px] font-heading font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Bag</span>
                <span className="tabular-nums">({cartCount})</span>
              </span>
            </MagneticButton>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#A5C99A]/30 text-[#F5F4DC] hover:border-[#C8F34A] hover:text-[#C8F34A] transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content — Edge-to-Edge Editorial Bands */}
      <main className="flex-1 w-full min-w-0 bg-[#FFFFFF]">{children}</main>

      {/* Premium Editorial Footer — Midnight / Dark Evergreen */}
      <footer className="w-full bg-[#001F19] text-[#F5F4DC] border-t border-[#A5C99A]/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#A5C99A]/15">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-5">
              <a
                href={routeToPath('home')}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('home');
                }}
                className="inline-flex items-center gap-5 group"
              >
                <TlbDeskLockupSvg
                  variant="dark"
                  className="w-28 sm:w-36 h-auto group-hover:scale-[1.03]"
                />
                <div className="border-l border-[#A5C99A]/20 pl-5 hidden sm:block">
                  <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8F34A]">
                    Made for Every Memory
                  </p>
                  <p className="font-editorial-italic text-lg text-[#F5F4DC]/85 mt-1">
                    Dhaka, Bangladesh
                  </p>
                </div>
              </a>
              <p className="text-sm text-[#A5C99A] leading-relaxed max-w-sm">
                A student lifestyle and custom merchandise house turning school friendships,
                batch identities, and campus stories into wearable keepsakes across Bangladesh.
              </p>
              <div className="flex items-center gap-4 pt-1">
                <a
                  href={OFFICIAL_SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-heading font-semibold uppercase tracking-[0.14em] text-[#F5F4DC] hover:text-[#C8F34A] underline underline-offset-4 transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={OFFICIAL_SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-heading font-semibold uppercase tracking-[0.14em] text-[#F5F4DC] hover:text-[#C8F34A] underline underline-offset-4 transition-colors"
                >
                  Instagram
                </a>
              </div>
            </div>

            {/* Explore */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8F34A]">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F5F4DC]/80">
                {(
                  [
                    ['shop', 'Collection'],
                    ['collections', 'Editions'],
                    ['custom-order', 'Custom Batch'],
                    ['schools', 'School Network'],
                  ] as [AppRoute, string][]
                ).map(([id, label]) => (
                  <li key={id}>
                    <a
                      href={routeToPath(id)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(id);
                      }}
                      className="hover:text-[#C8F34A] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Community */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8F34A]">
                Community
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F5F4DC]/80">
                {(
                  [
                    ['ambassadors', 'Ambassadors'],
                    ['track', 'Track Order'],
                    ['about', 'About & FAQ'],
                    ['contact', 'Contact'],
                  ] as [AppRoute, string][]
                ).map(([id, label]) => (
                  <li key={id}>
                    <a
                      href={routeToPath(id)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(id);
                      }}
                      className="hover:text-[#C8F34A] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact / Start CTA */}
            <div className="md:col-span-3 space-y-4">
              <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8F34A]">
                Start a Batch
              </h3>
              <div className="space-y-1.5 text-sm text-[#A5C99A]">
                <p>Dhaka, Bangladesh</p>
                {settings.contactEmail && (
                  <p className="text-[#F5F4DC]">{settings.contactEmail}</p>
                )}
                {settings.whatsappNumber && (
                  <p className="tabular-nums text-[#F5F4DC]">
                    WhatsApp: {settings.whatsappNumber}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleNav('custom-order')}
                className="inline-flex items-center gap-2 px-5 py-2.5 tlb-btn-primary text-[11px] rounded-[4px] cursor-pointer"
              >
                Request Batch Quote
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#A5C99A]">
            <p>© {new Date().getFullYear()} THE LAST BENCH. All rights reserved.</p>
            <p className="font-editorial-italic text-sm text-[#F5F4DC]/75">
              School ends. The memories don&rsquo;t.
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Editorial Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
            className="fixed inset-0 z-50 bg-[#001F19]/80 backdrop-blur-sm flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="w-full max-w-xs h-full bg-[#022C23] border-l border-[#A5C99A]/20 text-[#F5F4DC] flex flex-col p-6"
            >
              <div className="flex items-center justify-between pb-6 border-b border-[#A5C99A]/15">
                <TlbDeskLockupSvg variant="dark" className="w-24 h-auto" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-full border border-[#A5C99A]/30 flex items-center justify-center hover:border-[#C8F34A] hover:text-[#C8F34A] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto py-6 space-y-1">
                {allNav.map((item) => {
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center justify-between py-3 px-2 border-b border-[#A5C99A]/10 text-left transition-colors cursor-pointer ${
                        active ? 'text-[#C8F34A]' : 'text-[#F5F4DC] hover:text-[#C8F34A]'
                      }`}
                    >
                      <span className="font-serif text-xl">{item.label}</span>
                      <ArrowRight className="w-4 h-4 opacity-60" aria-hidden="true" />
                    </button>
                  );
                })}
              </nav>

              <div className="pt-5 border-t border-[#A5C99A]/15 space-y-3">
                <button
                  type="button"
                  onClick={() => handleNav('custom-order')}
                  className="w-full py-3 tlb-btn-primary text-xs rounded-[4px] cursor-pointer"
                >
                  Start Your Batch Collection
                </button>
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      void signOutUser();
                      setDrawerOpen(false);
                    }}
                    className="w-full py-2.5 text-xs font-heading uppercase tracking-[0.12em] text-[#A5C99A] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    Sign Out ({user.displayName?.split(' ')[0] || 'Account'})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      void signInWithGoogle();
                      setDrawerOpen(false);
                    }}
                    className="w-full py-2.5 text-xs font-heading uppercase tracking-[0.12em] text-[#F5F4DC] border border-[#A5C99A]/30 rounded-[4px] hover:border-[#C8F34A] transition-colors cursor-pointer"
                  >
                    Sign In with Google
                  </button>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
