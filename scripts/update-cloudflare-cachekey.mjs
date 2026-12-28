// scripts/update-cloudflare-cachekey.mjs
import fs from 'fs';
let key = process.env.CLOUDFLARE_GLOBAL_KEY;
let email = process.env.CLOUDFLARE_EMAIL || 'Shobhitverma9336@gmail.com';
let zoneId = process.env.CLOUDFLARE_ZONE_ID || 'cd22aaa61fd8b649cb501d06c9ac1fc3';
try {
  const env = fs.readFileSync('.env.local', 'utf8');
  const mKey = env.match(/CLOUDFLARE_GLOBAL_KEY=["']?([^"'\r\n]+)/);
  if (mKey) key = mKey[1];
  const mEmail = env.match(/CLOUDFLARE_EMAIL=["']?([^"'\r\n]+)/);
  if (mEmail) email = mEmail[1];
  const mZone = env.match(/CLOUDFLARE_ZONE_ID=["']?([^"'\r\n]+)/);
  if (mZone) zoneId = mZone[1];
} catch {}
const headers = { 'X-Auth-Email': email, 'X-Auth-Key': key, 'Content-Type': 'application/json' };

async function updateCacheKey() {
  const rulesetId = 'e2c385090be24ccf9d7cf2b3f9204fbb';
  const ruleId = '1574bca7b4284792a0b3301343aacc60';

  const expression = [
    '(http.host eq "allsitehub.site" or http.host eq "www.allsitehub.site")',
    'not starts_with(http.request.uri.path, "/ash-ctrl-")',
    'not starts_with(http.request.uri.path, "/adminshobhit")',
    'not starts_with(http.request.uri.path, "/shobhitadmin")',
    'not starts_with(http.request.uri.path, "/api/ash-ctrl-")',
    'not starts_with(http.request.uri.path, "/api/adminshobhit")',
    'not starts_with(http.request.uri.path, "/api/shobhitadmin")',
    'not starts_with(http.request.uri.path, "/api/requests")',
    'not starts_with(http.request.uri.path, "/api/telegram")',
    'not (http.cookie contains "ash_admin")',
    'not (http.request.uri.query contains "_rsc=")',
    'not any(http.request.headers["rsc"][*] eq "1")',
    'not any(http.request.headers["next-router-prefetch"][*] eq "1")',
    'not any(http.request.headers["accept"][*] contains "text/x-component")'
  ].join(' and ');

  const body = {
    rules: [
      {
        id: ruleId,
        action: 'set_cache_settings',
        description: 'Cache Everything for AllSiteHub (7-Day Edge Cache + Ignore Query Strings)',
        expression: expression,
        action_parameters: {
          cache: true,
          browser_ttl: { mode: 'override_origin', default: 14400 },
          edge_ttl: {
            mode: 'override_origin',
            default: 604800,
            status_code_ttl: [
              { status_code: 200, value: 604800 },
              { status_code: 301, value: 604800 },
              { status_code: 308, value: 604800 }
            ]
          },
          serve_stale: { disable_stale_while_updating: false },
          cache_key: {
            custom_key: {
              query_string: {
                exclude: {
                  all: true
                }
              }
            }
          }
        },
        enabled: true
      }
    ]
  };

  const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/rulesets/${rulesetId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body)
  });
  const data = await res.json();
  console.log('Update result:', JSON.stringify(data, null, 2));

  // Purge cache
  const purge = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ purge_everything: true })
  });
  console.log('Purge result:', await purge.json());
}

updateCacheKey().catch(console.error);
