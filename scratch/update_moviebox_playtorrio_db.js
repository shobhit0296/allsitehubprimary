const fs = require('fs');

const dbFiles = ['data/db.json', 'tbcpl/data/db.json'];

dbFiles.forEach(f => {
  if (!fs.existsSync(f)) return;
  const db = JSON.parse(fs.readFileSync(f, 'utf8'));
  let updated = 0;
  db.sites.forEach(site => {
    if (site.id === 'ms3bftq5u05bp' || site.domain === 'moviesbox.com.co') {
      site.name = 'MovieBox';
      site.faviconUrl = '/logos/moviesbox_com_co.png?v=mb_v2';
      site.customLogo = true;
      updated++;
    } else if (site.id === 'ms3bhjd2e2rhk' || site.domain === 'playtorrio.pages.dev') {
      site.name = 'PlayTorrio';
      site.faviconUrl = '/logos/playtorrio_pages_dev.png?v=pt_v2';
      site.customLogo = true;
      updated++;
    }
  });
  fs.writeFileSync(f, JSON.stringify(db, null, 2), 'utf8');
  console.log(`Updated ${updated} sites in ${f}`);
});
