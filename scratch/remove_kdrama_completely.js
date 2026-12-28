const fs = require('fs');
const { Redis } = require('@upstash/redis');

async function removeKDrama() {
  const dbPath = 'data/db.json';
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  const initialSitesCount = db.sites.length;
  // Filter out sites with K Drama category or drama domains
  db.sites = db.sites.filter(s => {
    const isKDramaCat = (s.category || '').toLowerCase().includes('drama');
    const isDramaDomain = s.domain === 'dramaplanets.online' || s.domain === 'kshow123.tv';
    return !isKDramaCat && !isDramaDomain;
  });
  console.log(`Sites: ${initialSitesCount} -> ${db.sites.length} (removed ${initialSitesCount - db.sites.length})`);

  // Remove 'K Drama' from categories
  const initialCatCount = db.categories.length;
  db.categories = db.categories.filter(c => !c.toLowerCase().includes('drama'));
  console.log(`Categories: ${initialCatCount} -> ${db.categories.length} (removed ${initialCatCount - db.categories.length})`);
  console.log('Remaining categories:', db.categories);

  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');

  // Also update tbcpl/data/db.json
  const tbcplPath = 'tbcpl/data/db.json';
  if (fs.existsSync(tbcplPath)) {
    const tbcplDb = JSON.parse(fs.readFileSync(tbcplPath, 'utf8'));
    tbcplDb.sites = tbcplDb.sites.filter(s => {
      const isKDramaCat = (s.category || '').toLowerCase().includes('drama');
      const isDramaDomain = s.domain === 'dramaplanets.online' || s.domain === 'kshow123.tv';
      return !isKDramaCat && !isDramaDomain;
    });
    tbcplDb.categories = tbcplDb.categories.filter(c => !c.toLowerCase().includes('drama'));
    fs.writeFileSync(tbcplPath, JSON.stringify(tbcplDb, null, 2), 'utf8');
    console.log('Updated tbcpl/data/db.json');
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
    console.log('Successfully synced removal to Upstash Redis under allsitehub:db!');
  }
}

removeKDrama().catch(console.error);
