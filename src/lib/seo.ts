import type { Product, SiteSettings } from '../types/domain';
import seoRoutes from './seoRoutes.json';

export type SeoRouteId =
  | 'home'
  | 'about'
  | 'shop'
  | 'collections'
  | 'custom-order'
  | 'schools'
  | 'ambassadors'
  | 'track'
  | 'contact'
  | 'admin'
  | 'not-found';

interface RouteSeoMeta {
  title: string;
  description: string;
  breadcrumbLabel?: string;
  noindex?: boolean;
}

export const OFFICIAL_SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/thelastbench.bd.store',
  instagram: 'https://www.instagram.com/thelastbench.bd.store',
} as const;

export const ABOUT_FAQ_ITEMS = [
  {
    question: 'Who can order custom merchandise from THE LAST BENCH in Bangladesh?',
    answer:
      'Schools, colleges, universities, medical colleges, engineering institutions, academic departments, student clubs, organizations, and student groups across Bangladesh can order custom merchandise tailored to their ideas and requirements.',
  },
  {
    question: 'What custom products does THE LAST BENCH produce?',
    answer:
      'THE LAST BENCH produces Custom Hoodies, Oversized T-Shirts, Regular T-Shirts, Varsity Jackets, Sweatshirts, Batch Merchandise, Farewell T-Shirts, Graduation Merchandise, Departmental Hoodies, Club & Event Merchandise, and Custom Institutional Apparel.',
  },
  {
    question: 'How do the design services and free designer offer work?',
    answer:
      'You can submit your own ready-made design, hire our designers to create a custom design, or customize an existing design from our collection. For confirmed hoodie orders exceeding 150 pieces, professional design services are provided free of charge with no separate designer fee.',
  },
  {
    question: 'How does THE LAST BENCH handle quality inspection and delivery?',
    answer:
      'After you share your requirements and approve the quotation, we arrange production using quality fabrics, professional stitching, accurate sizing, and crisp printing or embroidery. Every order goes through quality inspection before delivery.',
  },
];

export const ROUTE_SEO: Record<SeoRouteId, RouteSeoMeta> = {
  home: {
    title: 'THE LAST BENCH — Student Lifestyle & Custom Merch Bangladesh',
    description:
      'The Last Bench is a student lifestyle and custom merchandise brand in Bangladesh offering batch hoodies, oversized tees, varsity jackets, and institutional apparel.',
  },
  shop: {
    title: 'Shop Batch Hoodies, Varsity Jackets & Tees | THE LAST BENCH',
    description:
      'Shop student merchandise in Bangladesh from The Last Bench: custom school hoodies, college batch hoodies, varsity jackets, oversized t-shirts, and farewell apparel.',
    breadcrumbLabel: 'Shop',
  },
  collections: {
    title: 'Merchandise Collections & Categories | THE LAST BENCH Bangladesh',
    description:
      'Explore student clothing categories in Bangladesh: custom hoodies, oversized and regular t-shirts, varsity jackets, sweatshirts, and batch reunion merchandise.',
    breadcrumbLabel: 'Collections',
  },
  'custom-order': {
    title: 'Custom School & College Batch Orders | THE LAST BENCH',
    description:
      'Request a quote for school batch hoodies, custom college jackets, farewell merch, or club apparel in Bangladesh. Free design service on 150+ confirmed hoodies.',
    breadcrumbLabel: 'Custom Orders',
  },
  schools: {
    title: 'Institutional & Campus Partnerships | THE LAST BENCH Bangladesh',
    description:
      'Partner with The Last Bench for custom school, college, university, medical college, and engineering institution merchandise across Bangladesh.',
    breadcrumbLabel: 'School & Campus Network',
  },
  ambassadors: {
    title: 'Campus Ambassador Program Bangladesh | THE LAST BENCH',
    description:
      'Represent The Last Bench at your school, college, or university in Bangladesh. Connect student groups with custom merchandise and earn verified commissions.',
    breadcrumbLabel: 'Ambassador Program',
  },
  track: {
    title: 'Track Your Custom Merchandise Order | THE LAST BENCH',
    description:
      'Check live production, quality inspection, and dispatch status for your The Last Bench batch or institutional merchandise order in Bangladesh.',
    breadcrumbLabel: 'Track Order',
  },
  about: {
    title: 'About THE LAST BENCH — Student Clothing Brand Bangladesh',
    description:
      'Discover The Last Bench Bangladesh: student lifestyle philosophy, quality fabrics, embroidery and printing standards, design services, and nationwide delivery.',
    breadcrumbLabel: 'About',
  },
  contact: {
    title: 'Contact Studio Desk | THE LAST BENCH Bangladesh',
    description:
      'Contact The Last Bench in Bangladesh for custom school hoodies, college batch hoodies, varsity jacket quotations, and institutional apparel inquiries.',
    breadcrumbLabel: 'Contact',
  },
  admin: {
    title: 'Admin Console | THE LAST BENCH',
    description: 'Internal operations console for THE LAST BENCH.',
    noindex: true,
  },
  'not-found': {
    title: 'Page Not Found (404) | THE LAST BENCH',
    description: 'The requested page could not be found on THE LAST BENCH.',
    noindex: true,
  },
};

