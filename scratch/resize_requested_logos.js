const sharp = require('sharp');
const fs = require('fs');

async function resizeLogos() {
  // ─── 1. COMICK ─────────────────────────────────────────────────────────────
  console.log('Optimizing ComicK...');
  const unicornBase64 = fs.readFileSync('scratch/unicorn_transparent.png').toString('base64');
  const unicornDataUri = `data:image/png;base64,${unicornBase64}`;

  // Slightly wider viewBox with larger typography and tighter mascot
  const comickSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 56" width="440" height="112">
    <!-- Flying Unicorn Mascot -->
    <image href="${unicornDataUri}" x="2" y="1" width="48" height="54" preserveAspectRatio="xMidYMid meet" />

    <!-- Typography: ComicK + The Tracker -->
    <text x="54" y="32" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Quicksand', 'Comfortaa', 'Inter', sans-serif" font-size="31" font-weight="900" fill="#FFFFFF" letter-spacing="-0.3">
      ComicK
    </text>
    <text x="55" y="48" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', sans-serif" font-size="13.5" font-weight="600" fill="#8FA0B8" letter-spacing="0.2">
      The Tracker
    </text>
  </svg>
  `;

  fs.writeFileSync('public/logos/comick_dev.svg', comickSvg.trim());

  await sharp(Buffer.from(comickSvg))
    .png({ compressionLevel: 9 })
    .toFile('public/logos/comick_dev.png');

  await sharp(Buffer.from(comickSvg))
    .webp({ quality: 95 })
    .toFile('public/logos/comick_dev.webp');

  console.log('ComicK resized successfully.');

  // ─── 2. MANGABALL ──────────────────────────────────────────────────────────
  console.log('Optimizing MangaBall...');
  const trimmedMangaBall = await sharp('public/logos/mangaball_net.png')
    .trim({ threshold: 5 })
    .toBuffer();

  await sharp(trimmedMangaBall)
    .resize({ width: 400, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/mangaball_net.png');

  await sharp(trimmedMangaBall)
    .resize({ width: 400, withoutEnlargement: true })
    .webp({ quality: 95 })
    .toFile('public/logos/mangaball_net.webp');

  console.log('MangaBall trimmed and re-saved.');

  // ─── 3. KAA (KICKASSANIME) ─────────────────────────────────────────────────
  console.log('Optimizing KAA...');
  // Tight bounding box: width ~330, height ~96 (content starts at translate(6, 6))
  const kaaSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 96" width="660" height="192">
    <defs>
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff59d"/>
        <stop offset="45%" stop-color="#fdd835"/>
        <stop offset="100%" stop-color="#f57f17"/>
      </linearGradient>
      <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="#fdd835" flood-opacity="0.45"/>
      </filter>
    </defs>

    <!-- Centered / Tight Content Group -->
    <g transform="translate(6, 0)">
      <!-- Golden Shield Crest Emblem -->
      <g transform="translate(0, 0)">
        <circle cx="48" cy="48" r="44" fill="url(#goldGrad)" filter="url(#goldGlow)"/>
        <circle cx="48" cy="48" r="38" fill="#0f1118"/>
        <circle cx="48" cy="48" r="33" fill="url(#goldGrad)"/>

        <!-- Dark Visor / Mask shape -->
        <path d="M 27 34 C 27 28, 69 28, 69 34 C 69 48, 60 62, 48 66 C 36 62, 27 48, 27 34 Z" fill="#0f1118"/>
        <!-- Angled golden eye slits -->
        <polygon points="33,38 44,43 43,47 32,42" fill="url(#goldGrad)"/>
        <polygon points="63,38 52,43 53,47 64,42" fill="url(#goldGrad)"/>
        <!-- Ventilator line -->
        <line x1="42" y1="56" x2="54" y2="56" stroke="url(#goldGrad)" stroke-width="3" stroke-linecap="round"/>
      </g>

      <!-- Typography: KAA + KICKASSANIME -->
      <text x="110" y="60" font-family="system-ui, -apple-system, 'Sora', sans-serif" font-size="64" font-weight="900" fill="url(#goldGrad)" letter-spacing="0.03em" filter="url(#goldGlow)">KAA</text>
      
      <!-- Subtitle: KICKASSANIME -->
      <g transform="translate(112, 70)">
        <rect x="0" y="0" width="180" height="18" rx="5" fill="rgba(253, 216, 53, 0.12)" stroke="rgba(253, 216, 53, 0.28)" stroke-width="1"/>
        <text x="90" y="13" font-family="system-ui, sans-serif" font-size="10.5" font-weight="900" fill="#fdd835" letter-spacing="0.18em" text-anchor="middle">KICKASSANIME</text>
      </g>
    </g>
  </svg>
  `;

  fs.writeFileSync('public/logos/kaa_lt.svg', kaaSvg.trim());

  await sharp(Buffer.from(kaaSvg))
    .png({ compressionLevel: 9 })
    .toFile('public/logos/kaa_lt.png');

  await sharp(Buffer.from(kaaSvg))
    .webp({ quality: 95 })
    .toFile('public/logos/kaa_lt.webp');

  console.log('KAA tight SVG and PNG re-saved.');

  // ─── 4. TEST DARK PREVIEWS ─────────────────────────────────────────────────
  const bg = {
    create: {
      width: 400,
      height: 120,
      channels: 4,
      background: { r: 21, g: 21, b: 30, alpha: 1 },
    }
  };

  const logos = [
    { name: 'comick_dev', height: 56 },
    { name: 'mangaball_net', height: 58 },
    { name: 'kaa_lt', height: 54 },
  ];

  for (const item of logos) {
    const buf = await sharp(`public/logos/${item.name}.png`)
      .resize({ height: item.height, fit: 'contain' })
      .toBuffer();

    await sharp(bg)
      .composite([{ input: buf, gravity: 'center' }])
      .png()
      .toFile(`scratch/dark_preview_large_${item.name}.png`);

    console.log(`Saved scratch/dark_preview_large_${item.name}.png`);
  }
}

resizeLogos().catch(console.error);
