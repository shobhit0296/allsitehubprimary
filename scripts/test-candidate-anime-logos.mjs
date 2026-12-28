import https from 'https';
import fs from 'fs';

const candidatesToTest = [
  // 1. ENMA
  { id: 'ms2tg2e2jw8vg', name: 'ENMA', urls: [
    'https://www.enma.lol/favicon.ico',
    'https://wsrv.nl/?url=https%3A%2F%2Fwww.enma.lol%2Ffavicon.ico',
    'https://www.enma.lol/logo.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fwww.enma.lol%2Fhomepage.webp'
  ]},
  // 2. YENIME
  { id: 'ms2twlltw6obx', name: 'YENIME', urls: [
    'https://yenime.net/yenime-logo.png',
    'https://yenime.net/logo.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fyenime.net%2Fyenime-logo.png'
  ]},
  // 3. FLIXANI
  { id: 'mubgaml3k7frc', name: 'FLIXANI', urls: [
    'https://flixani.studio/assets/flixani-logo.webp',
    'https://flixani.studio/apple-touch-icon.png',
    'https://flixani.studio/favicon-96x96.png'
  ]},
  // 4. ANY SHOWS
  { id: 'ms2uego1lxbmv', name: 'ANY SHOWS', urls: [
    'https://anishows.org/logo.png',
    'https://anishows.org/favicon.png'
  ]},
  // 5. ANIME TV
  { id: 'ms2v1qsbnjn4f', name: 'ANIME TV', urls: [
    'https://animetvplus.xyz/icon-512.png',
    'https://animetvplus.xyz/logo-full.webp',
    'https://animetvplus.xyz/logo.svg'
  ]},
  // 6. KAA
  { id: 'ms2v4fhvkrqz1', name: 'KAA', urls: [
    'https://kaa.lt/favicon.ico',
    'https://wsrv.nl/?url=https%3A%2F%2Fkaa.lt%2Ffavicon.ico',
    'https://wsrv.nl/?url=https%3A%2F%2Fkaa.lt%2Fassets%2Flogo.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fkaa.lt%2Fassets%2Ffavicon.png'
  ]},
  // 7. JUST ANIME
  { id: 'ms2v4s9su1jh2', name: 'JUST ANIME', urls: [
    'https://wsrv.nl/?url=https%3A%2F%2Fjustanime.to%2Flogo.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fjustanime.to%2Fapple-touch-icon.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fjustanime.to%2Ficon-192.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fjustanime.to%2Ffavicon.ico'
  ]},
  // 8. ANIME SALT
  { id: 'ms2v5hpg7we7t', name: 'ANIME SALT', urls: [
    'https://animesalt.cx/wp-content/uploads/cropped-AnimeSalticon.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fanimesalt.cx%2Fwp-content%2Fuploads%2Fcropped-AnimeSalticon-180x180.png',
    'https://animesalt.cx/wp-content/uploads/cropped-AnimeSalticon-32x32.png'
  ]},
  // 9. SENPAI FLIX
  { id: 'mse7lfl71u1ak', name: 'SENPAI FLIX', urls: [
    'https://i.ibb.co/21DT2NmB/Screenshot-2026-05-15-135549.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fsenpaiflix.fun%2Fassets%2Flogo.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fsenpaiflix.fun%2Ffavicon.ico'
  ]},
  // 10. ANIMEXTRONS
  { id: 'msfsfrhgp11w7', name: 'ANIMEXTRONS', urls: [
    'https://i.ibb.co/sp1BRmf2/c6c7dd3f-76af-4f9f-b097-edc8906fd8c0.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fanimextrons.co.in%2Fassets%2Flogo.png'
  ]},
  // 11. ANIKOTO TV
  { id: 'msia0q2cjtntr', name: 'ANIKOTO TV', urls: [
    'https://wsrv.nl/?url=https%3A%2F%2Fanikototv.to%2FAnikotoTheme%2Fassets%2Fimages%2Flogo.png',
    'https://anikototv.to/favicon.ico',
    'https://wsrv.nl/?url=https%3A%2F%2Fanikototv.to%2Ffavicon.ico'
  ]},
  // 12. WATCH ANIMEx
  { id: 'mslv1yszv725f', name: 'WATCH ANIMEx', urls: [
    'https://watchanimez.me/apple-touch-icon.png',
    'https://watchanimez.me/favicon.webp?v=2',
    'https://wsrv.nl/?url=https%3A%2F%2Fwatchanimez.me%2Fapple-touch-icon.png'
  ]},
  // 13. Ani waves
  { id: 'mt1lfg9hm25kc', name: 'Ani waves', urls: [
    'https://wsrv.nl/?url=https%3A%2F%2Faniwaves.ru%2Fassets%2Fimages%2Ffavicons%2Fapple-touch-icon.png',
    'https://wsrv.nl/?url=https%3A%2F%2Faniwaves.ru%2Fassets%2Fimages%2Ffavicons%2Ffavicon.svg',
    'https://aniwaves.ru/assets/images/favicons/favicon.ico',
    'https://wsrv.nl/?url=https%3A%2F%2Faniwaves.to%2Fassets%2Fimages%2Flogo.png'
  ]},
  // 14. animerulz
  { id: 'mtbo1c3t14d8c', name: 'animerulz', urls: [
    'https://animerulz.co.in/animerulz-logo.webp',
    'https://animerulz.co.in/favicon.webp',
    'https://wsrv.nl/?url=https%3A%2F%2Fanimerulz.co.in%2Fanimerulz-logo.webp'
  ]},
  // 15. Anime Play
  { id: 'mtbo4ywp7dhp1', name: 'Anime Play', urls: [
    'https://dub.animeplay.icu/assets/images/logo.png',
    'https://dub.animeplay.icu/assets/favicon-CVGr6ToF.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fdub.animeplay.icu%2Fassets%2Fimages%2Flogo.png'
  ]},
  // 16. OTANOX
  { id: 'mu25o20qf2l9d', name: 'OTANOX', urls: [
    'https://wsrv.nl/?url=https%3A%2F%2Fotanox.online%2Ffavicon.ico',
    'https://wsrv.nl/?url=https%3A%2F%2Fotanox.online%2Flogo.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fotanox.online%2Fassets%2Flogo.png'
  ]},
  // 17. HiAnime
  { id: 'mu25rlfec9p45', name: 'HiAnime', urls: [
    'https://wsrv.nl/?url=https%3A%2F%2Fhianime.to%2Fimages%2Flogo.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fhianime.at%2Ftheme%2Fimages%2Flogo.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fhianime.to%2Fimages%2Ffavicon.png'
  ]},
  // 18. Animetsu
  { id: 'mubg753c8ybm0', name: 'Animetsu', urls: [
    'https://animetsu.site/android-chrome-512x512.png',
    'https://animetsu.site/apple-touch-icon.png',
    'https://wsrv.nl/?url=https%3A%2F%2Fanimetsu.site%2Fandroid-chrome-512x512.png'
  ]}
];

