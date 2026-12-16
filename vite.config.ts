import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and generates up-to-date sitemap.xml & robots.txt
      // from src/lib/seoRoutes.json on every production build.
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
          if (fs.existsSync(distDir) && fs.existsSync(routesPath)) {
            const seoConfig = JSON.parse(fs.readFileSync(routesPath, 'utf-8')) as {
              defaultOrigin: string;
              publicRoutes: Array<{
                id: string;
                path: string;
                changefreq: string;
                priority: string;
              }>;
            };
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
