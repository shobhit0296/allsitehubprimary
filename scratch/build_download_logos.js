const fs = require('fs');
const sharp = require('sharp');

async function buildAll() {
  // ─────────────────────────────────────────────────────────────
  // 1. FILMYFLY
  // ─────────────────────────────────────────────────────────────
  console.log('Processing FilmyFly...');
  const filmyflyBuffer = fs.readFileSync('scratch/filmyfly_downloaded.webp');
  
  // Save webp
  fs.writeFileSync('public/logos/filmyfly_bingo.webp', filmyflyBuffer);
  
  // Convert to high-res PNG (upscaled with sharp for retina displays, height 120)
  await sharp(filmyflyBuffer)
    .resize({ height: 120, fit: 'contain' })
    .png({ quality: 100 })
    .toFile('public/logos/filmyfly_bingo.png');

  // Create square icon for FilmyFly: red movie badge with FF / camera reel
  const filmyflySquareSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <linearGradient id="ffBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#E11D48" />
        <stop offset="50%" stop-color="#BE123C" />
        <stop offset="100%" stop-color="#881337" />
      </linearGradient>
      <linearGradient id="ffGreen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#22C55E" />
        <stop offset="100%" stop-color="#16A34A" />
      </linearGradient>
      <filter id="ffShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000000" flood-opacity="0.5" />
      </filter>
    </defs>
    <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#ffBg)" />
    <!-- Clapper / Film Reel Play Icon -->
    <g transform="translate(140, 110)" filter="url(#ffShadow)">
      <!-- F in White -->
      <text x="30" y="210" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="210" font-weight="900" fill="#FFFFFF">F</text>
      <!-- F in Lime Green -->
      <text x="120" y="270" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="210" font-weight="900" fill="url(#ffGreen)">F</text>
    </g>
    <!-- Subtitle: FILMYFLY -->
    <text x="256" y="440" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="38" font-weight="900" letter-spacing="3" text-anchor="middle" fill="#FFFFFF">FILMYFLY</text>
  </svg>`;
  fs.writeFileSync('public/logos/filmyfly_bingo_icon.svg', filmyflySquareSvg);
  await sharp(Buffer.from(filmyflySquareSvg))
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile('public/logos/filmyfly_bingo_icon.png');
  console.log('FilmyFly complete.');

  // ─────────────────────────────────────────────────────────────
  // 2. FILE CR
  // ─────────────────────────────────────────────────────────────
  console.log('Processing FileCR...');
  // The official FileCR logo vector:
  // Slanted F mark with 3 bars + text "FileCR" in modern sans-serif
  const filecrWideSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 110" width="440" height="110">
    <defs>
      <linearGradient id="fcrMint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2DD4BF" />
        <stop offset="50%" stop-color="#14B8A6" />
        <stop offset="100%" stop-color="#0D9488" />
      </linearGradient>
      <filter id="fcrGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="2" stdDeviation="6" flood-color="#2DD4BF" flood-opacity="0.45" />
      </filter>
      <filter id="fcrShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.6" />
      </filter>
    </defs>
    <!-- FileCR Slanted F Icon (Exact vector path scaled into 80x70 bounding box at x=15, y=20) -->
    <g transform="translate(18, 18) scale(0.065)" filter="url(#fcrGlow)">
      <path d="M386.89 47.18h939.13l-82.81 274.95H300.76zM256.5 467.89h686.45l-82.81 274.95H170.37zm-130.39 420.7h382.98l-82.82 274.96H39.98z" fill="url(#fcrMint)" />
    </g>
    <!-- Text: FileCR -->
    <g transform="translate(125, 0)" filter="url(#fcrShadow)">
      <text x="0" y="70" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Montserrat, sans-serif" font-size="54" font-weight="800" letter-spacing="-0.5" fill="#FFFFFF">
        File<tspan fill="#2DD4BF">CR</tspan>
      </text>
    </g>
  </svg>`;

  fs.writeFileSync('public/logos/filecr_com.svg', filecrWideSvg);

  await sharp(Buffer.from(filecrWideSvg))
    .resize(880, 220)
    .png({ quality: 100 })
    .toFile('public/logos/filecr_com.png');

  await sharp(Buffer.from(filecrWideSvg))
    .resize(880, 220)
    .webp({ quality: 95 })
    .toFile('public/logos/filecr_com.webp');

  // Square app icon for FileCR
  const filecrSquareSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <radialGradient id="fcrBgSq" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#134E4A" />
        <stop offset="60%" stop-color="#0F2D2A" />
        <stop offset="100%" stop-color="#041413" />
      </radialGradient>
      <linearGradient id="fcrMintSq" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#5EEAD4" />
        <stop offset="50%" stop-color="#2DD4BF" />
        <stop offset="100%" stop-color="#14B8A6" />
      </linearGradient>
      <linearGradient id="fcrBorderSq" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.6" />
        <stop offset="100%" stop-color="#0F766E" stop-opacity="0.3" />
      </linearGradient>
      <filter id="fcrGlowSq" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#2DD4BF" flood-opacity="0.5" />
      </filter>
    </defs>
    <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#fcrBgSq)" stroke="url(#fcrBorderSq)" stroke-width="4" />
    <g transform="translate(110, 115) scale(0.22)" filter="url(#fcrGlowSq)">
      <path d="M386.89 47.18h939.13l-82.81 274.95H300.76zM256.5 467.89h686.45l-82.81 274.95H170.37zm-130.39 420.7h382.98l-82.82 274.96H39.98z" fill="url(#fcrMintSq)" />
    </g>
  </svg>`;
  fs.writeFileSync('public/logos/filecr_com_icon.svg', filecrSquareSvg);
  await sharp(Buffer.from(filecrSquareSvg))
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile('public/logos/filecr_com_icon.png');
  console.log('FileCR complete.');

  // ─────────────────────────────────────────────────────────────
  // 3. HDHUB4U
  // ─────────────────────────────────────────────────────────────
  console.log('Processing HDHub4U...');
  const hdhubBuffer = fs.readFileSync('scratch/hdhub4u_official.webp');
  
  // Trim transparent excess and render wide PNG/WebP with 2x resolution
  await sharp(hdhubBuffer)
    .trim()
    .resize({ height: 160, fit: 'contain' })
    .png({ quality: 100 })
    .toFile('public/logos/hdhub4u_bi.png');

  await sharp(hdhubBuffer)
    .trim()
    .resize({ height: 160, fit: 'contain' })
    .webp({ quality: 95 })
    .toFile('public/logos/hdhub4u_bi.webp');

  // Square app icon for HDHub4U (Premium gold-accent dark badge with HD)
  const hdhubSquareSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <radialGradient id="hdBg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#1C1917" />
        <stop offset="70%" stop-color="#0C0A09" />
        <stop offset="100%" stop-color="#000000" />
      </radialGradient>
      <linearGradient id="hdGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FCD34D" />
        <stop offset="50%" stop-color="#F59E0B" />
        <stop offset="100%" stop-color="#D97706" />
      </linearGradient>
      <linearGradient id="hdRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#EF4444" />
        <stop offset="100%" stop-color="#B91C1C" />
      </linearGradient>
      <filter id="hdGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="12" flood-color="#F59E0B" flood-opacity="0.4" />
      </filter>
    </defs>
    <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#hdBg)" stroke="url(#hdGold)" stroke-width="4" />
    <!-- Golden Bracket Corners -->
    <path d="M 80 140 L 80 80 L 140 80" fill="none" stroke="url(#hdGold)" stroke-width="12" stroke-linecap="round" filter="url(#hdGlow)" />
    <path d="M 432 372 L 432 432 L 372 432" fill="none" stroke="url(#hdGold)" stroke-width="12" stroke-linecap="round" filter="url(#hdGlow)" />
    <!-- Big Bold "HD" in Center -->
    <text x="256" y="270" font-family="'Cinzel Decorative', 'Georgia', serif, system-ui" font-size="170" font-weight="900" text-anchor="middle" fill="url(#hdRed)" filter="url(#hdGlow)">HD</text>
    <!-- "HUB4U" Subtitle in Gold -->
    <text x="256" y="360" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="44" font-weight="900" letter-spacing="8" text-anchor="middle" fill="#FFFFFF">HUB4U</text>
  </svg>`;
  fs.writeFileSync('public/logos/hdhub4u_bi_icon.svg', hdhubSquareSvg);
  await sharp(Buffer.from(hdhubSquareSvg))
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile('public/logos/hdhub4u_bi_icon.png');
  console.log('HDHub4U complete.');

  // ─────────────────────────────────────────────────────────────
  // 4. FITGIRL REPACKS
  // ─────────────────────────────────────────────────────────────
  console.log('Processing FitGirl Repacks...');
  // Wide vector logo: Amélie pink badge + signature "FitGirl Repacks"
  const fitgirlWideSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 110" width="460" height="110">
    <defs>
      <linearGradient id="fgPink" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F472B6" />
        <stop offset="50%" stop-color="#EC4899" />
        <stop offset="100%" stop-color="#DB2777" />
      </linearGradient>
      <linearGradient id="fgBadge" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#831843" />
        <stop offset="100%" stop-color="#500724" />
      </linearGradient>
      <filter id="fgGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="2" stdDeviation="6" flood-color="#EC4899" flood-opacity="0.5" />
      </filter>
      <filter id="fgShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.6" />
      </filter>
    </defs>
    <!-- Left Icon Badge (Game / Repack Heart Disk: 80x80) -->
    <g transform="translate(15, 15)">
      <rect x="0" y="0" width="80" height="80" rx="22" fill="url(#fgBadge)" stroke="url(#fgPink)" stroke-width="3" filter="url(#fgGlow)" />
      <!-- Stylized 'FG' Monogram with Star/Controller elements -->
      <text x="40" y="55" font-family="'Brush Script MT', 'Dancing Script', cursive, sans-serif" font-size="46" font-weight="bold" text-anchor="middle" fill="#FFFFFF" filter="url(#fgGlow)">FG</text>
    </g>
    <!-- Typography: FitGirl Repacks -->
    <g transform="translate(112, 0)" filter="url(#fgShadow)">
      <text x="0" y="58" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Montserrat, sans-serif" font-size="44" font-weight="900" letter-spacing="-0.5" fill="url(#fgPink)">
        FitGirl
      </text>
      <text x="164" y="58" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="34" font-weight="800" letter-spacing="1.5" fill="#FFFFFF">
        REPACKS
      </text>
      <!-- Subtitle badge -->
      <g transform="translate(0, 72)">
        <rect x="0" y="0" width="136" height="20" rx="10" fill="#831843" stroke="#F472B6" stroke-width="1.2" />
        <text x="68" y="14" font-family="system-ui, sans-serif" font-size="10.5" font-weight="800" letter-spacing="1.2" text-anchor="middle" fill="#FDF2F8">OFFICIAL REPACKS</text>
      </g>
    </g>
  </svg>`;
  fs.writeFileSync('public/logos/fitgirl_repacks_site.svg', fitgirlWideSvg);

  await sharp(Buffer.from(fitgirlWideSvg))
    .resize(920, 220)
    .png({ quality: 100 })
    .toFile('public/logos/fitgirl_repacks_site.png');

  await sharp(Buffer.from(fitgirlWideSvg))
    .resize(920, 220)
    .webp({ quality: 95 })
    .toFile('public/logos/fitgirl_repacks_site.webp');

  // Square app icon for FitGirl
  const fitgirlSquareSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <radialGradient id="fgBgSq" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#500724" />
        <stop offset="60%" stop-color="#350417" />
        <stop offset="100%" stop-color="#18010A" />
      </radialGradient>
      <linearGradient id="fgPinkSq" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F472B6" />
        <stop offset="50%" stop-color="#EC4899" />
        <stop offset="100%" stop-color="#DB2777" />
      </linearGradient>
      <filter id="fgGlowSq" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#EC4899" flood-opacity="0.5" />
      </filter>
    </defs>
    <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#fgBgSq)" stroke="url(#fgPinkSq)" stroke-width="4" />
    <g transform="translate(256, 250)" filter="url(#fgGlowSq)">
      <text x="0" y="30" font-family="'Brush Script MT', 'Dancing Script', cursive, sans-serif" font-size="200" font-weight="bold" text-anchor="middle" fill="#FFFFFF">FG</text>
    </g>
    <text x="256" y="410" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="36" font-weight="900" letter-spacing="4" text-anchor="middle" fill="url(#fgPinkSq)">FITGIRL</text>
  </svg>`;
  fs.writeFileSync('public/logos/fitgirl_repacks_site_icon.svg', fitgirlSquareSvg);
  await sharp(Buffer.from(fitgirlSquareSvg))
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile('public/logos/fitgirl_repacks_site_icon.png');
  console.log('FitGirl Repacks complete.');
}

buildAll().catch(console.error);
