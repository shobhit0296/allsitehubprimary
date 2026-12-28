const fs = require('fs');
const sharp = require('sharp');

async function buildTightFitgirl() {
  console.log('Building tight FitGirl logo...');

  // 1. Amélie circular avatar 200x200
  const circleMask = Buffer.from(
    '<svg><circle cx="100" cy="100" r="98" fill="#fff" /></svg>'
  );
  const amelieCircular = await sharp('scratch/fitgirl_original_icon.jpg')
    .resize(200, 200)
    .composite([{ input: circleMask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  // Resize avatar for wide logo to 68x68
  const avatarSmall = await sharp(amelieCircular)
    .resize(68, 68)
    .toBuffer();

  const avatarBase64 = avatarSmall.toString('base64');
  const svgWithAvatar = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 356 78" width="712" height="156">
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
      <filter id="fgWideGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#EC4899" flood-opacity="0.55" />
      </filter>
      <filter id="fgShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000000" flood-opacity="0.75" />
      </filter>
      <clipPath id="avatarClip">
        <circle cx="39" cy="39" r="33" />
      </clipPath>
    </defs>
    <!-- Avatar Glowing Ring -->
    <circle cx="39" cy="39" r="36" fill="#1C020B" stroke="url(#fgRing)" stroke-width="3" filter="url(#fgWideGlow)" />
    <!-- Amélie image clipped inside -->
    <image xlink:href="data:image/png;base64,${avatarBase64}" x="5" y="5" width="68" height="68" clip-path="url(#avatarClip)" />

    <!-- Typography -->
    <g transform="translate(84, 0)" filter="url(#fgShadow)">
      <!-- FitGirl -->
      <text x="0" y="44" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="44" font-weight="900" letter-spacing="-0.5" fill="url(#fgPinkGrad)">
        FitGirl
      </text>
      <!-- REPACKS -->
      <text x="144" y="44" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Montserrat', sans-serif" font-size="28" font-weight="900" letter-spacing="1" fill="#FFFFFF">
        REPACKS
      </text>
      <!-- Subtitle badge -->
      <rect x="0" y="54" width="258" height="16" rx="5" fill="rgba(236, 72, 153, 0.22)" stroke="rgba(236, 72, 153, 0.45)" stroke-width="1" />
      <text x="129" y="66" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="9" font-weight="800" letter-spacing="1.5" fill="#F472B6" text-anchor="middle">
        OFFICIAL REPACKS SITE
      </text>
    </g>
  </svg>`;

  fs.writeFileSync('scratch/fitgirl_tight.svg', svgWithAvatar);

  const finalBuf = Buffer.from(svgWithAvatar);
  await sharp(finalBuf, { density: 300 })
    .trim({ threshold: 5 })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/fitgirl_repacks_site.png');

  await sharp(finalBuf, { density: 300 })
    .trim({ threshold: 5 })
    .webp({ quality: 95 })
    .toFile('public/logos/fitgirl_repacks_site.webp');

  console.log('FitGirl tight logo saved successfully');
}

buildTightFitgirl();
