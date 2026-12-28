import https from 'https';
import http from 'http';
import fs from 'fs';

const db = JSON.parse(fs.readFileSync('./data/db.json', 'utf8'));
const animeSites = db.sites.filter(s => (s.category || '').toLowerCase().includes('anime'));

async function fetchHtml(url) {
  return new Promise((resolve) => {
    try {
      const u = new URL(url);
      const mod = u.protocol === 'https:' ? https : http;
      const req = mod.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        },
        timeout: 8000
      }, res => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const nextUrl = new URL(res.headers.location, url).href;
          return fetchHtml(nextUrl).then(resolve);
        }
        let data = '';
        res.on('data', chunk => { if (data.length < 1000000) data += chunk; });
        res.on('end', () => resolve({ status: res.statusCode, data, finalUrl: url }));
      });
      req.on('error', e => resolve({ error: e.message }));
      req.on('timeout', () => { req.destroy(); resolve({ error: 'timeout' }); });
    } catch (e) {
      resolve({ error: e.message });
    }
  });
}

async function probeUrl(url) {
  return new Promise((resolve) => {
    try {
      const u = new URL(url);
      const mod = u.protocol === 'https:' ? https : http;
      const req = mod.request(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'image/*,*/*'
        },
        timeout: 6000
      }, res => {
        const ct = res.headers['content-type'] || '';
        const cl = parseInt(res.headers['content-length'] || '0', 10);
        if (res.statusCode === 200 && (ct.includes('image') || ct.includes('svg') || ct.includes('icon') || ct.includes('octet-stream'))) {
          resolve({ ok: true, url, ct, cl });
        } else if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const nextUrl = new URL(res.headers.location, url).href;
          return probeUrl(nextUrl).then(resolve);
        } else {
          resolve({ ok: false, status: res.statusCode });
        }
      });
      req.on('error', () => resolve({ ok: false }));
      req.on('timeout', () => { req.destroy(); resolve({ ok: false }); });
      req.end();
    } catch {
      resolve({ ok: false });
    }
  });
}

async function checkSite(site) {
  const cleanDomain = site.domain.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').trim();
  const origin = 'https://' + cleanDomain;
  console.log(`\n=== [${site.name}] (${cleanDomain}) ===`);
  const htmlRes = await fetchHtml(site.url || origin);
  const candidates = [];

  if (htmlRes.data) {
    // 1. link rel="icon" / "apple-touch-icon"
    const linkRegex = /<link[^>]+(?:href)=["']([^"']+)["'][^>]*>/gi;
    let match;
    while ((match = linkRegex.exec(htmlRes.data)) !== null) {
      const tag = match[0];
      const href = match[1];
      if (/rel=["'](?:shortcut )?(?:icon|apple-touch-icon)/i.test(tag)) {
        candidates.push(href);
      }
    }

    // 2. meta og:image
    const ogRegex = /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi;
    while ((match = ogRegex.exec(htmlRes.data)) !== null) {
      candidates.push(match[1]);
    }

    // 3. img src containing logo/brand
    const imgRegex = /<img[^>]+src=["']([^"']*(?:logo|brand|icon)[^"']*)["']/gi;
    while ((match = imgRegex.exec(htmlRes.data)) !== null) {
      candidates.push(match[1]);
    }
  }

  // Standard paths
  candidates.push(
    '/logo.png',
    '/logo.svg',
    '/logo.webp',
    '/assets/logo.png',
    '/assets/img/logo.png',
    '/assets/images/logo.png',
    '/static/logo.png',
    '/apple-touch-icon.png',
    '/apple-touch-icon-precomposed.png',
    '/favicon.ico',
    '/favicon.png',
    '/favicon-32x32.png',
    '/favicon-192x192.png',
    '/android-chrome-192x192.png',
    '/android-chrome-512x512.png'
  );

  const seen = new Set();
  const valid = [];

  for (const c of candidates) {
    try {
      const target = new URL(c, htmlRes.finalUrl || origin).href;
      if (!target.startsWith('http')) continue;
      if (seen.has(target)) continue;
      seen.add(target);

      const r = await probeUrl(target);
      if (r.ok) {
        valid.push(r);
        console.log(`  ✓ FOUND: ${target} (${r.ct}, ${r.cl} bytes)`);
      }
    } catch {}
  }

  if (valid.length === 0) {
    console.log(`  ❌ No direct image found. Will test wsrv fallback for ${cleanDomain}`);
  }
  return { site, cleanDomain, valid };
}

async function main() {
  const results = [];
  for (const s of animeSites) {
    const res = await checkSite(s);
    results.push(res);
  }

  fs.writeFileSync('scripts/anime-logos-found.json', JSON.stringify(results, null, 2));
  console.log('\nFinished probing all anime logos! Saved to scripts/anime-logos-found.json');
}

main().catch(console.error);
