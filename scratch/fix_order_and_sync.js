const fs = require('fs');
const { Redis } = require('@upstash/redis');

async function syncAll() {
  const dbPaths = ['data/db.json', 'tbcpl/data/db.json'];

  for (const p of dbPaths) {
    if (!fs.existsSync(p)) continue;
    const db = JSON.parse(fs.readFileSync(p, 'utf8'));

    // Separate download sites and other sites
    const nonDownloads = [];
    let hdhub = null;
    let filecr = null;
    let filmyfly = null;
    let fitgirl = null;

    for (const site of db.sites) {
      if (site.id === 'mu27eluoage5p' || site.domain === 'hdhub4u.bi') {
        hdhub = { ...site, faviconUrl: '/logos/hdhub4u_bi.png?v=4' };
      } else if (site.id === 'mu27tdq0zmrln' || site.domain === 'filecr.com') {
        filecr = { ...site, faviconUrl: '/logos/filecr_com.png?v=4' };
      } else if (site.id === 'mu27u3ffmd0yz' || site.domain === 'filmyfly.bingo') {
        filmyfly = { ...site, faviconUrl: '/logos/filmyfly_bingo.png?v=4' };
      } else if (site.id === 'dl-fitgirl' || site.domain === 'fitgirl-repacks.site') {
        fitgirl = { ...site, faviconUrl: '/logos/fitgirl_repacks_site.png?v=4' };
      } else {
        nonDownloads.push(site);
      }
    }

    // Exact order requested: 1: HDHub4U, 2: FILE CR, 3: FILMYFLY, 4: FITGIRL REPACKS (4th place)
    const orderedDownloads = [hdhub, filecr, filmyfly, fitgirl].filter(Boolean);

    db.sites = [...orderedDownloads, ...nonDownloads];
    fs.writeFileSync(p, JSON.stringify(db, null, 2), 'utf8');
    console.log(`Updated ${p} with Downloads in order:`, orderedDownloads.map(s => s.name));
  }

  // Update lib/data.ts and tbcpl/lib/data.ts
  const dbPrimary = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
  const tsContent = `// Auto-generated from data/db.json
import { Category, Site } from './types';

export const initialCategories: Category[] = ${JSON.stringify(dbPrimary.categories, null, 2)};

export const initialSites: Site[] = ${JSON.stringify(dbPrimary.sites, null, 2)};
`;

  fs.writeFileSync('lib/data.ts', tsContent, 'utf8');
  fs.writeFileSync('tbcpl/lib/data.ts', tsContent, 'utf8');
  console.log('Updated lib/data.ts and tbcpl/lib/data.ts');

  // Sync to Upstash Redis if available
  const envContent = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : '';
  const urlMatch = envContent.match(/UPSTASH_REDIS_REST_URL=["']?([^"'\r\n]+)["']?/);
  const tokenMatch = envContent.match(/UPSTASH_REDIS_REST_TOKEN=["']?([^"'\r\n]+)["']?/);

  if (urlMatch && tokenMatch) {
    try {
      const redis = new Redis({ url: urlMatch[1], token: tokenMatch[1] });
      await redis.set('allsitehub:db', dbPrimary);
      await redis.set('tbcpl-app:db', dbPrimary);
      console.log('Successfully pushed ordered db to Upstash Redis (allsitehub:db & tbcpl-app:db)');
    } catch (err) {
      console.error('Redis error:', err.message);
    }
  }
}

syncAll();
