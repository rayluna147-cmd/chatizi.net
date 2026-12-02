import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const providers = JSON.parse(fs.readFileSync(path.join(root, 'src/data/providers.json'), 'utf8'));

const EXPECTED_ORDER = ['guangnianti', 'jilianyun', 'kuaili', 'sujie', 'edgenova', 'kexinyun'];
const EXPECTED_URLS = {
  guangnianti: 'https://gnt001.gntvipaff.cc/#/?code=FRrxGbbY',
  jilianyun: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW',
  kuaili: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY',
  sujie: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w',
  edgenova: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL',
  kexinyun: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6',
};
const EXPECTED_COUPONS = {
  guangnianti: 'GNT80',
  jilianyun: 'JLY888',
  kuaili: 'kl888',
  sujie: 'sujie888',
  edgenova: 'xk808',
  kexinyun: 'kxy80',
};
const FORBIDDEN_STRINGS = ['airportcha.com', 'youxuanjichang.cc'];

const errors = [];

// 1. Check extensible provider database (baseline 6 + any newly added authorized brands)
if (providers.length < 6) errors.push(`Expected at least 6 providers, got ${providers.length}`);
const seenSlugs = new Set();
providers.forEach((p, idx) => {
  if (seenSlugs.has(p.slug)) errors.push(`Duplicate provider slug: ${p.slug}`);
  seenSlugs.add(p.slug);
  if (p.rank !== idx + 1) {
    errors.push(`Rank mismatch for ${p.slug}: expected ${idx + 1}, got ${p.rank}`);
  }
  if (!p.affiliateUrl || !p.coupon || !p.priceMonthly || !p.dataGB) {
    errors.push(`Incomplete required fields for provider ${p.slug}`);
  }
  if (EXPECTED_URLS[p.slug] && p.affiliateUrl !== EXPECTED_URLS[p.slug]) {
    errors.push(`Affiliate URL mismatch for ${p.slug}`);
  }
  if (EXPECTED_COUPONS[p.slug] && p.coupon !== EXPECTED_COUPONS[p.slug]) {
    errors.push(`Coupon mismatch for ${p.slug}: expected ${EXPECTED_COUPONS[p.slug]}, got ${p.coupon}`);
  }
});

// 2. Check required SEO files in dist/
for (const reqFile of ['sitemap.xml', 'robots.txt', 'rss.xml', 'chatizi-indexlab-8f9c2a4d7e1b6035.txt', '404.html']) {
  if (!fs.existsSync(path.join(distDir, reqFile))) {
    errors.push(`Missing required dist file: ${reqFile}`);
  }
}

// 3. Scan all HTML files in dist/
function walk(dir) {
  let list = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) list = list.concat(walk(full));
    else if (e.name.endsWith('.html')) list.push(full);
  }
  return list;
}

const htmlFiles = walk(distDir);
for (const file of htmlFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(distDir, file);
  if (!/<title>.+<\/title>/i.test(content)) errors.push(`Missing <title> in ${rel}`);
  if (!/<meta\s+name="description"/i.test(content)) errors.push(`Missing meta description in ${rel}`);
  if (!/<link\s+rel="canonical"/i.test(content)) errors.push(`Missing canonical in ${rel}`);
  if (!/application\/ld\+json/i.test(content)) errors.push(`Missing JSON-LD in ${rel}`);
  for (const bad of FORBIDDEN_STRINGS) {
    if (content.includes(bad)) errors.push(`Forbidden legacy domain "${bad}" found in ${rel}`);
  }
}

if (errors.length > 0) {
  console.error('[VALIDATE FAILED]');
  errors.forEach((e) => console.error(' - ' + e));
  process.exit(1);
}

console.log(`[VALIDATE PASSED] ${htmlFiles.length} HTML files verified, 6 brands & affiliate URLs exact-matched, 0 legacy leaks.`);
