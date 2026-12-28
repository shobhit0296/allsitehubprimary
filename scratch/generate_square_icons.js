const fs = require('fs');
const sharp = require('sharp');

// 1. DRAMA PLANETS SQUARE ICON SVG (512x512)
const dpSquareSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="dpBgGrad" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#1E1235" />
      <stop offset="60%" stop-color="#0F091E" />
      <stop offset="100%" stop-color="#07040D" />
    </radialGradient>

    <linearGradient id="dpOrbGradSq" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#A855F7" />
      <stop offset="50%" stop-color="#EC4899" />
      <stop offset="100%" stop-color="#3B82F6" />
    </linearGradient>

    <linearGradient id="dpRingGradSq" x1="0%" y1="0%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="50%" stop-color="#F43F5E" />
      <stop offset="100%" stop-color="#C084FC" />
    </linearGradient>

    <linearGradient id="dpCoreGlowSq" x1="30%" y1="20%" x2="70%" y2="80%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.85" />
      <stop offset="50%" stop-color="#E879F9" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
    </linearGradient>

    <linearGradient id="dpBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C084FC" stop-opacity="0.6" />
      <stop offset="100%" stop-color="#EC4899" stop-opacity="0.3" />
    </linearGradient>

    <filter id="dpGlowSq" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#EC4899" flood-opacity="0.5" />
    </filter>

    <filter id="dpRingGlowSq" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="4" stdDeviation="12" flood-color="#38BDF8" flood-opacity="0.6" />
    </filter>
  </defs>

  <!-- Squircle App Background -->
  <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#dpBgGrad)" stroke="url(#dpBorderGrad)" stroke-width="4" />

  <!-- Center Planet Art -->
  <g transform="translate(256, 256)">
    <!-- Back of Planetary Ring -->
    <ellipse cx="0" cy="0" rx="190" ry="70" 
             transform="rotate(-26)" 
             fill="none" stroke="url(#dpRingGradSq)" stroke-width="18"
             stroke-dasharray="350 750" stroke-dashoffset="250"
             filter="url(#dpRingGlowSq)" opacity="0.65" />

    <!-- Planet Orb with Glow -->
    <circle cx="0" cy="0" r="135" fill="url(#dpOrbGradSq)" filter="url(#dpGlowSq)" />
    
    <!-- Planet Surface Highlight -->
    <circle cx="0" cy="0" r="135" fill="url(#dpCoreGlowSq)" />
    
    <!-- Play Icon embedded inside Planet -->
    <polygon points="-28,-55 58,0 -28,55" fill="#FFFFFF" opacity="0.95" />

    <!-- Front of Planetary Ring -->
    <ellipse cx="0" cy="0" rx="190" ry="70" 
             transform="rotate(-26)" 
             fill="none" stroke="url(#dpRingGradSq)" stroke-width="20"
             stroke-dasharray="580 500" stroke-dashoffset="-290"
             stroke-linecap="round" filter="url(#dpRingGlowSq)" />

    <!-- Stars -->
    <circle cx="150" cy="-70" r="8" fill="#38BDF8" filter="url(#dpRingGlowSq)" />
    <circle cx="-140" cy="80" r="6" fill="#F43F5E" filter="url(#dpRingGlowSq)" />
  </g>
</svg>`;

// 2. K SHOW SQUARE ICON SVG (512x512)
const ksSquareSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="ksBgGradSq" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#161B2E" />
      <stop offset="60%" stop-color="#0D111E" />
      <stop offset="100%" stop-color="#07090F" />
    </radialGradient>

    <linearGradient id="ksBorderGradSq" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F2FE" />
      <stop offset="50%" stop-color="#7928CA" />
      <stop offset="100%" stop-color="#FF007A" />
    </linearGradient>

    <linearGradient id="ksKGradSq" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F2FE" />
      <stop offset="100%" stop-color="#4FACFE" />
    </linearGradient>

    <linearGradient id="ksArmGradSq" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FF0844" />
      <stop offset="50%" stop-color="#FF4E50" />
      <stop offset="100%" stop-color="#FEE140" />
    </linearGradient>

    <filter id="ksGlowSq" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#FF007A" flood-opacity="0.45" />
    </filter>

    <filter id="ksCyanGlowSq" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="4" stdDeviation="12" flood-color="#00F2FE" flood-opacity="0.6" />
    </filter>
  </defs>

  <!-- Squircle App Background -->
  <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#ksBgGradSq)" stroke="url(#ksBorderGradSq)" stroke-width="4" />

  <!-- Inner TV Monitor Shape -->
  <rect x="64" y="64" width="384" height="384" rx="80" 
        fill="#0F172A" stroke="url(#ksBorderGradSq)" stroke-width="5" 
        filter="url(#ksGlowSq)" />

  <!-- Center Stylized 'K' -->
  <g transform="translate(136, 126)">
    <!-- Vertical Stem -->
    <rect x="0" y="0" width="48" height="260" rx="12" fill="#FFFFFF" />

    <!-- Top Diagonal Arm -->
    <path d="M 42 140 L 155 0 L 225 0 L 98 155 Z" 
          fill="url(#ksKGradSq)" filter="url(#ksCyanGlowSq)" />

    <!-- Bottom Diagonal Arm -->
    <path d="M 85 130 L 225 260 L 155 260 L 38 152 Z" 
          fill="url(#ksArmGradSq)" filter="url(#ksGlowSq)" />

    <!-- Radiant Accent Star Dot -->
    <circle cx="185" cy="130" r="16" fill="#FEE140" filter="url(#ksCyanGlowSq)" />
  </g>
</svg>`;

async function run() {
  fs.writeFileSync('public/logos/dramaplanets_icon.svg', dpSquareSvg, 'utf8');
  fs.writeFileSync('public/logos/kshow123_icon.svg', ksSquareSvg, 'utf8');

  await sharp(Buffer.from(dpSquareSvg))
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile('public/logos/dramaplanets_icon.png');
  console.log('Saved dramaplanets_icon.png');

  await sharp(Buffer.from(ksSquareSvg))
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile('public/logos/kshow123_icon.png');
  console.log('Saved kshow123_icon.png');
}

run().catch(console.error);
