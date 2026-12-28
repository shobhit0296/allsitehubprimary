const fs = require('fs');
const sharp = require('sharp');
const { Redis } = require('@upstash/redis');

async function processFitGirlAndOrder() {
  console.log('1. Creating circular Amélie badge...');
  
  // Crop the 512x512 Amélie image to circular PNG with pink glowing border
  const circleMask = Buffer.from(
    '<svg><circle cx="256" cy="256" r="250" fill="#fff" /></svg>'
  );

  const amelieCircular = await sharp('scratch/fitgirl_original_icon.jpg')
    .resize(512, 512)
    .composite([{ input: circleMask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  // Create square 512x512 app icon
  const squareBadgeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <radialGradient id="fgBg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#4A0420" />
        <stop offset="60%" stop-color="#280211" />
        <stop offset="100%" stop-color="#0F0106" />
      </radialGradient>
      <linearGradient id="fgBorder" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F472B6" />
        <stop offset="50%" stop-color="#EC4899" />
        <stop offset="100%" stop-color="#BE185D" />
      </linearGradient>
      <filter id="fgGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="14" flood-color="#EC4899" flood-opacity="0.55" />
      </filter>
    </defs>
    <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#fgBg)" stroke="url(#fgBorder)" stroke-width="4.5" />
    <!-- Pink Circle Ring for Portrait -->
    <circle cx="256" cy="230" r="158" fill="none" stroke="url(#fgBorder)" stroke-width="6" filter="url(#fgGlow)" />
    <!-- Text Badge at bottom -->
    <text x="256" y="445" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="34" font-weight="900" letter-spacing="4" text-anchor="middle" fill="#FFFFFF">FITGIRL</text>
  </svg>`;

  const squareBase = await sharp(Buffer.from(squareBadgeSvg))
    .png()
    .toBuffer();

  const amelieSmallCircle = await sharp(amelieCircular)
    .resize(300, 300)
    .toBuffer();

  await sharp(squareBase)
    .composite([
      { input: amelieSmallCircle, left: 106, top: 80 }
    ])
    .png({ quality: 100 })
    .toFile('public/logos/fitgirl_repacks_site_icon.png');
  console.log('Saved public/logos/fitgirl_repacks_site_icon.png');

  // ─────────────────────────────────────────────────────────────
  // 2. Wide FitGirl Repacks Logo (440x110)
  // ─────────────────────────────────────────────────────────────
  console.log('2. Creating wide FitGirl logo...');
  
  // Resize Amélie circle to 84x84 for wide logo badge
  await sharp(amelieCircular)
    .resize(84, 84)
    .toBuffer();

  const baseWideSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 110" width="440" height="110">
    <defs>
      <linearGradient id="fgPinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F472B6" />
        <stop offset="50%" stop-color="#EC4899" />
        <stop offset="100%" stop-color="#E11D48" />
      </linearGradient>
      <linearGradient id="fgRing" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F472B6" />
        <stop offset="100%" stop-color="#BE185D" />
      </linearGradient>
      <filter id="fgWideGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="#EC4899" flood-opacity="0.5" />
      </filter>
      <filter id="fgShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.65" />
      </filter>
    </defs>
    <!-- Avatar Glowing Ring (cx=56, cy=55, r=44) -->
    <circle cx="56" cy="55" r="44" fill="#1C020B" stroke="url(#fgRing)" stroke-width="3.5" filter="url(#fgWideGlow)" />

    <!-- Typography -->
    <g transform="translate(116, 0)" filter="url(#fgShadow)">
      <!-- FitGirl -->
      <text x="0" y="58" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Montserrat, sans-serif" font-size="46" font-weight="900" letter-spacing="-0.5" fill="url(#fgPinkGrad)">
        FitGirl
      </text>
      <!-- REPACKS -->
      <text x="174" y="58" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Montserrat, sans-serif" font-size="33" font-weight="800" letter-spacing="1.5" fill="#FFFFFF">
        REPACKS
      </text>
      <!-- Official Badge -->
      <g transform="translate(0, 72)">
        <rect x="0" y="0" width="142" height="20" rx="10" fill="#4A0420" stroke="#F472B6" stroke-width="1.2" opacity="0.95" />
        <text x="71" y="14" font-family="system-ui, sans-serif" font-size="10.5" font-weight="800" letter-spacing="1.2" text-anchor="middle" fill="#FDF2F8">OFFICIAL REPACKS</text>
      </g>
    </g>
  </svg>`;

  fs.writeFileSync('public/logos/fitgirl_repacks_site.svg', baseWideSvg);

  // Render SVG base to 880x220 buffer
  const wideBasePng = await sharp(Buffer.from(baseWideSvg))
    .resize(880, 220)
    .png()
    .toBuffer();

  // Resize Amélie avatar to 168x168 (matches 84x84 at 2x)
  const amelieAvatar2x = await sharp(amelieCircular)
    .resize(168, 168)
    .toBuffer();

  // Composite avatar onto the 880x220 canvas: left = (56-42)*2 = 28, top = (55-42)*2 = 26
  await sharp(wideBasePng)
    .composite([
      { input: amelieAvatar2x, left: 28, top: 26 }
    ])
    .png({ quality: 100 })
    .toFile('public/logos/fitgirl_repacks_site.png');
  console.log('Saved public/logos/fitgirl_repacks_site.png');

  await sharp('public/logos/fitgirl_repacks_site.png')
    .webp({ quality: 95 })
    .toFile('public/logos/fitgirl_repacks_site.webp');
  console.log('Saved public/logos/fitgirl_repacks_site.webp');

  // ─────────────────────────────────────────────────────────────
  // 3. Update Ordering in data/db.json
  // FitGirl to 4th place:
  // 1: HDHub4U
  // 2: FILE CR
  // 3: FILMYFLY
  // 4: FITGIRL REPACKS
  // ─────────────────────────────────────────────────────────────
  console.log('3. Updating order in db.json...');
  const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));

  db.sites = db.sites.map(s => {
    if (s.domain === 'hdhub4u.bi') {
      s.order = 1;
    } else if (s.domain === 'filecr.com') {
      s.order = 2;
    } else if (s.domain === 'filmyfly.bingo') {
      s.order = 3;
    } else if (s.domain === 'fitgirl-repacks.site') {
      s.order = 4; // 4th place!
    }
    return s;
  });

  fs.writeFileSync('data/db.json', JSON.stringify(db, null, 2), 'utf8');

  // Also update tbcpl
  const tbcplPath = 'tbcpl/data/db.json';
  if (fs.existsSync(tbcplPath)) {
    const tbcplDb = JSON.parse(fs.readFileSync(tbcplPath, 'utf8'));
    tbcplDb.sites = tbcplDb.sites.map(s => {
      if (s.domain === 'hdhub4u.bi') {
        s.order = 1;
      } else if (s.domain === 'filecr.com') {
        s.order = 2;
      } else if (s.domain === 'filmyfly.bingo') {
        s.order = 3;
      } else if (s.domain === 'fitgirl-repacks.site') {
        s.order = 4;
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
    console.log('Synced order update to Upstash Redis!');
  }
}

processFitGirlAndOrder().catch(console.error);
