import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { PAGES, SITE_URL, SITE_NAME, OG_IMAGE, OG_IMAGE_ALT, absoluteUrl } from './src/seo.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Reemplaza el bloque <!--seo:start--> ... <!--seo:end--> de index.html por las etiquetas de cada página.
function seoTags(page, siteUrl) {
  const url = absoluteUrl(siteUrl, page.path);
  const image = siteUrl + OG_IMAGE;
  return [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="es_AR" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(page.ogTitle || page.title)}" />`,
    `<meta property="og:description" content="${esc(page.ogDescription || page.description)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.ogTitle || page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.ogDescription || page.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join('\n    ');
}

// Las marcas se conservan en el HTML generado para poder reemplazar el bloque otra vez por ruta.
const applySeo = (html, page, siteUrl) =>
  html
    .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, `<!--seo:start-->\n    ${seoTags(page, siteUrl)}\n    <!--seo:end-->`)
    .replaceAll('%SITE_URL%', siteUrl);

function staticSeo(siteUrl) {
  let outDir = 'dist';
  return {
    name: 'dunber-static-seo',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    // En desarrollo y en el index.html del build: metadatos del home.
    transformIndexHtml: {
      order: 'post',
      handler: (html) => applySeo(html, PAGES[0], siteUrl),
    },
    // Después del build: una copia de index.html por ruta, sitemap.xml y robots.txt.
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const base = fs.readFileSync(indexPath, 'utf8');
      for (const page of PAGES.slice(1)) {
        const html = applySeo(base, page, siteUrl);
        const dir = path.join(outDir, page.path);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html);
      }
      const today = new Date().toISOString().slice(0, 10);
      const urls = PAGES.map(
        (p) =>
          `  <url>\n    <loc>${absoluteUrl(siteUrl, p.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`
      ).join('\n');
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
      );
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = (env.VITE_SITE_URL || SITE_URL).replace(/\/+$/, '');
  return {
    plugins: [react(), staticSeo(siteUrl)],
  };
});
