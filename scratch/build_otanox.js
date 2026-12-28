const sharp = require('sharp');
const fs = require('fs');

async function buildOtanox() {
  const emblemBase64 = fs.readFileSync('scratch/otanox_emblem_transparent.png').toString('base64');
  const emblemDataUri = `data:image/png;base64,${emblemBase64}`;

  // Dimensions: 240 width, 56 height
  // The emblem is circular, positioned at (4, 4), size 48x48
  // Text starts at x=60, baseline y=39
  const otanoxSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 56" width="480" height="112">
    <!-- Emblem -->
    <image href="${emblemDataUri}" x="4" y="4" width="48" height="48" preserveAspectRatio="xMidYMid meet" />

    <!-- Typography: OTANOX -->
    <!-- Bold techno italic sans matching the official navbar logo -->
    <text x="62" y="39" 
          font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Montserrat', 'Impact', sans-serif" 
          font-weight="900" 
          font-style="italic" 
          font-size="33" 
          letter-spacing="0.5">
      <tspan fill="#FFFFFF">OTANO</tspan><tspan fill="#FF6B00">X</tspan>
    </text>
  </svg>
  `;

  fs.writeFileSync('public/logos/otanox_online.svg', otanoxSvg.trim());

  await sharp(Buffer.from(otanoxSvg))
    .png({ compressionLevel: 9 })
    .toFile('public/logos/otanox_online.png');

  await sharp(Buffer.from(otanoxSvg))
    .webp({ quality: 95 })
    .toFile('public/logos/otanox_online.webp');

  // Square icon for SiteIcon
  await sharp('scratch/otanox_emblem_transparent.png')
    .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile('public/logos/otanox_online_icon.png');

  console.log('Saved public/logos/otanox_online.png, .webp, and _icon.png');

  // Test composite on dark card background #15151e
  const bg = {
    create: {
      width: 400,
      height: 120,
      channels: 4,
      background: { r: 21, g: 21, b: 30, alpha: 1 },
    }
  };

  const logoBuf = await sharp('public/logos/otanox_online.png')
    .resize({ height: 46, fit: 'contain' })
    .toBuffer();

  await sharp(bg)
    .composite([{ input: logoBuf, gravity: 'center' }])
    .png()
    .toFile('scratch/dark_preview_otanox.png');

  console.log('Saved scratch/dark_preview_otanox.png');
}

buildOtanox().catch(console.error);
