import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppRoute, Layout } from './components/Layout';
import { ToastProvider, useToast } from './components/ToastProvider';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { DEFAULT_SITE_SETTINGS } from './data/foundingCatalog';
import { useSavedProducts } from './hooks/useSavedProducts';
import { applyRouteSeo, routeToPath, SeoRouteId } from './lib/seo';
import { HomePage } from './pages/HomePage';
import {
  fetchActiveCampaigns,
  fetchActiveCategories,
  fetchPublishedProducts,
  fetchPublishedReviews,
  fetchSiteSettings,
} from './services/firestoreService';
import {
  Campaign,
  CartItem,
  CategoryRecord,
  Product,
  Review,
  SiteSettings,
} from './types/domain';

const CART_STORAGE_KEY = 'tlb_cart_v1';

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.cartItemId === 'string' &&
    typeof item.productId === 'string' &&
    typeof item.productName === 'string' &&
    typeof item.unitPriceBdt === 'number' &&
    Number.isFinite(item.unitPriceBdt) &&
    item.unitPriceBdt >= 0 &&
    typeof item.quantity === 'number' &&
    Number.isFinite(item.quantity) &&
    item.quantity > 0 &&
    typeof item.size === 'string' &&
    typeof item.color === 'string' &&
    Boolean(item.customization && typeof item.customization === 'object')
  );
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidCartItem) : [];
  } catch {
    return [];
  }
}

const CollectionsPage = lazy(() =>
  import('./pages/CollectionsPage').then((m) => ({ default: m.CollectionsPage })),
);
const ShopPage = lazy(() =>
  import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })),
);
const CustomOrderPage = lazy(() =>
  import('./pages/CustomOrderPage').then((m) => ({ default: m.CustomOrderPage })),
);
const SchoolNetworkPage = lazy(() =>
  import('./pages/SchoolNetworkPage').then((m) => ({ default: m.SchoolNetworkPage })),
);
const AmbassadorPortalPage = lazy(() =>
  import('./pages/AmbassadorPortalPage').then((m) => ({ default: m.AmbassadorPortalPage })),
);
const TrackOrderPage = lazy(() =>
  import('./pages/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutContactPages').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('./pages/AboutContactPages').then((m) => ({ default: m.ContactPage })),
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
const ProductModal = lazy(() =>
  import('./components/ProductModal').then((m) => ({ default: m.ProductModal })),
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer })),
);
const SavedDrawer = lazy(() =>
  import('./components/SavedDrawer').then((m) => ({ default: m.SavedDrawer })),
);
const SizeChartModal = lazy(() =>
  import('./components/SizeChartModal').then((m) => ({ default: m.SizeChartModal })),
);

const VALID_ROUTES: AppRoute[] = [
  'home',
  'about',
  'shop',
  'collections',
  'custom-order',
  'schools',
  'ambassadors',
  'track',
  'contact',
  'admin',
];

function parseRouteFromLocation(): SeoRouteId {
  const hash = window.location.hash.replace('#', '').trim() as AppRoute;
  if (hash && VALID_ROUTES.includes(hash)) {
    return hash;
  }
  const cleanPath = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!cleanPath || cleanPath === 'home') return 'home';
  if (VALID_ROUTES.includes(cleanPath as AppRoute)) {
    return cleanPath as AppRoute;
  }
  return 'not-found';
}

function parseSearchQueryFromLocation(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('q') || '';
}

function RouteFallback() {
  return (
    <div className="py-16 flex items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-[#063D30] border-t-transparent animate-spin" />
    </div>
  );
}

