import fs from 'fs';

const env = fs.readFileSync('.env.local', 'utf8');
const key = env.match(/CLOUDFLARE_GLOBAL_KEY=["']?([^"'\r\n]+)/)[1];
const email = env.match(/CLOUDFLARE_EMAIL=["']?([^"'\r\n]+)/)[1];
const zoneId = env.match(/CLOUDFLARE_ZONE_ID=["']?([^"'\r\n]+)/)[1];

const headers = { 'X-Auth-Email': email, 'X-Auth-Key': key, 'Content-Type': 'application/json' };

async function fixCloudflare() {
  console.log('1. Deleting legacy Page Rule (cache_everything)...');
  const pageRuleId = '2eb990f79d43f8ce1fe4da3d011c687a';
  const delPageRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/pagerules/${pageRuleId}`, {
    method: 'DELETE',
    headers
  });
  console.log('Delete Page Rule result:', await delPageRes.json());

  console.log('\n2. Updating modern Cache Rule with strict RSC exclusion...');
  const rulesetId = 'e2c385090be24ccf9d7cf2b3f9204fbb';
  const ruleId = '1574bca7b4284792a0b3301343aacc60';

  // Strict expression: Cache public pages ONLY if NOT an admin route AND NOT an RSC / Next.js prefetch request!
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
        description: 'Cache Everything for AllSiteHub (7-Day Edge Cache + Exclude RSC & Admin)',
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

  const updateRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/rulesets/${rulesetId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body)
  });
  const updateData = await updateRes.json();
  console.log('Update Cache Rule result:', JSON.stringify(updateData, null, 2));

  console.log('\n3. Purging Cloudflare global cache completely to clear poisoned RSC cache...');
  const purgeRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ purge_everything: true })
  });
  console.log('Purge result:', await purgeRes.json());
}

fixCloudflare().catch(console.error);
