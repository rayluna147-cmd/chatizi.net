import fs from 'node:fs';
import path from 'node:path';

const SITE_HOST = 'chatizi.net';
const KEY = process.env.INDEXNOW_KEY || 'chatizi-indexlab-8f9c2a4d7e1b6035';
const KEY_LOCATION = `https://${SITE_HOST}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/IndexNow';

const dryRun = process.argv.includes('--dry-run');
const manifestPath = path.join(process.cwd(), 'dist', 'indexnow-manifest.json');
const statePath = path.join(process.cwd(), '.indexnow-state.local.json');

if (!fs.existsSync(manifestPath)) {
  console.error('[IndexNow] dist/indexnow-manifest.json not found. Run npm run build first.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const prevState = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : { urls: {} };

const changedUrls = Object.entries(manifest.urls)
  .filter(([url, hash]) => prevState.urls[url] !== hash)
  .map(([url]) => url);

console.log(`[IndexNow] Total indexable URLs: ${Object.keys(manifest.urls).length}`);
console.log(`[IndexNow] Changed/New URLs to submit: ${changedUrls.length}`);

if (changedUrls.length === 0) {
  console.log('[IndexNow] No URL changes detected. Skipping submission.');
  process.exit(0);
}

if (dryRun) {
  console.log('[IndexNow DRY-RUN] Payload prepared (not sent):');
  console.log(JSON.stringify({ host: SITE_HOST, key: KEY, keyLocation: KEY_LOCATION, urlListCount: changedUrls.length, sample: changedUrls.slice(0, 5) }, null, 2));
  process.exit(0);
}

async function submit() {
  const payload = {
    host: SITE_HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: changedUrls,
  };

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
      });
      console.log(`[IndexNow] Attempt ${attempt} HTTP Status: ${res.status}`);
      if (res.status === 200) {
        console.log('[IndexNow] 200 OK — Submission accepted and key verified.');
        fs.writeFileSync(statePath, JSON.stringify({ lastSubmit: new Date().toISOString(), status: 200, urls: manifest.urls }, null, 2));
        return;
      }
      if (res.status === 202) {
        console.log('[IndexNow] 202 Accepted — Request received, key validation pending.');
        fs.writeFileSync(statePath, JSON.stringify({ lastSubmit: new Date().toISOString(), status: 202, urls: manifest.urls }, null, 2));
        return;
      }
      console.error(`[IndexNow] Unexpected status ${res.status}: ${await res.text()}`);
    } catch (err) {
      console.error(`[IndexNow] Attempt ${attempt} error:`, err.message);
    }
  }
  process.exit(1);
}

submit();
