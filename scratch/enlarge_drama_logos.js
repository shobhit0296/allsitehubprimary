const fs = require('fs');
const sharp = require('sharp');

// 1. ENLARGED DRAMA PLANETS WIDE SVG (420x100)
const dramaPlanetsWideSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 100" width="420" height="100">
  <defs>
    <!-- Gradients -->
    <linearGradient id="dpOrbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#A855F7" />
      <stop offset="45%" stop-color="#EC4899" />
      <stop offset="100%" stop-color="#3B82F6" />
    </linearGradient>

    <linearGradient id="dpRingGrad" x1="0%" y1="0%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.9" />
      <stop offset="50%" stop-color="#F43F5E" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#A855F7" stop-opacity="0.8" />
    </linearGradient>

    <linearGradient id="dpTextGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F43F5E" />
      <stop offset="50%" stop-color="#EC4899" />
      <stop offset="100%" stop-color="#38BDF8" />
    </linearGradient>

    <linearGradient id="dpCoreGlow" x1="30%" y1="20%" x2="70%" y2="80%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9" />
      <stop offset="50%" stop-color="#C084FC" stop-opacity="0.4" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
    </linearGradient>

    <!-- Filters -->
    <filter id="dpGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#EC4899" flood-opacity="0.5" />
    </filter>

    <filter id="dpRingGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#38BDF8" flood-opacity="0.55" />
    </filter>

    <filter id="textShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.65" />
    </filter>
  </defs>

  <!-- ICON BADGE (Planet: Center at x=56, y=50) -->
  <g transform="translate(4, 0)">
    <!-- Back of Planetary Ring -->
    <ellipse cx="52" cy="50" rx="48" ry="18" 
             transform="rotate(-26 52 50)" 
             fill="none" stroke="url(#dpRingGrad)" stroke-width="5"
             stroke-dasharray="90 190" stroke-dashoffset="65"
             filter="url(#dpRingGlow)" opacity="0.65" />

    <!-- Planet Orb with Glow -->
    <circle cx="52" cy="50" r="37" fill="url(#dpOrbGrad)" filter="url(#dpGlow)" />
    
    <!-- Planet Surface Highlight -->
    <circle cx="52" cy="50" r="37" fill="url(#dpCoreGlow)" />
    
    <!-- Curved Play Icon embedded inside Planet -->
    <polygon points="45,34 67,50 45,66" fill="#FFFFFF" opacity="0.95" filter="url(#textShadow)" />

    <!-- Front of Planetary Ring -->
    <ellipse cx="52" cy="50" rx="48" ry="18" 
             transform="rotate(-26 52 50)" 
             fill="none" stroke="url(#dpRingGrad)" stroke-width="5.5"
             stroke-dasharray="150 130" stroke-dashoffset="-75"
             stroke-linecap="round" filter="url(#dpRingGlow)" />

    <!-- Orbit Star Particles -->
    <circle cx="92" cy="30" r="3" fill="#38BDF8" filter="url(#dpRingGlow)" />
    <circle cx="12" cy="70" r="2.5" fill="#F43F5E" filter="url(#dpRingGlow)" />
  </g>

  <!-- BRAND TYPOGRAPHY -->
  <g transform="translate(130, 0)">
    <!-- DRAMA -->
    <text x="0" y="48" 
          font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Montserrat, sans-serif" 
          font-size="38" 
          font-weight="900" 
          letter-spacing="2.5" 
          fill="#FFFFFF" 
          filter="url(#textShadow)">DRAMA</text>

    <!-- PLANETS -->
    <text x="0" y="86" 
          font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Montserrat, sans-serif" 
          font-size="31" 
          font-weight="800" 
          letter-spacing="5" 
          fill="url(#dpTextGrad)" 
          filter="url(#textShadow)">PLANETS</text>

    <!-- Small Sleek Pill Badge: HD • K-DRAMA -->
    <g transform="translate(162, 23)">
      <rect x="0" y="0" width="108" height="21" rx="10.5" fill="#1E1B4B" stroke="#818CF8" stroke-width="1.3" opacity="0.95" />
      <text x="54" y="15" 
            font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" 
            font-size="10.5" 
            font-weight="700" 
            letter-spacing="1.2" 
            text-anchor="middle" 
            fill="#38BDF8">K-DRAMA HD</text>
    </g>
  </g>
