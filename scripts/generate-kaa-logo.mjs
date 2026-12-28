import sharp from 'sharp';
import fs from 'fs';

// High-res KickAssAnime SVG wordmark (640 x 180)
const kaaWideSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 160" width="540" height="160">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff176"/>
      <stop offset="50%" stop-color="#fdd835"/>
      <stop offset="100%" stop-color="#f57f17"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>

  <!-- Left Icon Emblem: KickAssAnime Golden Crest -->
  <g transform="translate(10, 10)">
    <!-- Base Circular Shield -->
    <circle cx="70" cy="70" r="66" fill="url(#goldGrad)" filter="url(#glow)"/>
    <circle cx="70" cy="70" r="58" fill="#12131a"/>
    <circle cx="70" cy="70" r="52" fill="url(#goldGrad)"/>

    <!-- Dark stylized ninja mask / visor cutouts -->
    <path d="M 40 50 C 40 42, 100 42, 100 50 C 100 68, 88 88, 70 94 C 52 88, 40 68, 40 50 Z" fill="#12131a"/>
    <!-- Angled eye slits in gold -->
    <polygon points="48,56 64,62 62,68 46,62" fill="url(#goldGrad)"/>
    <polygon points="92,56 76,62 78,68 94,62" fill="url(#goldGrad)"/>
    <!-- Mouth ventilator slit -->
    <line x1="60" y1="80" x2="80" y2="80" stroke="url(#goldGrad)" stroke-width="4" stroke-linecap="round"/>
  </g>

  <!-- Right Typography: KAA · KICKASSANIME -->
  <text x="175" y="94" font-family="system-ui, -apple-system, 'Sora', sans-serif" font-size="76" font-weight="900" fill="url(#goldGrad)" letter-spacing="0.04em" filter="url(#glow)">KAA</text>
  <text x="178" y="128" font-family="system-ui, -apple-system, sans-serif" font-size="19" font-weight="800" fill="#fdd835" letter-spacing="0.22em" opacity="0.9">KICKASSANIME</text>
</svg>
`;

async function main() {
  fs.writeFileSync('public/logos/kaa_lt.svg', kaaWideSvg);
  const pngBuffer = await sharp(Buffer.from(kaaWideSvg))
    .png({ quality: 100 })
    .toBuffer();
  fs.writeFileSync('public/logos/kaa_lt.png', pngBuffer);
  console.log('✅ Generated public/logos/kaa_lt.png and public/logos/kaa_lt.svg');
}

main().catch(console.error);
