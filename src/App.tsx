import { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppRoute, Layout } from './components/Layout';
import { ProductModal } from './components/ProductModal';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { DEFAULT_PRODUCTS, DEFAULT_SITE_SETTINGS } from './data/foundingCatalog';
import { AboutPage, ContactPage } from './pages/AboutContactPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AmbassadorPortalPage } from './pages/AmbassadorPortalPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { CustomOrderPage } from './pages/CustomOrderPage';
import { HomePage } from './pages/HomePage';
import { SchoolNetworkPage } from './pages/SchoolNetworkPage';
import { ShopPage } from './pages/ShopPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import {
  fetchActiveCampaigns,
  fetchPublishedProducts,
  fetchPublishedReviews,
  fetchSiteSettings,
} from './services/firestoreService';
import { Campaign, CartItem, Product, Review, SiteSettings } from './types/domain';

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

function TheLastBenchApp() {
  const [route, setRoute] = useState<AppRoute>(parseRouteFromLocation);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  const [shopCategory, setShopCategory] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customOrderProduct, setCustomOrderProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const loadStorefront = useCallback(async () => {
    try {
      const [liveSettings, liveProducts, liveReviews, liveCampaigns] = await Promise.all([
        fetchSiteSettings(),
        fetchPublishedProducts(),
        fetchPublishedReviews(),
        fetchActiveCampaigns(),
      ]);
      setSettings(liveSettings);
      setProducts(liveProducts.length > 0 ? liveProducts : DEFAULT_PRODUCTS);
      setReviews(liveReviews);
      setCampaigns(liveCampaigns);
    } catch {
      // Fallback safely to pre-launch defaults if offline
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
          reviews={reviews}
          settings={settings}
          onNavigate={navigate}
          onNavigateWithCategory={navigateWithCategory}
          onSelectProduct={setSelectedProduct}
        />
      )}

      {route === 'collections' && (
        <CollectionsPage
          onSelectCollectionCategory={navigateWithCategory}
          onStartCustomOrder={() => navigate('custom-order')}
        />
      )}

      {route === 'shop' && (
        <ShopPage
          products={products}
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

      <ProductModal
        key={selectedProduct?.id || 'empty'}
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

      <CartDrawer
        open={cartOpen}
        items={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />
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
