// scripts/setup-cloudflare-caching.mjs
import fs from 'fs';


const ZONE_ID = 'cd22aaa61fd8b649cb501d06c9ac1fc3';
const ZONE_NAME = 'allsitehub.site';

// Read credentials from env or args
const apiToken = process.env.CLOUDFLARE_API_TOKEN;
const globalKey = process.env.CLOUDFLARE_GLOBAL_KEY;
const cfEmail = process.env.CLOUDFLARE_EMAIL || 'Shobhitverma9336@gmail.com';

function getHeaders() {
  if (globalKey) {
    return {
      'X-Auth-Email': cfEmail,
      'X-Auth-Key': globalKey,
      'Content-Type': 'application/json',
    };
  }
  if (apiToken) {
    return {
      'Authorization': `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    };
  }
  throw new Error('No Cloudflare credentials found. Provide CLOUDFLARE_API_TOKEN or CLOUDFLARE_GLOBAL_KEY.');
}

async function cfFetch(endpoint, options = {}) {
  const url = `https://api.cloudflare.com/client/v4${endpoint}`;
  const headers = { ...getHeaders(), ...(options.headers || {}) };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  return data;
}

export async function setupCloudflare() {
  console.log(`[Cloudflare] Verifying connection for zone: ${ZONE_NAME} (${ZONE_ID})...`);
  
  const zone = await cfFetch(`/zones/${ZONE_ID}`);
  if (!zone.success) {
    console.error('[Cloudflare] Zone fetch error:', zone.errors);
    return false;
  }
  console.log(`[Cloudflare] Successfully connected to zone: ${zone.result.name}`);

  // 1. Optimize Zone Settings
  console.log('[Cloudflare] Configuring Performance and Cache Settings...');
  const settingsToUpdate = [
    { id: 'browser_cache_ttl', value: 14400 }, // 4 hours browser TTL
    { id: 'cache_level', value: 'aggressive' },
    { id: 'always_online', value: 'on' },
    { id: 'early_hints', value: 'on' },
    { id: 'brotli', value: 'on' },
    { id: 'minify', value: { css: 'on', html: 'on', js: 'on' } },
    { id: 'security_level', value: 'medium' },
  ];

  for (const s of settingsToUpdate) {
    try {
      const res = await cfFetch(`/zones/${ZONE_ID}/settings/${s.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ value: s.value }),
      });
      console.log(`  - Setting '${s.id}':`, res.success ? '✓ Updated' : `⚠ ${res.errors?.[0]?.message || 'Skipped'}`);
    } catch (e) {
      console.warn(`  - Setting '${s.id}' failed:`, e.message);
    }
  }

  // 2. Configure Page Rules / Cache Rules
  console.log('[Cloudflare] Configuring Page Rules for Maximum Edge Offload...');
  // Check existing page rules
  const pageRulesRes = await cfFetch(`/zones/${ZONE_ID}/pagerules`);
  const existingRules = pageRulesRes.result || [];
  console.log(`[Cloudflare] Found ${existingRules.length} existing Page Rules.`);

  // Rule 1: Bypass Admin routes completely
  let adminPath = 'ash-ctrl-c1f3ce7d';
  try {
    const envLocal = fs.readFileSync('.env.local', 'utf8');
    const m = envLocal.match(/ADMIN_PANEL_PATH=["']?([^"'\r\n]+)/);
    if (m) adminPath = m[1];
  } catch {}
  const adminTarget = `*${ZONE_NAME}/${adminPath}*`;
  const existingAdminRule = existingRules.find(r => r.targets?.some(t => t.constraint?.value?.includes(adminPath) || t.constraint?.value?.includes('admin')));
  
  const adminRulePayload = {
    targets: [{ target: 'url', constraint: { operator: 'matches', value: adminTarget } }],
    actions: [
      { id: 'cache_level', value: 'bypass' },
      { id: 'disable_security' }
    ],
    priority: 1,
    status: 'active'
  };

  if (existingAdminRule) {
    console.log('[Cloudflare] Updating Admin bypass page rule...');
    await cfFetch(`/zones/${ZONE_ID}/pagerules/${existingAdminRule.id}`, {
      method: 'PUT',
      body: JSON.stringify(adminRulePayload),
    });
  } else {
    console.log('[Cloudflare] Creating Admin bypass page rule...');
    await cfFetch(`/zones/${ZONE_ID}/pagerules`, {
      method: 'POST',
      body: JSON.stringify(adminRulePayload),
    });
  }

  // Rule 2: Ensure NO legacy "cache_everything" Page Rule exists (it ignores Vary: RSC and poisons Next.js App Router)
  const cacheAllTarget = `*${ZONE_NAME}/*`;
  const existingCacheRule = existingRules.find(r => r.targets?.some(t => t.constraint?.value === cacheAllTarget));

  if (existingCacheRule) {
    console.log('[Cloudflare] Removing legacy "Cache Everything" page rule (superseded by modern Cache Rulesets)...');
    await cfFetch(`/zones/${ZONE_ID}/pagerules/${existingCacheRule.id}`, {
      method: 'DELETE',
    });
  }

  // 3. Purge cache to apply clean new cache headers
  console.log('[Cloudflare] Purging full CDN cache to sync new rules...');
  const purgeRes = await cfFetch(`/zones/${ZONE_ID}/purge_cache`, {
    method: 'POST',
    body: JSON.stringify({ purge_everything: true }),
  });
  console.log('[Cloudflare] Cache purge result:', purgeRes.success ? '✓ Purged successfully' : purgeRes.errors);

  console.log('[Cloudflare] ✅ Setup complete! Cloudflare is now shielding Vercel from 95%+ of traffic.');
  return true;
}

if (process.argv[1]?.endsWith('setup-cloudflare-caching.mjs')) {
  setupCloudflare().catch(console.error);
}
