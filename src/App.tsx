import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppRoute, Layout } from './components/Layout';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { DEFAULT_SITE_SETTINGS } from './data/foundingCatalog';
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
const ProductModal = lazy(() =>
  import('./components/ProductModal').then((m) => ({ default: m.ProductModal })),
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer })),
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

function parseRouteFromLocation(): AppRoute {
  const hash = window.location.hash.replace('#', '').trim() as AppRoute;
  if (VALID_ROUTES.includes(hash)) return hash;
  const pathRoute = window.location.pathname.replace(/^\/+|\/+$/g, '') as AppRoute;
  return VALID_ROUTES.includes(pathRoute) ? pathRoute : 'home';
}

function RouteFallback() {
  return (
    <div className="py-16 flex items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-[#123D32] border-t-transparent animate-spin" />
    </div>
  );
}

function TheLastBenchApp() {
  const [route, setRoute] = useState<AppRoute>(parseRouteFromLocation);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState<boolean>(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  const [shopCategory, setShopCategory] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customOrderProduct, setCustomOrderProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const loadStorefront = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [liveSettings, liveProducts, liveCategories, liveReviews, liveCampaigns] =
        await Promise.all([
          fetchSiteSettings(),
          fetchPublishedProducts(),
          fetchActiveCategories(),
          fetchPublishedReviews(),
          fetchActiveCampaigns(),
        ]);
      setSettings(liveSettings);
      setProducts(liveProducts);
      setCategories(liveCategories);
      setReviews(liveReviews);
      setCampaigns(liveCampaigns);
    } catch {
      // Offline-safe: live sections remain empty without fake fallback cards
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadStorefront();
  }, [loadStorefront]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRouteFromLocation());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    window.location.hash = next;
    setRoute(next);
    if (next === 'shop') {
      setShopCategory('All');
    }
  }, []);

  const navigateWithCategory = useCallback((category: string) => {
    setShopCategory(category || 'All');
    window.location.hash = 'shop';
    setRoute('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
    setCartOpen(true);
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
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Layout
      route={route}
      onNavigate={navigate}
      cartCount={cartCount}
      onOpenCart={() => setCartOpen(true)}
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
        />
      )}

      <Suspense fallback={<RouteFallback />}>
        {route === 'collections' && (
          <CollectionsPage
            categories={categories}
            loadingCatalog={loadingCatalog}
            onSelectCollectionCategory={navigateWithCategory}
            onStartCustomOrder={() => navigate('custom-order')}
          />
        )}

        {route === 'shop' && (
          <ShopPage
            products={products}
            loadingCatalog={loadingCatalog}
            campaigns={campaigns}
            initialCategory={shopCategory}
            onSelectProduct={setSelectedProduct}
            onGoToCustomOrder={() => navigate('custom-order')}
          />
        )}

        {route === 'custom-order' && (
          <CustomOrderPage preselectedProduct={customOrderProduct} products={products} />
        )}

        {route === 'schools' && <SchoolNetworkPage />}

        {route === 'ambassadors' && <AmbassadorPortalPage settings={settings} />}

        {route === 'track' && <TrackOrderPage />}

        {route === 'about' && <AboutPage />}

        {route === 'contact' && <ContactPage settings={settings} />}

        {route === 'admin' && (
          <AdminDashboardPage settings={settings} onRefreshStorefront={loadStorefront} />
        )}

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
              setCustomOrderProduct(prod);
              navigate('custom-order');
            }}
          />
        )}

        {cartOpen && (
          <CartDrawer
            open={cartOpen}
            items={cart}
            settings={settings}
            onClose={() => setCartOpen(false)}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={() => setCart([])}
          />
        )}
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <TheLastBenchApp />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
