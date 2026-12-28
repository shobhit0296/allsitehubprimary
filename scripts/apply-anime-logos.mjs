import fs from 'fs';

const animeLogos = {
  // 1. ENMA (enma.lol)
  'ms2tg2e2jw8vg': 'https://www.enma.lol/favicon.ico',

  // 2. YENIME (yenime.net)
  'ms2twlltw6obx': 'https://yenime.net/yenime-logo.png',

  // 3. FLIXANI (flixani.studio)
  'mubgaml3k7frc': 'https://flixani.studio/assets/flixani-logo.webp',

  // 4. ANY SHOWS (anishows.org)
  'ms2uego1lxbmv': 'https://anishows.org/logo.png',

  // 5. ANIME TV (animetvplus.xyz)
  'ms2v1qsbnjn4f': 'https://animetvplus.xyz/icon-512.png',

  // 6. KAA (kaa.lt)
  'ms2v4fhvkrqz1': 'https://wsrv.nl/?url=https%3A%2F%2Fkaa.lt%2Ffavicon.ico',

  // 7. JUST ANIME (justanime.to)
  'ms2v4s9su1jh2': 'https://wsrv.nl/?url=https%3A%2F%2Fjustanime.to%2Flogo.png',

  // 8. ANIME SALT (animesalt.link)
  'ms2v5hpg7we7t': 'https://wsrv.nl/?url=https%3A%2F%2Fanimesalt.cx%2Fwp-content%2Fuploads%2Fcropped-AnimeSalticon-180x180.png',

  // 9. SENPAI FLIX (senpaiflix.fun)
  'mse7lfl71u1ak': 'https://i.ibb.co/21DT2NmB/Screenshot-2026-05-15-135549.png',

  // 10. ANIMEXTRONS (animextrons.co.in)
  'msfsfrhgp11w7': 'https://i.ibb.co/sp1BRmf2/c6c7dd3f-76af-4f9f-b097-edc8906fd8c0.png',

  // 11. ANIKOTO TV (anikototv.to)
  'msia0q2cjtntr': 'https://wsrv.nl/?url=https%3A%2F%2Fanikototv.to%2FAnikotoTheme%2Fassets%2Fimages%2Flogo.png',

  // 12. WATCH ANIMEx (watchanimez.me)
  'mslv1yszv725f': 'https://watchanimez.me/apple-touch-icon.png',

  // 13. Ani waves (aniwaves.ru)
  'mt1lfg9hm25kc': 'https://wsrv.nl/?url=https%3A%2F%2Faniwaves.ru%2Fassets%2Fimages%2Ffavicons%2Fapple-touch-icon.png',

  // 14. animerulz (animerulz.co.in)
  'mtbo1c3t14d8c': 'https://animerulz.co.in/animerulz-logo.webp',

  // 15. Anime Play (dub.animeplay.icu)
  'mtbo4ywp7dhp1': 'https://dub.animeplay.icu/assets/images/logo.png',

  // 16. OTANOX (otanox.online)
  'mu25o20qf2l9d': 'https://icons.duckduckgo.com/ip3/otanox.online.ico',

  // 17. HiAnime (hianime.at)
  'mu25rlfec9p45': 'https://wsrv.nl/?url=https%3A%2F%2Fhianime.at%2Ftheme%2Fimages%2Flogo.png',

  // 18. Animetsu (animetsu.site)
  'mubg753c8ybm0': 'https://animetsu.site/android-chrome-512x512.png',
};

const dbPath = './data/db.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

let updatedCount = 0;
for (const site of db.sites) {
  // Clean watchanimez domain
  if (site.id === 'mslv1yszv725f' && site.domain.startsWith('http')) {
    site.domain = 'watchanimez.me';
  }

  if (animeLogos[site.id]) {
    site.logo = animeLogos[site.id];
    updatedCount++;
    console.log(`Updated [${site.name}]: ${site.logo}`);
  }
}

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log(`\n✅ Successfully updated ${updatedCount} anime sites in data/db.json`);

// Also sync lib/data.ts
const libDataPath = './lib/data.ts';
if (fs.existsSync(libDataPath)) {

  // Check if lib/data.ts defines initialSites or imports
  const existingLib = fs.readFileSync(libDataPath, 'utf8');
  if (existingLib.includes('export const initialSites')) {
    fs.writeFileSync(libDataPath, `export const initialCategories = ${JSON.stringify(db.categories, null, 2)};\n\nexport const initialSites = ${JSON.stringify(db.sites, null, 2)};\n`);
    console.log('✅ Synced lib/data.ts');
  }
}

// Also sync tbcpl/ if present
if (fs.existsSync('tbcpl/data/db.json')) {
  fs.writeFileSync('tbcpl/data/db.json', JSON.stringify(db, null, 2));
  console.log('✅ Synced tbcpl/data/db.json');
}
if (fs.existsSync('tbcpl/lib/data.ts')) {
  fs.writeFileSync('tbcpl/lib/data.ts', `export const initialCategories = ${JSON.stringify(db.categories, null, 2)};\n\nexport const initialSites = ${JSON.stringify(db.sites, null, 2)};\n`);
  console.log('✅ Synced tbcpl/lib/data.ts');
}
