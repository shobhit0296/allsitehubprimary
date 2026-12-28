const fs = require('fs');
const sharp = require('sharp');

async function buildPlayTorrio() {
  const vectorSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 56" width="500" height="112">
    <defs>
      <!-- Squircle base purple gradient -->
      <linearGradient id="ptBase" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#581C87" />
        <stop offset="100%" stop-color="#3B0764" />
      </linearGradient>
      <!-- Top wave pink/magenta -->
      <linearGradient id="ptWave1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#D946EF" />
        <stop offset="100%" stop-color="#A855F7" />
      </linearGradient>
      <!-- Mid wave violet -->
      <linearGradient id="ptWave2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#9333EA" />
        <stop offset="100%" stop-color="#6B21A8" />
      </linearGradient>
      <clipPath id="ptSquircleClip">
        <rect x="0" y="0" width="46" height="46" rx="12" />
      </clipPath>
    </defs>

    <!-- Icon Squircle (x=5, y=5) -->
    <g transform="translate(5, 5)">
      <g clip-path="url(#ptSquircleClip)">
        <rect x="0" y="0" width="46" height="46" fill="url(#ptBase)" />
        <circle cx="38" cy="6" r="24" fill="url(#ptWave1)" />
        <circle cx="28" cy="38" r="28" fill="url(#ptWave2)" opacity="0.85" />
        <path d="M 0 0 L 12 0 L 12 46 L 0 46 Z" fill="#6B21A8" opacity="0.4" />
      </g>
      <!-- Play Triangle outline with rounded corners -->
      <path d="M 16 13.5 L 34 23 L 16 32.5 Z" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    </g>

    <!-- Typography: PlayTorrio -->
    <text x="64" y="37" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', Montserrat, sans-serif" font-size="33" font-weight="800" fill="#FFFFFF" letter-spacing="-0.3">
      PlayTorrio
    </text>
  </svg>`;

  fs.writeFileSync('public/logos/playtorrio_pages_dev.svg', vectorSvg);
  const buf = Buffer.from(vectorSvg);

  await sharp(buf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 550, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/playtorrio_pages_dev.png');

  await sharp(buf, { density: 300 })
    .trim({ threshold: 5 })
    .resize({ width: 550, withoutEnlargement: true })
    .webp({ quality: 95 })
    .toFile('public/logos/playtorrio_pages_dev.webp');

  // Standalone square app icon 128x128
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
    <defs>
      <linearGradient id="ptBase" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#581C87" />
        <stop offset="100%" stop-color="#3B0764" />
      </linearGradient>
      <linearGradient id="ptWave1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#D946EF" />
        <stop offset="100%" stop-color="#A855F7" />
      </linearGradient>
      <linearGradient id="ptWave2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#9333EA" />
        <stop offset="100%" stop-color="#6B21A8" />
      </linearGradient>
      <clipPath id="ptIconClip">
        <rect x="0" y="0" width="128" height="128" rx="34" />
      </clipPath>
    </defs>
    <g clip-path="url(#ptIconClip)">
      <rect x="0" y="0" width="128" height="128" fill="url(#ptBase)" />
      <circle cx="106" cy="18" r="66" fill="url(#ptWave1)" />
      <circle cx="78" cy="106" r="78" fill="url(#ptWave2)" opacity="0.85" />
      <path d="M 0 0 L 32 0 L 32 128 L 0 128 Z" fill="#6B21A8" opacity="0.4" />
    </g>
    <!-- Play Triangle outline -->
    <path d="M 44 38 L 94 64 L 44 90 Z" fill="none" stroke="#FFFFFF" stroke-width="8.8" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`;

  await sharp(Buffer.from(iconSvg))
    .png()
    .toFile('public/logos/playtorrio_pages_dev_icon.png');

  console.log('PlayTorrio built successfully');
}

buildPlayTorrio().catch(console.error);
