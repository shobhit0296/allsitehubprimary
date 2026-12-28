const fs = require('fs');
const { Redis } = require('@upstash/redis');

async function updateDb() {
  const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));

  db.sites = db.sites.map(s => {
    if (s.domain === 'fitgirl-repacks.site') {
      s.faviconUrl = '/logos/fitgirl_repacks_site.png?v=2';
    } else if (s.domain === 'hdhub4u.bi') {
      s.faviconUrl = '/logos/hdhub4u_bi.png?v=2';
    } else if (s.domain === 'filecr.com') {
      s.faviconUrl = '/logos/filecr_com.png?v=2';
    } else if (s.domain === 'filmyfly.bingo') {
      s.faviconUrl = '/logos/filmyfly_bingo.png?v=2';
    }
    return s;
  });

  fs.writeFileSync('data/db.json', JSON.stringify(db, null, 2), 'utf8');
  console.log('Updated data/db.json with new download faviconUrls');

  // Also sync to tbcpl
  const tbcplPath = 'tbcpl/data/db.json';
  if (fs.existsSync(tbcplPath)) {
    const tbcplDb = JSON.parse(fs.readFileSync(tbcplPath, 'utf8'));
    tbcplDb.sites = tbcplDb.sites.map(s => {
      if (s.domain === 'fitgirl-repacks.site') {
        s.faviconUrl = '/logos/fitgirl_repacks_site.png?v=2';
      } else if (s.domain === 'hdhub4u.bi') {
        s.faviconUrl = '/logos/hdhub4u_bi.png?v=2';
      } else if (s.domain === 'filecr.com') {
        s.faviconUrl = '/logos/filecr_com.png?v=2';
      } else if (s.domain === 'filmyfly.bingo') {
        s.faviconUrl = '/logos/filmyfly_bingo.png?v=2';
      }
      return s;
    });
    fs.writeFileSync(tbcplPath, JSON.stringify(tbcplDb, null, 2), 'utf8');
  }

  // Sync to Upstash Redis
  const envContent = fs.readFileSync('.env.local', 'utf8');
  const urlMatch = envContent.match(/KV_REST_API_URL="([^"]+)"/);
  const tokenMatch = envContent.match(/KV_REST_API_TOKEN="([^"]+)"/);

  if (urlMatch && tokenMatch) {
    const redis = new Redis({
      url: urlMatch[1],
      token: tokenMatch[1],
    });
    await redis.set('allsitehub:db', db);
    try {
      await redis.set('tbcpl-app:db', db);
    } catch {}
    console.log('Successfully synced download site favicons to Upstash Redis under allsitehub:db!');
  }
}

updateDb().catch(console.error);
