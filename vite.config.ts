import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

interface SeoRouteSection {
  heading: string;
  body: string;
}

interface SeoRouteEntry {
  id: string;
  path: string;
  changefreq: string;
  priority: string;
  breadcrumbLabel?: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  sections: SeoRouteSection[];
}

interface SeoRoutesConfig {
  defaultOrigin: string;
  brand: {
    name: string;
    alternateName: string;
    tagline: string;
    facebook: string;
    instagram: string;
    ogImage: string;
    logo: string;
    locality: string;
    countryName: string;
    countryCode: string;
  };
  publicRoutes: SeoRouteEntry[];
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSemanticBody(
  route: SeoRouteEntry,
  config: SeoRoutesConfig,
): string {
  const navLinks = config.publicRoutes
    .map((r) => {
      const label = r.id === 'home' ? 'Home' : r.breadcrumbLabel || r.id;
      const isCurrent = r.id === route.id;
      return `<a href="${r.path}" style="color:${isCurrent ? '#073D30' : '#0F1A16'};text-decoration:none;${isCurrent ? 'text-decoration:underline;' : ''}">${escapeHtml(label)}</a>`;
    })
    .join('\n              ');

  const sectionsHtml = route.sections
    .map(
      (sec) => `            <section style="margin-bottom:20px;">
              <h2 style="margin:0 0 6px;font-size:1.25rem;color:#073D30;">${escapeHtml(sec.heading)}</h2>
              <p style="margin:0;line-height:1.6;color:#4D5E57;">${escapeHtml(sec.body)}</p>
            </section>`,
    )
    .join('\n');

  return `<div style="min-height:100vh;background:#F2FBF6;color:#0F1A16;font-family:'Plus Jakarta Sans',sans-serif;padding:24px;">
        <div style="max-width:1280px;margin:0 auto;">
          <header style="margin-bottom:24px;">
            <div style="background:#033724;color:#FFFFFF;border-radius:20px;padding:32px 28px;margin-bottom:12px;">
              <p style="margin:0;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#D2EFE0;">Student Lifestyle &amp; Custom Merchandise · ${escapeHtml(config.brand.countryName)}</p>
              <div style="font-size:clamp(2rem,5vw,3.5rem);font-weight:800;line-height:1.05;margin-top:8px;">${escapeHtml(config.brand.name)}</div>
            </div>
            <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:12px;background:#FFFFFF;border:1px solid #D4E5DC;border-radius:14px;padding:12px 16px;font-size:13px;font-weight:700;">
              ${navLinks}
            </nav>
          </header>
          <main style="background:#E1F6EA;border:1px solid #D4E5DC;border-radius:20px;padding:32px 28px;">
            <h1 style="margin:0 0 12px;font-size:clamp(1.85rem,4vw,3rem);line-height:1.05;color:#0F1A16;">${escapeHtml(route.h1)}</h1>
            <p style="margin:0 0 24px;max-width:720px;line-height:1.65;color:#4D5E57;">${escapeHtml(route.lead)}</p>
${sectionsHtml}
          </main>
          <footer style="margin-top:24px;background:#073D30;color:#FFFFFF;border-radius:20px;padding:24px 28px;font-size:13px;">
            <p style="margin:0 0 8px;"><strong>${escapeHtml(config.brand.name)} (${escapeHtml(config.brand.alternateName)})</strong> — ${escapeHtml(config.brand.tagline)} · ${escapeHtml(config.brand.locality)}, ${escapeHtml(config.brand.countryName)}</p>
            <p style="margin:0;">
              <a href="${config.brand.facebook}" rel="me noopener noreferrer" style="color:#D2EFE0;margin-right:16px;">Facebook</a>
              <a href="${config.brand.instagram}" rel="me noopener noreferrer" style="color:#D2EFE0;">Instagram</a>
            </p>
          </footer>
        </div>
      </div>`;
}

function buildRouteJsonLd(
  route: SeoRouteEntry,
  origin: string,
): string {
  const canonicalUrl = `${origin}${route.path}`;
  const scripts: string[] = [];

  const webpagePayload = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: route.title,
    description: route.description,
    url: canonicalUrl,
    inLanguage: 'en',
    isPartOf: {
      '@type': 'WebSite',
      name: 'THE LAST BENCH',
      url: origin,
    },
  };
  scripts.push(
    `<script id="tlb-ld-webpage" type="application/ld+json">${JSON.stringify(webpagePayload)}</script>`,
  );

  if (route.id !== 'home' && route.breadcrumbLabel) {
    const breadcrumbPayload = {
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
          name: route.breadcrumbLabel,
          item: canonicalUrl,
        },
      ],
    };
    scripts.push(
      `<script id="tlb-ld-breadcrumb" type="application/ld+json">${JSON.stringify(breadcrumbPayload)}</script>`,
    );
  }

  if (route.id === 'about') {
    const faqPayload = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Who can order custom merchandise from THE LAST BENCH in Bangladesh?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Schools, colleges, universities, medical colleges, engineering institutions, academic departments, student clubs, organizations, and student groups across Bangladesh can order custom merchandise tailored to their ideas and requirements.',
          },
        },
        {
          '@type': 'Question',
          name: 'What custom products does THE LAST BENCH produce?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'THE LAST BENCH produces Custom Hoodies, Oversized T-Shirts, Regular T-Shirts, Varsity Jackets, Sweatshirts, Batch Merchandise, Farewell T-Shirts, Graduation Merchandise, Departmental Hoodies, Club & Event Merchandise, and Custom Institutional Apparel.',
          },
        },
        {
          '@type': 'Question',
          name: 'How do the design services and free designer offer work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'You can submit your own ready-made design, hire our designers to create a custom design, or customize an existing design from our collection. For confirmed hoodie orders exceeding 150 pieces, professional design services are provided free of charge with no separate designer fee.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does THE LAST BENCH handle quality inspection and delivery?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'After you share your requirements and approve the quotation, we arrange production using quality fabrics, professional stitching, accurate sizing, and crisp printing or embroidery. Every order goes through quality inspection before delivery.',
          },
        },
      ],
    };
    scripts.push(
      `<script id="tlb-ld-faq" type="application/ld+json">${JSON.stringify(faqPayload)}</script>`,
    );
  }

  return scripts.join('\n    ');
}

