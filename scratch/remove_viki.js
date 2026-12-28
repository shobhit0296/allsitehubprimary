const fs = require('fs');
const { Redis } = require('@upstash/redis');

async function removeViki() {
  const dbPath = 'data/db.json';
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  const countBefore = db.sites.length;
  db.sites = db.sites.filter(s => s.domain !== 'viki.com' && !s.name.toLowerCase().includes('viki'));
  const countAfter = db.sites.length;
  console.log(`Removed ${countBefore - countAfter} viki entry/entries from db.json. Remaining: ${countAfter}`);

  // Re-sequence orders if needed
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');

  // Also remove from tbcpl if exists
  const tbcplPath = 'tbcpl/data/db.json';
  if (fs.existsSync(tbcplPath)) {
    const tbcplDb = JSON.parse(fs.readFileSync(tbcplPath, 'utf8'));
    tbcplDb.sites = tbcplDb.sites.filter(s => s.domain !== 'viki.com' && !s.name.toLowerCase().includes('viki'));
    fs.writeFileSync(tbcplPath, JSON.stringify(tbcplDb, null, 2), 'utf8');
    console.log('Removed viki from tbcpl/data/db.json');
  }

  // Sync to Redis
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
    console.log('Synced removal to Upstash Redis!');
  }
}

removeViki().catch(console.error);