export function routeToPath(route: Exclude<SeoRouteId, 'not-found'>): string {
  return route === 'home' ? '/' : `/${route}`;
}

export function getSiteOrigin(): string {
  const configured = import.meta.env.VITE_SITE_URL?.trim().replace(/\/+$/, '');
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured;
  }
  return seoRoutes.defaultOrigin;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string | null): void {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id: string, payload: Record<string, unknown> | null): void {
  const existing = document.getElementById(id);
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  const script = (existing as HTMLScriptElement | null) || document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(payload);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function applyRouteSeo(options: {
  route: SeoRouteId;
  settings: SiteSettings;
  selectedProduct?: Product | null;
}): void {
  if (typeof document === 'undefined') return;
  const { route, settings, selectedProduct } = options;
  const origin = getSiteOrigin();
  const meta = ROUTE_SEO[route];
  const isNoindex = Boolean(meta.noindex);
  const canonicalUrl = isNoindex
    ? null
    : `${origin}${routeToPath(route as Exclude<SeoRouteId, 'not-found'>)}`;
  const ogImageUrl = `${origin}/assets/tlb-og-share.jpg`;
  const logoUrl = `${origin}/assets/tlb-stacked-crest.svg`;

  const activeTitle =
    selectedProduct && !isNoindex
      ? `${selectedProduct.name} — ${selectedProduct.category} | THE LAST BENCH`
      : meta.title;
  const activeDescription =
    selectedProduct && !isNoindex && selectedProduct.description
      ? selectedProduct.description.slice(0, 158)
      : meta.description;

  document.title = activeTitle;
  document.documentElement.lang = 'en';

  upsertMeta('name', 'description', activeDescription);
  upsertMeta(
    'name',
    'robots',
    isNoindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  );

  upsertCanonical(canonicalUrl);

  upsertMeta('property', 'og:type', selectedProduct ? 'product' : 'website');
  upsertMeta('property', 'og:site_name', 'THE LAST BENCH');
  upsertMeta('property', 'og:locale', 'en_BD');
  upsertMeta('property', 'og:title', activeTitle);
  upsertMeta('property', 'og:description', activeDescription);
  upsertMeta('property', 'og:url', canonicalUrl || `${origin}/`);
  upsertMeta('property', 'og:image', ogImageUrl);
  upsertMeta('property', 'og:image:secure_url', ogImageUrl);
  upsertMeta('property', 'og:image:type', 'image/jpeg');
  upsertMeta('property', 'og:image:width', '1376');
  upsertMeta('property', 'og:image:height', '768');
  upsertMeta(
    'property',
    'og:image:alt',
    'THE LAST BENCH — Custom Merchandise for Every Institution in Bangladesh',
  );

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', activeTitle);
  upsertMeta('name', 'twitter:description', activeDescription);
  upsertMeta('name', 'twitter:image', ogImageUrl);
  upsertMeta(
    'name',
    'twitter:image:alt',
    'THE LAST BENCH — Student Lifestyle & Custom Merchandise Bangladesh',
  );

  // Base Organization + WebSite schema (strictly factual, no invented address/phone/reviews)
  const organizationSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'THE LAST BENCH',
    alternateName: 'TLB',
    description:
      'Student Lifestyle & Merchandise Brand in Bangladesh creating custom school hoodies, college batch hoodies, varsity jackets, oversized t-shirts, and institutional apparel.',
    url: origin,
    logo: logoUrl,
    image: ogImageUrl,
    sameAs: [OFFICIAL_SOCIAL_LINKS.facebook, OFFICIAL_SOCIAL_LINKS.instagram],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Dhaka',
      addressCountry: 'BD',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Bangladesh',
    },
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
  };

  const storeSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    '@id': `${origin}/#store`,
    name: 'THE LAST BENCH',
    alternateName: 'TLB',
    description:
      'Student lifestyle apparel and custom institutional merchandise store in Bangladesh offering batch hoodies, oversized tees, varsity jackets, sweatshirts, and farewell apparel.',
    url: origin,
    logo: logoUrl,
    image: ogImageUrl,
    currenciesAccepted: 'BDT',
    priceRange: '৳৳',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Dhaka',
      addressCountry: 'BD',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Bangladesh',
    },
    sameAs: [OFFICIAL_SOCIAL_LINKS.facebook, OFFICIAL_SOCIAL_LINKS.instagram],
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
    ...(settings.whatsappNumber ? { telephone: settings.whatsappNumber } : {}),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Custom Student & Institutional Merchandise',
      itemListElement: [
        'Custom Hoodies',
        'Oversized T-Shirts',
        'Regular T-Shirts',
        'Varsity Jackets',
        'Sweatshirts',
        'Batch & Farewell Merchandise',
      ].map((name) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Product', name },
      })),
    },
  };

  const websiteSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: 'THE LAST BENCH',
    alternateName: 'TLB',
    url: origin,
    inLanguage: 'en',
    publisher: {
      '@id': `${origin}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${origin}/shop?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  upsertJsonLd('tlb-ld-org', organizationSchema);
  upsertJsonLd('tlb-ld-store', storeSchema);
  upsertJsonLd('tlb-ld-website', websiteSchema);

  if (isNoindex || !canonicalUrl) {
    upsertJsonLd('tlb-ld-webpage', null);
    upsertJsonLd('tlb-ld-breadcrumb', null);
    upsertJsonLd('tlb-ld-faq', null);
    upsertJsonLd('tlb-ld-product', null);
    return;
  }

  upsertJsonLd('tlb-ld-webpage', {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: activeTitle,
    description: activeDescription,
    url: canonicalUrl,
    inLanguage: 'en',
    isPartOf: {
      '@type': 'WebSite',
      name: 'THE LAST BENCH',
      url: origin,
    },
  });

  if (route !== 'home' && meta.breadcrumbLabel) {
    upsertJsonLd('tlb-ld-breadcrumb', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${origin}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: meta.breadcrumbLabel,
          item: canonicalUrl,
        },
      ],
    });
  } else {
    upsertJsonLd('tlb-ld-breadcrumb', null);
  }

  if (route === 'about') {
    upsertJsonLd('tlb-ld-faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: ABOUT_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  } else {
    upsertJsonLd('tlb-ld-faq', null);
  }

  if (selectedProduct && selectedProduct.published && selectedProduct.basePriceBdt > 0) {
    const prodImg =
      selectedProduct.imageUrl && selectedProduct.imageUrl.startsWith('http')
        ? selectedProduct.imageUrl
        : selectedProduct.imageUrl && selectedProduct.imageUrl.startsWith('/')
          ? `${origin}${selectedProduct.imageUrl}`
          : undefined;

    upsertJsonLd('tlb-ld-product', {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: selectedProduct.name,
      description: selectedProduct.description,
      category: selectedProduct.category,
      brand: {
        '@type': 'Brand',
        name: 'THE LAST BENCH',
      },
      ...(prodImg ? { image: [prodImg] } : {}),
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BDT',
        price: selectedProduct.basePriceBdt,
        availability:
          selectedProduct.stockCount > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/PreOrder',
        url: canonicalUrl,
      },
    });
  } else {
    upsertJsonLd('tlb-ld-product', null);
  }
}
