// Run after next build. Only the dynamic homepage needs a running local server.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const origin = 'https://www.allsitehub.site';
const app = '.next/server/app';
const sitemap = readFileSync(app + '/sitemap.xml.body', 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).href);
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URL');
assert(urls.includes(origin + '/') && urls.includes(origin + '/about'));
const titles = new Set();
for (const url of urls) {
  const { pathname, origin: host } = new URL(url);
  assert.equal(host, origin);
  const html = pathname === '/'
    ? await fetch('http://127.0.0.1:' + (process.env.PORT || '3000') + '/', { redirect: 'error' })
        .then(response => { assert.equal(response.status, 200); return response.text(); })
    : readFileSync(app + pathname + '.html', 'utf8');
  const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonical.length, 1, pathname);
  assert.equal(new URL(canonical[0][1]).href, url, pathname);
  assert.equal(new URL(html.match(/<meta property="og:url" content="([^"]+)"/)?.[1]).href, url, pathname);
  assert.doesNotMatch(html, /<meta name="(?:robots|googlebot)" content="[^"]*noindex/i, pathname);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert(title && !titles.has(title), 'Missing or repeated title: ' + pathname);
  titles.add(title);
  assert.match(html, /<meta name="description" content="[^"]+"/, pathname);
  const entities = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .flatMap(match => { const data = JSON.parse(match[1]); return data['@graph'] || data; });
  assert(entities.length, 'Missing structured data: ' + pathname);
  if (pathname === '/') {
    const websites = entities.filter(item => item['@type'] === 'WebSite');
    const publisher = entities.find(item => item['@type'] === 'Organization');
    assert.equal(websites.length, 1);
    assert.equal(websites[0].name, 'AllSiteHub');
    assert.equal(websites[0].url, origin);
    assert.equal(publisher.url, origin);
    assert.equal(websites[0].publisher['@id'], publisher['@id']);
    assert.equal(new URL(publisher.logo.url).origin, origin);
    console.log(title);
  }
}
console.log('Verified search identity and metadata for', urls.length, 'sitemap URLs');
