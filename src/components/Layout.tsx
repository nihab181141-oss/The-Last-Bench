import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Compass,
  Globe,
  GraduationCap,
  Heart,
  HelpCircle,
  Home,
  Instagram,
  Layers,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  PackageCheck,
  Scissors,
  Shield,
  ShoppingBag,
  User,
  Users,
  X,
  type LucideIcon,
  Share2,
} from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useFirebase } from '../contexts/FirebaseContext';
import { OFFICIAL_SOCIAL_LINKS, routeToPath, SeoRouteId } from '../lib/seo';
import { SiteSettings } from '../types/domain';
import { MagneticButton, OriginDropdown, OriginDropdownItem } from './motion/PremiumInteractions';
import { TlbDeskLockupSvg } from './TlbDeskLockupSvg';
import {
  BackToTopProgressButton,
  FloatingWhatsAppButton,
  ScrollReadingProgress,
} from './WordPressBlocks';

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

const ROUTE_ICON_MAP: Record<AppRoute, LucideIcon> = {
  home: Home,
  shop: ShoppingBag,
  collections: Layers,
  'custom-order': Scissors,
  schools: GraduationCap,
  track: PackageCheck,
  ambassadors: Award,
  about: HelpCircle,
  contact: Mail,
  admin: Shield,
};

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

  const allNav: { id: AppRoute; label: string; desc: string }[] = [
    { id: 'home', label: 'Home', desc: 'Brand editorial overview' },
    { id: 'shop', label: 'Collection', desc: 'Browse hoodies, tees & jackets' },
    { id: 'collections', label: 'Editions', desc: 'Curated campus series' },
    { id: 'custom-order', label: 'Custom Orders', desc: 'Build your batch quote' },
    { id: 'track', label: 'Track Order', desc: 'Live production pipeline' },
    { id: 'schools', label: 'School Network', desc: 'Partner institutions & clubs' },
    { id: 'ambassadors', label: 'Ambassadors', desc: 'Campus rep program' },
    { id: 'about', label: 'About & FAQ', desc: 'Craft, policy & questions' },
    { id: 'contact', label: 'Contact', desc: 'Reach our Dhaka studio' },
    ...(isAdmin
      ? [{ id: 'admin' as AppRoute, label: 'Admin Console', desc: 'Store & order command center' }]
      : []),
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
      <ScrollReadingProgress />

      {/* Announcement Strip */}
      {settings.announcementEnabled && settings.announcementText && (
        <div className="w-full bg-gradient-to-r from-[#B8E735] via-[#C8F34A] to-[#B8E735] text-[#001F19] px-4 py-2 text-center text-[11px] font-heading font-bold uppercase tracking-[0.14em] border-b border-[#063D30]/15">
          <div className="max-w-[1440px] mx-auto flex items-center justify-center gap-2">
            <Award className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{settings.announcementText}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          </div>
        </div>
      )}

      {/* Refined Editorial Header */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isHomeTop
            ? 'bg-[#001F19]/82 backdrop-blur-lg border-b border-[#A5C99A]/10'
            : scrolled
              ? 'bg-[#001F19]/96 backdrop-blur-xl border-b border-[#C8F34A]/18 shadow-[0_16px_42px_-22px_rgba(0,0,0,0.88)]'
              : 'bg-[#001F19] border-b border-[#A5C99A]/14'
        }`}
      >
        <div
          className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled ? 'h-[82px]' : 'h-[96px]'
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
              className="w-40 sm:w-52 lg:w-64 h-auto group-hover:scale-[1.03] transition-transform"
            />
          </a>

          {/* Primary Navigation with Crisp Icons */}
          <LayoutGroup id="tlb-editorial-nav">
            <nav
              aria-label="Primary"
              className="hidden lg:flex items-center gap-1 bg-[#022C23]/75 border border-[#A5C99A]/18 rounded-full px-1.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
            >
              {primaryNav.map((item) => {
                const active = route === item.id;
                const Icon = ROUTE_ICON_MAP[item.id];
                return (
                  <a
                    key={item.id}
                    href={routeToPath(item.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(item.id);
                    }}
                    className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-heading font-semibold uppercase tracking-[0.11em] whitespace-nowrap transition-colors ${
                      active
                        ? 'text-[#001F19]'
                        : 'text-[#F5F4DC]/82 hover:text-[#C8F34A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="tlb-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-b from-[#D9FA70] to-[#C2EF3E] shadow-[0_6px_16px_-6px_rgba(200,243,74,0.65)]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5" strokeWidth={active ? 2.1 : 1.75} aria-hidden="true" />
                    <span className="relative z-10">{item.label}</span>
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
                className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 tlb-btn-ghost-dark text-[11px] uppercase tracking-[0.1em] cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-[#C8F34A]" strokeWidth={1.85} aria-hidden="true" />
                <span>Admin</span>
              </button>
            )}

            <OriginDropdown
              triggerLabel={user ? user.displayName?.split(' ')[0] || 'Account' : 'Account'}
              items={accountItems}
              triggerClassName="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#A5C99A]/18 bg-[#022C23]/60 text-[11px] font-heading font-semibold uppercase tracking-[0.1em] text-[#F5F4DC]/90 hover:text-[#C8F34A] hover:border-[#C8F34A]/45 transition-colors cursor-pointer"
              align="right"
            />

            {onOpenSaved && (
              <button
                type="button"
                onClick={onOpenSaved}
                aria-label={`Saved items (${savedCount})`}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-[12px] border border-[#A5C99A]/22 bg-[#022C23]/65 text-[#F5F4DC]/90 hover:text-[#C8F34A] hover:border-[#C8F34A]/50 transition-all cursor-pointer"
              >
                <Heart className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                {savedCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8F34A] text-[#001F19] text-[9px] font-mono font-bold flex items-center justify-center shadow-[0_4px_10px_-2px_rgba(200,243,74,0.8)]">
                    {savedCount}
                  </span>
                )}
              </button>
            )}

            <MagneticButton
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex items-center gap-2 px-4 py-2.5 tlb-btn-primary text-[11px] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5" strokeWidth={2.1} aria-hidden="true" />
                <span className="hidden sm:inline">Bag</span>
                <span className="font-mono text-[11px] font-bold">({cartCount})</span>
              </span>
            </MagneticButton>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[12px] border border-[#A5C99A]/30 bg-[#022C23]/75 text-[#F5F4DC] hover:border-[#C8F34A] hover:text-[#C8F34A] transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content — Edge-to-Edge Editorial Bands */}
      <main className="flex-1 w-full min-w-0 bg-[#FFFFFF]">{children}</main>

      {/* Luxury Editorial Footer — Midnight / Dark Evergreen */}
      <footer className="relative w-full bg-[#001F19] tlb-bg-grid-dark text-[#F5F4DC] border-t border-[#C8F34A]/18 overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[180px] rounded-full bg-[#39B96B]/14 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#A5C99A]/18">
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
                  className="w-32 sm:w-40 h-auto group-hover:scale-[1.03] transition-transform"
                />
                <div className="border-l border-[#C8F34A]/25 pl-5 hidden sm:block space-y-1">
                  <p className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8F34A]">
                    <Award className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                    Made for Every Memory
                  </p>
                  <p className="font-editorial-italic text-xl text-[#F5F4DC]/90 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#39B96B]" strokeWidth={1.8} aria-hidden="true" />
                    Dhaka, Bangladesh
                  </p>
                </div>
              </a>
              <p className="text-sm text-[#A5C99A] leading-relaxed max-w-sm">
                A student lifestyle and custom merchandise house turning school friendships,
                batch identities, and campus stories into wearable keepsakes across Bangladesh.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={OFFICIAL_SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 tlb-btn-ghost-dark text-[11px] uppercase tracking-[0.12em]"
                >
                  <Globe className="w-3.5 h-3.5 text-[#C8F34A]" strokeWidth={1.8} aria-hidden="true" />
                  <span>Facebook</span>
                  <ArrowUpRight className="w-3 h-3 opacity-70" aria-hidden="true" />
                </a>
                <a
                  href={OFFICIAL_SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 tlb-btn-ghost-dark text-[11px] uppercase tracking-[0.12em]"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#C8F34A]" strokeWidth={1.8} aria-hidden="true" />
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3 h-3 opacity-70" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Explore */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="flex items-center gap-2 font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8F34A]">
                <Compass className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F5F4DC]/82">
                {(
                  [
                    ['shop', 'Collection'],
                    ['collections', 'Editions'],
                    ['custom-order', 'Custom Batch'],
                    ['schools', 'School Network'],
                  ] as [AppRoute, string][]
                ).map(([id, label]) => {
                  const Icon = ROUTE_ICON_MAP[id];
                  return (
                    <li key={id}>
                      <a
                        href={routeToPath(id)}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav(id);
                        }}
                        className="group wp-link-underline gap-2 hover:text-[#C8F34A] transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#A5C99A]/70 group-hover:text-[#C8F34A] transition-colors" strokeWidth={1.75} aria-hidden="true" />
                        <span>{label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Community */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="flex items-center gap-2 font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8F34A]">
                <Users className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                Community
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F5F4DC]/82">
                {(
                  [
                    ['ambassadors', 'Ambassadors'],
                    ['track', 'Track Order'],
                    ['about', 'About & FAQ'],
                    ['contact', 'Contact'],
                  ] as [AppRoute, string][]
                ).map(([id, label]) => {
                  const Icon = ROUTE_ICON_MAP[id];
                  return (
                    <li key={id}>
                      <a
                        href={routeToPath(id)}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav(id);
                        }}
                        className="group wp-link-underline gap-2 hover:text-[#C8F34A] transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#A5C99A]/70 group-hover:text-[#C8F34A] transition-colors" strokeWidth={1.75} aria-hidden="true" />
                        <span>{label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Contact / Start CTA */}
            <div className="md:col-span-3 space-y-4">
              <div className="tlb-card-dark p-5 space-y-4">
                <h3 className="flex items-center gap-2 font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8F34A]">
                  <Scissors className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                  Start a Batch
                </h3>
                <div className="space-y-2 text-xs text-[#A5C99A]">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#39B96B] shrink-0" aria-hidden="true" />
                    <span>Dhaka, Bangladesh</span>
                  </p>
                  {settings.contactEmail && (
                    <p className="flex items-center gap-2 text-[#F5F4DC] break-all">
                      <Mail className="w-3.5 h-3.5 text-[#C8F34A] shrink-0" aria-hidden="true" />
                      <span>{settings.contactEmail}</span>
                    </p>
                  )}
                  {settings.whatsappNumber && (
                    <p className="flex items-center gap-2 font-mono text-[#F5F4DC]">
                      <MessageCircle className="w-3.5 h-3.5 text-[#39B96B] shrink-0" aria-hidden="true" />
                      <span>{settings.whatsappNumber}</span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleNav('custom-order')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 tlb-btn-primary text-[11px] cursor-pointer"
                >
                  <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Request Batch Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#A5C99A]">
            <p className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-[#39B96B]" aria-hidden="true" />
              <span>© {new Date().getFullYear()} THE LAST BENCH. All rights reserved.</span>
            </p>
            <p className="font-editorial-italic text-base text-[#F5F4DC]/80 flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-[#C8F34A]" aria-hidden="true" />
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
            className="fixed inset-0 z-50 bg-[#001F19]/82 backdrop-blur-sm flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="w-full max-w-xs h-full bg-[#022C23] border-l border-[#C8F34A]/20 text-[#F5F4DC] flex flex-col p-6"
            >
              <div className="flex items-center justify-between pb-6 border-b border-[#A5C99A]/18">
                <TlbDeskLockupSvg variant="dark" className="w-28 h-auto" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-[10px] border border-[#A5C99A]/30 flex items-center justify-center hover:border-[#C8F34A] hover:text-[#C8F34A] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto py-5 space-y-1.5">
                {allNav.map((item) => {
                  const active = route === item.id;
                  const Icon = ROUTE_ICON_MAP[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`group w-full flex items-center justify-between gap-3 py-2.5 px-3 rounded-[12px] text-left transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#C8F34A]/14 border-[#C8F34A]/40 text-[#C8F34A]'
                          : 'border-transparent hover:bg-[#FFFFFF]/6 text-[#F5F4DC]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 border ${
                            active
                              ? 'bg-[#C8F34A] text-[#001F19] border-[#C8F34A]'
                              : 'bg-[#063D30] text-[#C8F34A] border-[#A5C99A]/20'
                          }`}
                        >
                          <Icon className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-serif text-lg leading-tight">{item.label}</span>
                          <span className="block text-[10px] text-[#A5C99A]/75 truncate">{item.desc}</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-55 group-hover:translate-x-0.5 transition-transform shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </nav>

              <div className="pt-5 border-t border-[#A5C99A]/18 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleNav('custom-order')}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 tlb-btn-primary text-xs cursor-pointer"
                >
                  <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Start Your Batch Collection</span>
                </button>
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      void signOutUser();
                      setDrawerOpen(false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 tlb-btn-ghost-dark text-xs uppercase tracking-[0.12em] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out ({user.displayName?.split(' ')[0] || 'Account'})</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      void signInWithGoogle();
                      setDrawerOpen(false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 tlb-btn-ghost-dark text-xs uppercase tracking-[0.12em] cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign In with Google</span>
                  </button>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* WordPress-style Global Floating Helpers */}
      {route !== 'admin' && (
        <FloatingWhatsAppButton whatsappNumber={settings.whatsappNumber} />
      )}
      <BackToTopProgressButton />
    </div>
  );
};
