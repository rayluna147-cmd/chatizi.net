import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SITE_URL = 'https://chatizi.net';
const DIST_DIR = path.join(process.cwd(), 'dist');
const EXCLUDE_PREFIXES = ['/search/', '/go/', '/404', '/pagefind/'];

function walkHtml(dir, base = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.posix.join(base, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtml(full, rel));
    } else if (entry.name === 'index.html') {
      const route = base ? `/${base}/` : '/';
      results.push({ route, file: full });
    }
  }
  return results;
}

const allPages = walkHtml(DIST_DIR).filter((p) => {
  if (EXCLUDE_PREFIXES.some((ex) => p.route.startsWith(ex))) return false;
  const html = fs.readFileSync(p.file, 'utf8');
  if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) return false;
  return true;
});

allPages.sort((a, b) => a.route.localeCompare(b.route));

const today = '2026-11-27';
const manifest = {};
const urlEntries = allPages.map((p) => {
  const html = fs.readFileSync(p.file, 'utf8');
  const hash = crypto.createHash('sha256').update(html).digest('hex').slice(0, 16);
  const fullUrl = `${SITE_URL}${p.route}`;
  manifest[fullUrl] = hash;
  return `  <url>\n    <loc>${fullUrl}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`;
});

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries.join('\n')}\n</urlset>\n`;

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(
  path.join(DIST_DIR, 'indexnow-manifest.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), count: allPages.length, urls: manifest }, null, 2),
  'utf8'
);

console.log(`[SEO] Generated dist/sitemap.xml (${allPages.length} indexable URLs) & dist/indexnow-manifest.json`);
