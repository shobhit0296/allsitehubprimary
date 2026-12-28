const fs = require('fs');

const sharp = require('sharp');

async function main() {
  const mediaPath = 'C:/Users/shobh/.gemini/antigravity-ide/brain/25c9cc45-44d8-4a7c-b63a-e7bcca2d089f/.user_uploaded/media_1792489699769.png';
  
  // 1. Process trimmed icon
  const trimmedIconBuf = await sharp(mediaPath)
    .trim({ threshold: 5 })
    .toBuffer();

  const iconBase64 = trimmedIconBuf.toString('base64');
  const iconDataUri = `data:image/png;base64,${iconBase64}`;

  // 2. Build 128x128 square icon for SiteIcon / favicon fallbacks
  await sharp(mediaPath)
    .trim({ threshold: 5 })
    .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/streamo_st_icon.png');

  console.log('Saved public/logos/streamo_st_icon.png');

  // 3. Wide Logo Vector SVG (viewBox 0 0 280 70)
  // Icon height ~54, width ~64 (natural aspect ratio is 470/395 = ~1.19)
  // Text "Streamo" aligned right
  const wideSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 70" width="560" height="140">
  <defs>
    <filter id="subtleGlow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#2563EB" flood-opacity="0.3" />
    </filter>
  </defs>
  
  <!-- Streamo Brand Icon -->
  <g filter="url(#subtleGlow)">
    <image href="${iconDataUri}" x="8" y="7" width="66" height="56" preserveAspectRatio="xMidYMid meet" />
  </g>

  <!-- Typography -->
  <g transform="translate(86, 0)">
    <text x="0" y="48" font-family="-apple-system, BlinkMacSystemFont, 'Montserrat', 'Inter', 'Segoe UI', Roboto, sans-serif" font-size="44" font-weight="800" letter-spacing="-0.03em">
      <tspan fill="#FFFFFF">Stream</tspan><tspan fill="#38BDF8">o</tspan>
    </text>
  </g>
</svg>`;

  fs.writeFileSync('public/logos/streamo_st.svg', wideSvg);
  console.log('Saved public/logos/streamo_st.svg');

  // Render to high quality, super compressed WebP (< 8KB)
  await sharp(Buffer.from(wideSvg), { density: 150 })
    .webp({ quality: 92, effort: 6 })
    .toFile('public/logos/streamo_st.webp');

  // Render to PNG (< 15KB)
  await sharp(Buffer.from(wideSvg), { density: 150 })
    .png({ compressionLevel: 9, effort: 10 })
    .toFile('public/logos/streamo_st.png');

  const webpStats = fs.statSync('public/logos/streamo_st.webp');
  const pngStats = fs.statSync('public/logos/streamo_st.png');
  const iconStats = fs.statSync('public/logos/streamo_st_icon.png');
  console.log(`Sizes: WebP=${webpStats.size}B, PNG=${pngStats.size}B, Icon=${iconStats.size}B`);
}

main().catch(console.error);
