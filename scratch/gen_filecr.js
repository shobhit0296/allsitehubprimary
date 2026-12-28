const fs = require('fs');
const sharp = require('sharp');

const filecrSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 242 66" width="484" height="132">
  <defs>
    <linearGradient id="fcrMint" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2DD4BF" />
      <stop offset="50%" stop-color="#14B8A6" />
      <stop offset="100%" stop-color="#0D9488" />
    </linearGradient>
    <filter id="fcrGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#2DD4BF" flood-opacity="0.45" />
    </filter>
    <filter id="fcrShadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000000" flood-opacity="0.6" />
    </filter>
  </defs>
  <!-- Slanted 3 bars F icon -->
  <g transform="translate(4, 6) scale(0.048)" filter="url(#fcrGlow)">
    <path d="M386.89 47.18h939.13l-82.81 274.95H300.76zM256.5 467.89h686.45l-82.81 274.95H170.37zm-130.39 420.7h382.98l-82.82 274.96H39.98z" fill="url(#fcrMint)" />
  </g>
  <!-- Text: FileCR -->
  <g transform="translate(74, 0)" filter="url(#fcrShadow)">
    <text x="0" y="49" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="44" font-weight="900" letter-spacing="-0.5" fill="#FFFFFF">
      File<tspan fill="#2DD4BF">CR</tspan>
    </text>
  </g>
</svg>`;

async function buildFileCR() {
  fs.writeFileSync('public/logos/filecr_com.svg', filecrSvg);
  const buf = Buffer.from(filecrSvg);
  await sharp(buf, { density: 300 })
    .trim({ threshold: 5 })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/filecr_com.png');
  await sharp(buf, { density: 300 })
    .trim({ threshold: 5 })
    .webp({ quality: 95 })
    .toFile('public/logos/filecr_com.webp');
  console.log('FileCR trimmed & generated successfully');
}

buildFileCR();