function checkImage(url) {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 7000 }, res => {
      const ct = res.headers['content-type'] || '';
      const cl = parseInt(res.headers['content-length'] || '0', 10);
      if (res.statusCode === 200 && (ct.includes('image') || ct.includes('svg') || ct.includes('icon') || ct.includes('octet-stream'))) {
        resolve({ ok: true, statusCode: 200, ct, cl });
      } else {
        resolve({ ok: false, statusCode: res.statusCode, ct });
      }
    }).on('error', e => resolve({ ok: false, error: e.message }))
      .on('timeout', () => resolve({ ok: false, error: 'timeout' }));
  });
}

async function main() {
  console.log('Testing candidates for all 18 sites...\n');
  const chosen = {};

  for (const item of candidatesToTest) {
    console.log(`Checking ${item.name}...`);
    let found = null;
    for (const u of item.urls) {
      const res = await checkImage(u);
      if (res.ok && res.cl !== 0) {
        console.log(`  ✓ VALID: ${u} [${res.ct}, ${res.cl} bytes]`);
        if (!found) found = u;
      } else {
        console.log(`  ✗ ${res.statusCode || 'ERR'}: ${u}`);
      }
    }
    chosen[item.id] = { name: item.name, logo: found };
  }

  console.log('\nFinal Chosen Logos:');
  console.log(JSON.stringify(chosen, null, 2));
  fs.writeFileSync('scripts/anime-chosen-logos.json', JSON.stringify(chosen, null, 2));
}

main().catch(console.error);
