const fs = require('fs');

const dbFiles = ['data/db.json', 'tbcpl/data/db.json'];

dbFiles.forEach(f => {
  if (!fs.existsSync(f)) return;
  const db = JSON.parse(fs.readFileSync(f, 'utf8'));
  let updated = 0;
  db.sites.forEach(site => {
    if (site.id === 'game-crazygames' || site.domain === 'crazygames.com') {
      site.faviconUrl = '/logos/crazygames_com.png?v=4';
      site.customLogo = true;
      updated++;
    } else if (site.id === 'mu27sdpt6xev3' || site.domain === 'ankergames.net') {
      site.faviconUrl = '/logos/ankergames_net.png?v=4';
      site.customLogo = true;
      updated++;
    }
  });
  fs.writeFileSync(f, JSON.stringify(db, null, 2), 'utf8');
  console.log(`Updated ${updated} game sites in ${f}`);
});