</svg>`;

// 2. ENLARGED K SHOW WIDE SVG (420x100)
const kshowWideSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 100" width="420" height="100">
  <defs>
    <!-- Gradients -->
    <linearGradient id="ksBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF007A" />
      <stop offset="50%" stop-color="#7928CA" />
      <stop offset="100%" stop-color="#0070F3" />
    </linearGradient>

    <linearGradient id="ksLetterKGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F2FE" />
      <stop offset="100%" stop-color="#4FACFE" />
    </linearGradient>

    <linearGradient id="ksShowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FF0844" />
      <stop offset="50%" stop-color="#FF4E50" />
      <stop offset="100%" stop-color="#FEE140" />
    </linearGradient>

    <linearGradient id="ksPillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#EF4444" />
    </linearGradient>

    <!-- Filters -->
    <filter id="ksGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#FF007A" flood-opacity="0.5" />
    </filter>

    <filter id="ksCyanGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#00F2FE" flood-opacity="0.6" />
    </filter>

    <filter id="ksTextShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.7" />
    </filter>
  </defs>

  <!-- ICON BADGE (TV / Screen Rounded Capsule: 86x86) -->
  <g transform="translate(6, 7)">
    <!-- Outer TV Capsule with Neon Glow -->
    <rect x="0" y="0" width="86" height="86" rx="23" 
          fill="#0F172A" stroke="url(#ksBadgeGrad)" stroke-width="3.5" 
          filter="url(#ksGlow)" />

    <!-- Inner Screen Soft Shimmer -->
    <rect x="6" y="6" width="74" height="74" rx="18" 
          fill="url(#ksBadgeGrad)" opacity="0.18" />

    <!-- Bold Stylized Geometric 'K' -->
    <path d="M 23 21 L 34 21 L 34 65 L 23 65 Z" 
          fill="#FFFFFF" filter="url(#ksTextShadow)" />

    <!-- Top Diagonal Arm of K -->
    <path d="M 33 45 L 55 21 L 69 21 L 43 49 Z" 
          fill="url(#ksLetterKGrad)" filter="url(#ksCyanGlow)" />

    <!-- Bottom Diagonal Arm of K with integrated Play Arrow -->
    <path d="M 40 44 L 69 65 L 54 65 L 32 49 Z" 
          fill="url(#ksShowGrad)" filter="url(#ksTextShadow)" />

    <!-- Radiant Accent Star Dot -->
    <circle cx="60" cy="43" r="3.5" fill="#FEE140" filter="url(#ksCyanGlow)" />
  </g>

  <!-- BRAND TYPOGRAPHY -->
  <g transform="translate(118, 0)">
    <!-- K SHOW -->
    <text x="0" y="52" 
          font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Montserrat, sans-serif" 
          font-size="48" 
          font-weight="900" 
          letter-spacing="2" 
          fill="#FFFFFF" 
          filter="url(#ksTextShadow)">
      <tspan fill="url(#ksLetterKGrad)">K</tspan>
      <tspan dx="6" fill="#FFFFFF">SHOW</tspan>
    </text>

    <!-- 123 Neon Pill Badge + Subtitle -->
    <g transform="translate(0, 64)">
      <!-- 123 Badge -->
      <rect x="0" y="0" width="58" height="25" rx="7" fill="url(#ksPillGrad)" filter="url(#ksGlow)" />
      <text x="29" y="18" 
            font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" 
            font-size="15" 
            font-weight="900" 
            letter-spacing="1.5" 
            text-anchor="middle" 
            fill="#FFFFFF">123</text>

      <!-- Subtitle -->
      <text x="70" y="18" 
            font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" 
            font-size="13" 
            font-weight="700" 
            letter-spacing="2" 
            fill="#94A3B8">K-DRAMA &amp; SHOWS</text>
    </g>
  </g>
</svg>`;

// Write SVGs
fs.writeFileSync('public/logos/dramaplanets_online.svg', dramaPlanetsWideSvg, 'utf8');
fs.writeFileSync('public/logos/kshow123_tv.svg', kshowWideSvg, 'utf8');

async function convertAll() {
  await sharp(Buffer.from(dramaPlanetsWideSvg))
    .resize(840, 200)
    .png({ quality: 100, compressionLevel: 9 })
    .toFile('public/logos/dramaplanets_online.png');
  console.log('Rendered enlarged dramaplanets_online.png');

  await sharp(Buffer.from(dramaPlanetsWideSvg))
    .resize(840, 200)
    .webp({ quality: 95 })
    .toFile('public/logos/dramaplanets_online.webp');
  console.log('Rendered enlarged dramaplanets_online.webp');

  await sharp(Buffer.from(kshowWideSvg))
    .resize(840, 200)
    .png({ quality: 100, compressionLevel: 9 })
    .toFile('public/logos/kshow123_tv.png');
  console.log('Rendered enlarged kshow123_tv.png');

  await sharp(Buffer.from(kshowWideSvg))
    .resize(840, 200)
    .webp({ quality: 95 })
    .toFile('public/logos/kshow123_tv.webp');
  console.log('Rendered enlarged kshow123_tv.webp');
}

convertAll().catch(err => {
  console.error(err);
  process.exit(1);
});
