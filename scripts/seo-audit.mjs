import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');
const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

const reviewsDir = path.join(process.cwd(), 'src/content/reviews');
const reviewStats = fs.readdirSync(reviewsDir).map((f) => {
  const raw = fs.readFileSync(path.join(reviewsDir, f), 'utf8');
  const body = raw.replace(/^---[\s\S]*?---/, '').trim();
  const cjkCount = (body.match(/[\u4e00-\u9fff]/g) || []).length;
  return { file: f, cjkChars: cjkCount, totalChars: body.length };
});

console.log('=== CHAtizi SEO & Content Audit ===');
console.log(`Sitemap Indexable URLs: ${urls.length}`);
console.log('6 Deep Reviews Character Counts:');
reviewStats.forEach((r) => {
  console.log(` - ${r.file}: ${r.cjkChars} 汉字 / ${r.totalChars} 总字符`);
});
