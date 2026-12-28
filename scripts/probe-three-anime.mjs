import https from 'https';
import fs from 'fs';
import sharp from 'sharp';

async function download(url, dest) {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 8000 }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(res.headers.location, dest).then(resolve);
      }
      if (res.statusCode !== 200) return resolve(null);
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(dest); });
    }).on('error', () => resolve(null));
  });
}

async function main() {
  console.log('Downloading assets...');

  // 1. ANISHOWS
  await download('https://anishows.org/logo.png', 'scripts/anishows-logo.png');
  await download('https://anishows.org/favicon.png', 'scripts/anishows-favicon.png');

  // 2. ANIMETVPLUS
  await download('https://animetvplus.xyz/logo-full.webp', 'scripts/animetv-logo-full.webp');
  await download('https://animetvplus.xyz/logo.svg', 'scripts/animetv-logo.svg');
  await download('https://animetvplus.xyz/icon-512.png', 'scripts/animetv-icon.png');

  // 3. Inspect kaa.lt HTML for real logo
  https.get('https://kaa.lt/', { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
      console.log('KAA status:', res.statusCode);
      const svgs = [...d.matchAll(/<svg[^>]*>([\s\S]*?)<\/svg>/gi)];
      console.log('KAA SVGs count:', svgs.length);
      if (svgs.length > 0) {
        fs.writeFileSync('scripts/kaa-first.svg', svgs[0][0]);
      }
      const imgs = [...d.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)];
      console.log('KAA Imgs:', imgs.map(m => m[1]));
    });
  });

  // Check downloaded metadata
  for (const f of ['scripts/anishows-logo.png', 'scripts/anishows-favicon.png', 'scripts/animetv-logo-full.webp', 'scripts/animetv-icon.png']) {
    if (fs.existsSync(f)) {
      const m = await sharp(f).metadata();
      const trimmed = await sharp(f).trim().toBuffer({ resolveWithObject: true });
      console.log(f, 'Orig:', m.width, m.height, 'Trimmed:', trimmed.info.width, trimmed.info.height);
    }
  }
}

main().catch(console.error);