function renderRouteHtml(
  templateHtml: string,
  route: SeoRouteEntry,
  config: SeoRoutesConfig,
  origin: string,
): string {
  const canonicalUrl = `${origin}${route.path}`;
  const escapedTitle = escapeHtml(route.title);
  const escapedDesc = escapeHtml(route.description);

  let html = templateHtml;

  // Replace origin references if VITE_SITE_URL overrides defaultOrigin
  if (origin !== config.defaultOrigin) {
    html = html.split(config.defaultOrigin).join(origin);
  }

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapedTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapedDesc}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapedTitle}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapedDesc}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${canonicalUrl}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapedTitle}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapedDesc}" />`,
  );

  const routeJsonLd = buildRouteJsonLd(route, origin);
  html = html.replace('</head>', `    ${routeJsonLd}\n  </head>`);

  const bodyHtml = renderSemanticBody(route, config);
  html = html.replace(
    /<!--TLB_ROOT_START-->[\s\S]*?<!--TLB_ROOT_END-->/,
    `<!--TLB_ROOT_START-->\n      ${bodyHtml}\n    <!--TLB_ROOT_END-->`,
  );

  return html;
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/, generates fresh sitemap.xml & robots.txt,
      // and pre-renders static semantic HTML for every public route in seoRoutes.json.
      {
        name: 'copy-unbundled-src-assets-and-seo',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const routesPath = path.resolve(rootDir, 'src/lib/seoRoutes.json');
          const distIndexPath = path.resolve(distDir, 'index.html');
          if (fs.existsSync(distDir) && fs.existsSync(routesPath)) {
            const seoConfig = JSON.parse(
              fs.readFileSync(routesPath, 'utf-8'),
            ) as SeoRoutesConfig;
            const origin = (
              process.env.VITE_SITE_URL?.trim() || seoConfig.defaultOrigin
            ).replace(/\/+$/, '');
            const today = new Date().toISOString().slice(0, 10);

            const urlsXml = seoConfig.publicRoutes
              .map(
                (r) =>
                  `  <url>\n    <loc>${origin}${r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`,
              )
              .join('\n');
            const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
            fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

            const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\n\nUser-agent: Googlebot\nAllow: /\nDisallow: /admin\nDisallow: /admin/\n\nUser-agent: Bingbot\nAllow: /\nDisallow: /admin\nDisallow: /admin/\n\nSitemap: ${origin}/sitemap.xml\n`;
            fs.writeFileSync(path.resolve(distDir, 'robots.txt'), robotsTxt, 'utf-8');

            if (fs.existsSync(distIndexPath)) {
              const baseHtml = fs.readFileSync(distIndexPath, 'utf-8');
              for (const route of seoConfig.publicRoutes) {
                const rendered = renderRouteHtml(baseHtml, route, seoConfig, origin);
                if (route.path === '/') {
                  fs.writeFileSync(distIndexPath, rendered, 'utf-8');
                } else {
                  const routeDir = path.resolve(distDir, route.path.replace(/^\/+/, ''));
                  fs.mkdirSync(routeDir, {recursive: true});
                  fs.writeFileSync(path.resolve(routeDir, 'index.html'), rendered, 'utf-8');
                }
              }

              // Pre-render a clean noindex 404.html fallback
              let notFoundHtml = baseHtml
                .replace(/<title>[\s\S]*?<\/title>/, '<title>Page Not Found (404) | THE LAST BENCH</title>')
                .replace(
                  /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
                  '<meta name="description" content="The requested page could not be found on THE LAST BENCH." />',
                )
                .replace(
                  /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
                  '<meta name="robots" content="noindex, nofollow" />',
                )
                .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>\s*/, '');
              notFoundHtml = notFoundHtml.replace(
                /<!--TLB_ROOT_START-->[\s\S]*?<!--TLB_ROOT_END-->/,
                `<!--TLB_ROOT_START-->\n      <main style="min-height:100vh;background:#F2FBF6;color:#0F1A16;font-family:'Plus Jakarta Sans',sans-serif;padding:48px 24px;text-align:center;">\n        <h1 style="font-size:2rem;margin:0 0 12px;">Page Not Found (404)</h1>\n        <p style="color:#4D5E57;margin:0 0 20px;">The requested page could not be found on THE LAST BENCH.</p>\n        <a href="/" style="color:#073D30;font-weight:700;">Return to Home</a>\n      </main>\n    <!--TLB_ROOT_END-->`,
              );
              fs.writeFileSync(path.resolve(distDir, '404.html'), notFoundHtml, 'utf-8');
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    build: {
      chunkSizeWarningLimit: 650,
      rolldownOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/firebase')) return 'vendor-firebase';
            if (id.includes('node_modules/motion')) return 'vendor-motion';
            if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
            if (id.includes('node_modules/react')) return 'vendor-react';
            return undefined;
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
