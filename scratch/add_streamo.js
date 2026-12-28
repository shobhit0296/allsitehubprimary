const fs = require('fs');
const path = require('path');
const { Redis } = require('@upstash/redis');

const streamoSite = {
  id: "mvfc61e4vxd1r",
  name: "Streamo",
  url: "https://streamo.st/",
  domain: "streamo.st",
  category: "Movies & Shows",
  regions: ["Global"],
  tags: ["new"],
  isTrusted: true,
  isNew: true,
  isFeatured: false,
  description: "Stream movies, TV shows, and anime online. Discover trending content, build your watchlist, and stream smoothly.",
  addedAt: 1792419292300,
  order: 5,
  faviconUrl: "/logos/streamo_st.webp?v=1",
  customLogo: true
};

const topFiveDomains = ['cinezo.net', '7movies.in', 'flixhub.studio', 'thugtv.online', '1tube.org'];

function updateDbObject(db) {
  // 1. Remove existing streamo if present
  let sites = db.sites.filter(s => s.domain !== 'streamo.st' && s.id !== 'mvfc61e4vxd1r');
  
  // 2. Separate Movies & Shows sites
  const msSites = sites.filter(s => s.category === 'Movies & Shows');
  const otherSites = sites.filter(s => s.category !== 'Movies & Shows');

  // Sort existing msSites according to their current order
  msSites.sort((a, b) => {
    const aTopIdx = topFiveDomains.indexOf(a.domain);
    const bTopIdx = topFiveDomains.indexOf(b.domain);
    if (aTopIdx !== -1 && bTopIdx !== -1) return aTopIdx - bTopIdx;
    if (aTopIdx !== -1) return -1;
    if (bTopIdx !== -1) return 1;
    return (a.order ?? 0) - (b.order ?? 0);
  });

  // Assign orders:
  // First 5 sites -> orders 0, 1, 2, 3, 4
  const first5 = msSites.slice(0, 5);
  first5.forEach((s, i) => { s.order = i; });

  // Streamo is 6th -> order 5
  streamoSite.order = 5;

  // Remaining sites -> orders 6, 7, 8...
  const rest = msSites.slice(5);
  rest.forEach((s, i) => { s.order = 6 + i; });

  const finalMsSites = [...first5, streamoSite, ...rest];
  console.log('Final Movies & Shows ordering:');
  finalMsSites.forEach((s, i) => console.log(`  ${i+1}. [order: ${s.order}] ${s.name} (${s.domain})`));

  db.sites = [...otherSites, ...finalMsSites];

  // Update requests: mark streamo as approved
  if (db.requests) {
    db.requests.forEach(r => {
      if (r.id === 'mvfc61e4vxd1r' || (r.siteUrl && r.siteUrl.includes('streamo.st'))) {
        r.status = 'approved';
      }
    });
  }

  return db;
}

async function main() {
  const dbPaths = [
    path.join(__dirname, '..', 'data', 'db.json'),
    path.join(__dirname, '..', 'tbcpl', 'data', 'db.json')
  ];

  for (const p of dbPaths) {
    if (fs.existsSync(p)) {
      const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
      const updated = updateDbObject(raw);
      fs.writeFileSync(p, JSON.stringify(updated, null, 2), 'utf8');
      console.log(`Updated ${p}`);
    }
  }

  // Update Upstash Redis
  const redis = new Redis({
    url: 'https://tight-katydid-177010.upstash.io',
    token: 'gQAAAAAAArNyAAIgcDI4NzA1NzRjMTUzMDI0MzRlYTgyZWJlMjhiNDk1NzAxNQ'
  });

  try {
    const redisDb = await redis.get('allsitehub:db');
    if (redisDb) {
      const updatedRedisDb = updateDbObject(redisDb);
      await redis.set('allsitehub:db', updatedRedisDb);
      await redis.set('tbcpl-app:db', updatedRedisDb);
      console.log('Successfully updated Upstash Redis (allsitehub:db and tbcpl-app:db)!');
    }
  } catch (err) {
    console.error('Error updating Redis:', err.message);
  }
}

main().catch(console.error);
