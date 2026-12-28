const fs = require('fs');
const sharp = require('sharp');

// FilmyFly vector logo with authentic download arrow emblem + bold vibrant typography
const filmyflySvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 286 66" width="572" height="132">
  <defs>
    <!-- Brand gradients -->
    <linearGradient id="ffArrowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF2E7E" />
      <stop offset="50%" stop-color="#A855F7" />
      <stop offset="100%" stop-color="#00E5FF" />
    </linearGradient>
    <linearGradient id="ffPinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF539B" />
      <stop offset="100%" stop-color="#FF1A6E" />
    </linearGradient>
    <linearGradient id="ffCyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#00E5FF" />
    </linearGradient>
    <linearGradient id="ffBadgeBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#241434" />
      <stop offset="100%" stop-color="#0F172A" />
    </linearGradient>
    <!-- Drop shadows -->
    <filter id="ffGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#FF2E7E" flood-opacity="0.45" />
    </filter>
    <filter id="ffTextGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000000" flood-opacity="0.7" />
    </filter>
  </defs>

  <!-- Left Icon Emblem: Rounded squircle badge with speed download arrow & film perforations -->
  <g transform="translate(6, 6)" filter="url(#ffGlow)">
    <!-- Squircle container -->
    <rect x="0" y="0" width="54" height="54" rx="14" fill="url(#ffBadgeBg)" stroke="url(#ffArrowGrad)" stroke-width="2.2" />
    
    <!-- Film reel perforations on side -->
    <circle cx="9" cy="13" r="2" fill="rgba(255,255,255,0.4)" />
    <circle cx="9" cy="27" r="2" fill="rgba(255,255,255,0.4)" />
    <circle cx="9" cy="41" r="2" fill="rgba(255,255,255,0.4)" />

    <!-- Speed tracks behind arrow -->
    <line x1="16" y1="19" x2="22" y2="19" stroke="#FF539B" stroke-width="2.5" stroke-linecap="round" />
    <line x1="14" y1="26" x2="20" y2="26" stroke="#A855F7" stroke-width="2.5" stroke-linecap="round" />
    <line x1="16" y1="33" x2="21" y2="33" stroke="#00E5FF" stroke-width="2.5" stroke-linecap="round" />

    <!-- Bold Downward Download Arrow -->
    <path d="M 32 14 L 32 32 M 24 25 L 32 33 L 40 25" fill="none" stroke="url(#ffArrowGrad)" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" />
    
    <!-- Bottom tray line -->
    <path d="M 23 39 L 41 39" fill="none" stroke="#00E5FF" stroke-width="2.6" stroke-linecap="round" />
  </g>

  <!-- Brand Typography: FilmyFly -->
  <g transform="translate(72, 0)" filter="url(#ffTextGlow)">
    <text x="0" y="47" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="44" font-weight="900" letter-spacing="-0.5">
      <tspan fill="#FFFFFF">Filmy</tspan><tspan fill="url(#ffCyanGrad)">Fly</tspan>
    </text>
    <!-- Subtitle pill badge -->
    <rect x="135" y="10" width="70" height="15" rx="7.5" fill="#FF2E7E" />
    <text x="170" y="21" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="8.5" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="0.8">HD MOVIES</text>
  </g>
</svg>`;

async function buildFilmyFly() {
  fs.writeFileSync('public/logos/filmyfly_bingo.svg', filmyflySvg);
  const buf = Buffer.from(filmyflySvg);
  await sharp(buf, { density: 300 })
    .trim({ threshold: 5 })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/filmyfly_bingo.png');
    
  await sharp(buf, { density: 300 })
    .trim({ threshold: 5 })
    .webp({ quality: 95 })
    .toFile('public/logos/filmyfly_bingo.webp');

  // Also create a polished 128x128 favicon icon from extracted app icon
  await sharp('scratch/filmyfly_icon_extracted.png')
    .resize(128, 128)
    .png()
    .toFile('public/logos/filmyfly_bingo_icon.png');

  console.log('FilmyFly built successfully');
}

buildFilmyFly();
