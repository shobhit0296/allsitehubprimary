const fs = require('fs');
const sharp = require('sharp');

// Simple, attractive MovieBox vector logo with comfortable width:
const movieboxSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 266 56" width="532" height="112">
  <defs>
    <linearGradient id="mbCyan" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F2FE" />
      <stop offset="100%" stop-color="#38BDF8" />
    </linearGradient>
    <linearGradient id="mbDarkBox" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
  </defs>

  <!-- Left Icon: Sleek cinema play cube -->
  <g transform="translate(5, 5)">
    <rect x="0" y="0" width="46" height="46" rx="13" fill="url(#mbDarkBox)" stroke="url(#mbCyan)" stroke-width="2.5" />
    <path d="M 12 11 L 34 11" stroke="url(#mbCyan)" stroke-width="2" stroke-linecap="round" opacity="0.6" />
    <path d="M 17 15.5 L 34 25 L 17 34.5 Z" fill="url(#mbCyan)" stroke="url(#mbCyan)" stroke-width="1.5" stroke-linejoin="round" />
    <circle cx="36" cy="11" r="2.2" fill="#00F2FE" />
  </g>

  <!-- Typography: Movie in white, Box in electric cyan -->
  <g transform="translate(63, 0)">
    <text x="0" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="36" font-weight="900" letter-spacing="-0.3">
      <tspan fill="#FFFFFF">Movie</tspan><tspan fill="url(#mbCyan)">Box</tspan>
    </text>
  </g>
</svg>`;

async function buildMovieBox() {
  fs.writeFileSync('public/logos/moviesbox_com_co.svg', movieboxSvg);
  const buf = Buffer.from(movieboxSvg);

  await sharp(buf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 550, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/moviesbox_com_co.png');

  await sharp(buf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 550, withoutEnlargement: true })
    .webp({ quality: 95 })
    .toFile('public/logos/moviesbox_com_co.webp');

  console.log('Fixed MovieBox built successfully');
}

buildMovieBox().catch(console.error);