function TheLastBenchApp() {
  const { showToast } = useToast();
  const { savedIds, toggleSaved, clearSaved } = useSavedProducts();
  const [route, setRoute] = useState<SeoRouteId>(parseRouteFromLocation);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState<boolean>(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  const [shopCategory, setShopCategory] = useState<string>('All');
  const [shopSearch, setShopSearch] = useState<string>(parseSearchQueryFromLocation);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customOrderProduct, setCustomOrderProduct] = useState<Product | null>(null);
  const [customOrderCategory, setCustomOrderCategory] = useState<string>('Custom Hoodies');
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [sizeChartState, setSizeChartState] = useState<{ open: boolean; category?: string }>({
    open: false,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [cart]);

  const loadStorefront = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [settingsRes, productsRes, categoriesRes, reviewsRes, campaignsRes] =
        await Promise.allSettled([
          fetchSiteSettings(),
          fetchPublishedProducts(),
          fetchActiveCategories(),
          fetchPublishedReviews(),
          fetchActiveCampaigns(),
        ]);
      if (settingsRes.status === 'fulfilled') setSettings(settingsRes.value);
      if (productsRes.status === 'fulfilled') setProducts(productsRes.value);
      if (categoriesRes.status === 'fulfilled') setCategories(categoriesRes.value);
      if (reviewsRes.status === 'fulfilled') setReviews(reviewsRes.value);
      if (campaignsRes.status === 'fulfilled') setCampaigns(campaignsRes.value);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadStorefront();
  }, [loadStorefront]);

  // Normalize legacy hash URLs (e.g. /#shop -> /shop) and sync popstate/hashchange
  useEffect(() => {
    const hash = window.location.hash.replace('#', '').trim() as AppRoute;
    if (hash && VALID_ROUTES.includes(hash)) {
      window.history.replaceState(null, '', routeToPath(hash));
    }

    const syncFromLocation = () => {
      setRoute(parseRouteFromLocation());
      setShopSearch(parseSearchQueryFromLocation());
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  // Update document title, meta tags, canonical URL, OpenGraph, Twitter Card, and JSON-LD
  useEffect(() => {
    applyRouteSeo({ route, settings, selectedProduct });
  }, [route, settings, selectedProduct]);

  const navigate = useCallback((next: AppRoute) => {
    const targetPath = routeToPath(next);
    if (window.location.pathname !== targetPath || window.location.search || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    setRoute(next);
    if (next === 'shop') {
      setShopCategory('All');
      setShopSearch('');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToCustomOrder = useCallback(
    (opts?: { product?: Product | null; category?: string }) => {
      setCustomOrderProduct(opts?.product ?? null);
      setCustomOrderCategory(opts?.category || opts?.product?.category || 'Custom Hoodies');
      navigate('custom-order');
    },
    [navigate],
  );

  const navigateWithCategory = useCallback((category: string) => {
    setShopCategory(category || 'All');
    setShopSearch('');
    window.history.pushState(null, '', routeToPath('shop'));
    setRoute('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
    setCartOpen(true);
    showToast(`Added ${item.productName} (${item.size}) to bag`, 'success');
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.cartItemId === cartItemId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
    showToast('Item removed from bag', 'info');
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Layout
      route={route}
      onNavigate={navigate}
      cartCount={cartCount}
      onOpenCart={() => setCartOpen(true)}
      savedCount={savedIds.length}
      onOpenSaved={() => setSavedOpen(true)}
      settings={settings}
    >
      {route === 'home' && (
        <HomePage
          products={products}
          loadingCatalog={loadingCatalog}
          reviews={reviews}
          settings={settings}
          onNavigate={navigate}
          onSelectProduct={setSelectedProduct}
          onOrderCategory={(cat) => navigateToCustomOrder({ category: cat })}
        />
      )}

      <Suspense fallback={<RouteFallback />}>
        {route === 'collections' && (
          <CollectionsPage
            categories={categories}
            loadingCatalog={loadingCatalog}
            onSelectCollectionCategory={navigateWithCategory}
            onStartCustomOrder={(cat) => navigateToCustomOrder({ category: cat })}
          />
        )}

        {route === 'shop' && (
          <ShopPage
            products={products}
            loadingCatalog={loadingCatalog}
            campaigns={campaigns}
            initialCategory={shopCategory}
            initialSearch={shopSearch}
            onSelectProduct={setSelectedProduct}
            onGoToCustomOrder={(cat) => navigateToCustomOrder({ category: cat })}
          />
        )}

        {route === 'custom-order' && (
          <CustomOrderPage
            preselectedProduct={customOrderProduct}
            preselectedCategory={customOrderCategory}
            products={products}
            settings={settings}
            onOpenSizeChart={(cat) => setSizeChartState({ open: true, category: cat })}
          />
        )}

        {route === 'schools' && <SchoolNetworkPage />}

        {route === 'ambassadors' && <AmbassadorPortalPage settings={settings} />}

        {route === 'track' && <TrackOrderPage onNavigate={navigate} />}

        {route === 'about' && <AboutPage onNavigate={navigate} />}

        {route === 'contact' && <ContactPage settings={settings} />}

        {route === 'admin' && (
          <AdminDashboardPage settings={settings} onRefreshStorefront={loadStorefront} />
        )}

        {route === 'not-found' && <NotFoundPage onNavigate={navigate} />}

        <AnimatePresence>
          {selectedProduct && (
            <ProductModal
              key={selectedProduct.id}
              product={selectedProduct}
              allProducts={products}
              settings={settings}
              onClose={() => setSelectedProduct(null)}
              onSelectProduct={setSelectedProduct}
              onAddToCart={handleAddToCart}
              onRequestBulkQuote={(prod) => {
                navigateToCustomOrder({ product: prod, category: prod.category });
              }}
              onOpenSizeChart={(cat) => setSizeChartState({ open: true, category: cat })}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {cartOpen && (
            <CartDrawer
              key="tlb-cart-drawer"
              open={cartOpen}
              items={cart}
              settings={settings}
              onClose={() => setCartOpen(false)}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onBrowseShop={() => navigate('shop')}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {savedOpen && (
            <SavedDrawer
              key="tlb-saved-drawer"
              open={savedOpen}
              savedIds={savedIds}
              products={products}
              onClose={() => setSavedOpen(false)}
              onRemoveSaved={(productId) => {
                toggleSaved(productId);
                showToast('Removed from saved items', 'info');
              }}
              onClearSaved={() => {
                clearSaved();
                showToast('Cleared all saved items', 'info');
              }}
              onSelectProduct={setSelectedProduct}
              onBrowseShop={() => navigate('shop')}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {sizeChartState.open && (
            <SizeChartModal
              key="tlb-size-chart-modal"
              open={sizeChartState.open}
              initialCategory={sizeChartState.category}
              onClose={() => setSizeChartState({ open: false })}
            />
          )}
        </AnimatePresence>
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <FirebaseProvider>
            <TheLastBenchApp />
          </FirebaseProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
