const fs = require('fs');
const sharp = require('sharp');

async function cleanAllDownloadLogos() {
  console.log('1. Cleaning FileCR (removing inner glow filter)...');
  const filecrCleanSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 242 66" width="484" height="132">
  <defs>
    <linearGradient id="fcrMint" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2DD4BF" />
      <stop offset="50%" stop-color="#14B8A6" />
      <stop offset="100%" stop-color="#0D9488" />
    </linearGradient>
  </defs>
  <!-- Slanted 3 bars F icon (clean vector, zero artificial glow) -->
  <g transform="translate(4, 6) scale(0.048)">
    <path d="M386.89 47.18h939.13l-82.81 274.95H300.76zM256.5 467.89h686.45l-82.81 274.95H170.37zm-130.39 420.7h382.98l-82.82 274.96H39.98z" fill="url(#fcrMint)" />
  </g>
  <!-- Text: FileCR -->
  <g transform="translate(74, 0)">
    <text x="0" y="49" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="44" font-weight="900" letter-spacing="-0.5" fill="#FFFFFF">
      File<tspan fill="#2DD4BF">CR</tspan>
    </text>
  </g>
</svg>`;

  fs.writeFileSync('public/logos/filecr_com.svg', filecrCleanSvg);
  const fcrBuf = Buffer.from(filecrCleanSvg);
  await sharp(fcrBuf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 600, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/filecr_com.png');
  await sharp(fcrBuf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 600, withoutEnlargement: true })
    .webp({ quality: 95 })
    .toFile('public/logos/filecr_com.webp');
  console.log('Cleaned FileCR');

  // ─────────────────────────────────────────────────────────────
  // 2. Clean FilmyFly
  // ─────────────────────────────────────────────────────────────
  console.log('2. Cleaning FilmyFly (removing inner neon glow filter)...');
  const filmyflyCleanSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 286 66" width="572" height="132">
  <defs>
    <linearGradient id="ffArrowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF2E7E" />
      <stop offset="50%" stop-color="#A855F7" />
      <stop offset="100%" stop-color="#00E5FF" />
    </linearGradient>
    <linearGradient id="ffCyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#00E5FF" />
    </linearGradient>
    <linearGradient id="ffBadgeBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#181324" />
      <stop offset="100%" stop-color="#0E121F" />
    </linearGradient>
  </defs>

  <!-- Left Icon Emblem: Crisp rounded squircle badge, zero artificial blur glow -->
  <g transform="translate(6, 6)">
    <rect x="0" y="0" width="54" height="54" rx="14" fill="url(#ffBadgeBg)" stroke="url(#ffArrowGrad)" stroke-width="2" />
    
    <!-- Film reel perforations on side -->
    <circle cx="9" cy="13" r="2" fill="rgba(255,255,255,0.3)" />
    <circle cx="9" cy="27" r="2" fill="rgba(255,255,255,0.3)" />
    <circle cx="9" cy="41" r="2" fill="rgba(255,255,255,0.3)" />

    <!-- Speed tracks behind arrow -->
    <line x1="16" y1="19" x2="22" y2="19" stroke="#FF539B" stroke-width="2.5" stroke-linecap="round" />
    <line x1="14" y1="26" x2="20" y2="26" stroke="#A855F7" stroke-width="2.5" stroke-linecap="round" />
    <line x1="16" y1="33" x2="21" y2="33" stroke="#00E5FF" stroke-width="2.5" stroke-linecap="round" />

    <!-- Bold Downward Download Arrow -->
    <path d="M 32 14 L 32 32 M 24 25 L 32 33 L 40 25" fill="none" stroke="url(#ffArrowGrad)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 23 39 L 41 39" fill="none" stroke="#00E5FF" stroke-width="2.6" stroke-linecap="round" />
  </g>

  <!-- Brand Typography: FilmyFly -->
  <g transform="translate(72, 0)">
    <text x="0" y="47" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="44" font-weight="900" letter-spacing="-0.5">
      <tspan fill="#FFFFFF">Filmy</tspan><tspan fill="url(#ffCyanGrad)">Fly</tspan>
    </text>
    <!-- Subtitle pill badge -->
    <rect x="135" y="10" width="70" height="15" rx="7.5" fill="#FF2E7E" />
    <text x="170" y="21" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="8.5" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="0.8">HD MOVIES</text>
  </g>
</svg>`;

  fs.writeFileSync('public/logos/filmyfly_bingo.svg', filmyflyCleanSvg);
  const ffBuf = Buffer.from(filmyflyCleanSvg);
  await sharp(ffBuf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 640, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/filmyfly_bingo.png');
  await sharp(ffBuf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 95 })
    .toFile('public/logos/filmyfly_bingo.webp');
  console.log('Cleaned FilmyFly');

  // ─────────────────────────────────────────────────────────────
  // 3. Clean FitGirl Repacks
  // ─────────────────────────────────────────────────────────────
  console.log('3. Cleaning FitGirl (removing inner dropShadow glow)...');
  const circleMask = Buffer.from('<svg><circle cx="100" cy="100" r="98" fill="#fff" /></svg>');
  const amelieCircular = await sharp('scratch/fitgirl_original_icon.jpg')
    .resize(200, 200)
    .composite([{ input: circleMask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const avatarSmall = await sharp(amelieCircular).resize(68, 68).toBuffer();
  const avatarBase64 = avatarSmall.toString('base64');

  const fitgirlCleanSvg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 356 78" width="712" height="156">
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
      <clipPath id="avatarClip">
        <circle cx="39" cy="39" r="33" />
      </clipPath>
    </defs>
    <!-- Avatar Ring - clean solid line, no artificial blurry glow halo -->
    <circle cx="39" cy="39" r="35" fill="#18040C" stroke="url(#fgRing)" stroke-width="2.5" />
    <image xlink:href="data:image/png;base64,${avatarBase64}" x="5" y="5" width="68" height="68" clip-path="url(#avatarClip)" />

    <!-- Typography -->
    <g transform="translate(84, 0)">
      <text x="0" y="44" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="44" font-weight="900" letter-spacing="-0.5" fill="url(#fgPinkGrad)">
        FitGirl
      </text>
      <text x="144" y="44" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="28" font-weight="900" letter-spacing="1" fill="#FFFFFF">
        REPACKS
      </text>
      <rect x="0" y="54" width="258" height="16" rx="5" fill="rgba(236, 72, 153, 0.15)" stroke="rgba(236, 72, 153, 0.35)" stroke-width="1" />
      <text x="129" y="66" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="9" font-weight="800" letter-spacing="1.5" fill="#F472B6" text-anchor="middle">
        OFFICIAL REPACKS SITE
      </text>
    </g>
  </svg>`;

  fs.writeFileSync('scratch/fitgirl_tight.svg', fitgirlCleanSvg);
  const fgBuf = Buffer.from(fitgirlCleanSvg);
  await sharp(fgBuf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 640, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/fitgirl_repacks_site.png');
  await sharp(fgBuf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 95 })
    .toFile('public/logos/fitgirl_repacks_site.webp');
  console.log('Cleaned FitGirl');

  // ─────────────────────────────────────────────────────────────
  // 4. Clean HDHub4U (trim threshold to cut away the hazy white halo)
  // ─────────────────────────────────────────────────────────────
  console.log('4. Cleaning HDHub4U (trimming faint glow halo)...');
  // Use a slightly higher threshold or mask to remove the faint white outer haze
  const hdhubRaw = await sharp('scratch/hdhub4u_official.webp')
    .trim({ threshold: 18 }) // cuts away faint translucent white glow around borders
    .resize({ width: 520, fit: 'inside' })
    .png({ compressionLevel: 9 })
    .toBuffer();

  fs.writeFileSync('public/logos/hdhub4u_bi.png', hdhubRaw);
  const hdhubWebp = await sharp(hdhubRaw).webp({ quality: 95 }).toBuffer();
  fs.writeFileSync('public/logos/hdhub4u_bi.webp', hdhubWebp);
  console.log('Cleaned HDHub4U');
}

cleanAllDownloadLogos().catch(console.error);
