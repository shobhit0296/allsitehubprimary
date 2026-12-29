import fs from 'fs';

let globalKey = process.env.CLOUDFLARE_GLOBAL_KEY;
let email = process.env.CLOUDFLARE_EMAIL || 'Shobhitverma9336@gmail.com';
let token = process.env.CLOUDFLARE_PURGE_TOKEN || process.env.CLOUDFLARE_API_TOKEN;
try {
  const env = fs.readFileSync('.env.local', 'utf8');
  const mKey = env.match(/CLOUDFLARE_GLOBAL_KEY=["']?([^"'\r\n]+)/);
  if (mKey) globalKey = mKey[1];
  const mEmail = env.match(/CLOUDFLARE_EMAIL=["']?([^"'\r\n]+)/);
  if (mEmail) email = mEmail[1];
  const mToken = env.match(/CLOUDFLARE_API_TOKEN=["']?([^"'\r\n]+)/);
  if (mToken) token = mToken[1];
} catch {}
const zoneId = process.env.CLOUDFLARE_ZONE_ID || 'cd22aaa61fd8b649cb501d06c9ac1fc3';

const headers = globalKey ? {
  'X-Auth-Email': email,
  'X-Auth-Key': globalKey,
  'Content-Type': 'application/json'
} : {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
};

const purgeAll = process.argv.includes('--all');

const targetFiles = [
  'https://allsitehub.site/',
  'https://www.allsitehub.site/',
  'https://allsitehub.site/support',
  'https://www.allsitehub.site/support',
  'https://allsitehub.site/donate',
  'https://www.allsitehub.site/donate',
  'https://allsitehub.site/recent',
  'https://www.allsitehub.site/recent',
  'https://allsitehub.site/collections',
  'https://www.allsitehub.site/collections',
  'https://allsitehub.site/about',
  'https://www.allsitehub.site/about',
  'https://allsitehub.site/benefits',
  'https://www.allsitehub.site/benefits',
  'https://allsitehub.site/api/sites',
  'https://www.allsitehub.site/api/sites',
  'https://allsitehub.site/api/social',
  'https://www.allsitehub.site/api/social',
  'https://allsitehub.site/api/donations',
  'https://www.allsitehub.site/api/donations',
  'https://allsitehub.site/api/settings',
  'https://www.allsitehub.site/api/settings',
  'https://allsitehub.site/icon.svg?v=20261020',
  'https://www.allsitehub.site/icon.svg?v=20261020',
  'https://allsitehub.site/icon.png?v=20261020',
  'https://www.allsitehub.site/icon.png?v=20261020',
  'https://allsitehub.site/apple-touch-icon.png?v=20261020',
  'https://www.allsitehub.site/apple-touch-icon.png?v=20261020',
  'https://allsitehub.site/manifest.webmanifest?v=20261020',
  'https://www.allsitehub.site/manifest.webmanifest?v=20261020',
  'https://allsitehub.site/sitemap.xml',
  'https://www.allsitehub.site/sitemap.xml',
];

if (process.argv.includes('--pages')) {
  const origin = 'https://www.allsitehub.site';
  const pages = new Set(targetFiles.filter(url => url.startsWith(origin + '/') &&
    !url.includes('/api/') && !url.slice(origin.length).includes('.')));
  const response = await fetch(origin + '/sitemap.xml', { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Sitemap unavailable: ${response.status}`);
  for (const [, loc] of (await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(loc);
    if (['allsitehub.site', 'www.allsitehub.site'].includes(url.hostname) &&
        !url.pathname.startsWith('/api/') && !url.pathname.includes('.')) {
      pages.add(origin + url.pathname);
    }
  }
  targetFiles.splice(0, targetFiles.length, ...pages, origin + '/sitemap.xml');
  console.log('Refreshing public pages:', pages.size);
}

async function runPurge() {
  if (purgeAll) {
    const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ purge_everything: true }),
    });
    return res.json();
  }

  let lastResult = null;
  for (let i = 0; i < targetFiles.length; i += 30) {
    const batch = targetFiles.slice(i, i + 30);
    const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ files: batch }),
    });
    lastResult = await res.json();
    if (!lastResult?.success) return lastResult;
  }
  return lastResult;
}

const data = await runPurge();
console.log('Cloudflare purge result:', data.success ? (purgeAll ? 'SUCCESS (Everything Purged Globally)' : 'SUCCESS (Targeted)') : data);

if (data.success) {
  console.log('⚡ Pre-warming Cloudflare Edge cache to shield Vercel origin...');
  try {
    await Promise.all([
      fetch('https://www.allsitehub.site/').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/support').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/donate').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/recent').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/collections').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/about').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/api/sites').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/api/social').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/api/settings').then(r => r.text()).catch(() => {}),
      fetch('https://www.allsitehub.site/sitemap.xml').then(r => r.text()).catch(() => {}),
    ]);
    console.log('Cloudflare cache warm-up requests completed.');
  } catch {}
}
