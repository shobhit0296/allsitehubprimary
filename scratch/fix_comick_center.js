const sharp = require('sharp');
const fs = require('fs');

async function fixComicK() {
  const unicornBase64 = fs.readFileSync('scratch/unicorn_transparent.png').toString('base64');
  const unicornDataUri = `data:image/png;base64,${unicornBase64}`;

  // First generate a tight SVG or generate and trim with Sharp
  // In the original, the content starts around x=3 and ends around x=168.
  // Let's create an SVG with viewBox="0 0 172 56" and width="516" height="168" (3x scale)
  const comickSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 172 56" width="516" height="168">
  <!-- Flying Unicorn Mascot -->
  <image href="${unicornDataUri}" x="2" y="1" width="48" height="54" preserveAspectRatio="xMidYMid meet" />

  <!-- Typography: ComicK + The Tracker -->
  <text x="54" y="32" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Quicksand', 'Comfortaa', 'Inter', sans-serif" font-size="31" font-weight="900" fill="#FFFFFF" letter-spacing="-0.3">
    ComicK
  </text>
  <text x="55" y="48" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', sans-serif" font-size="13.5" font-weight="600" fill="#8FA0B8" letter-spacing="0.2">
    The Tracker
  </text>
</svg>
  `.trim();

  // Render to buffer
  const initialPng = await sharp(Buffer.from(comickSvg)).png().toBuffer();

  // Trim any excess whitespace on left/right/top/bottom so content is 100% tight
  const trimmed = await sharp(initialPng).trim({ threshold: 5 }).toBuffer();

  const trimmedMeta = await sharp(trimmed).metadata();
  console.log('Trimmed size:', trimmedMeta.width, 'x', trimmedMeta.height);

  // Now add equal, balanced padding on both sides:
  // e.g. 12px horizontal padding on both left and right, and 6px top/bottom
  // This guarantees EXACT mathematical symmetry and centering!



  const finalPng = await sharp(trimmed)
    .extend({
      top: 6,
      bottom: 6,
      left: 12,
      right: 12,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .png({ compressionLevel: 9 })
    .toBuffer();

  fs.writeFileSync('public/logos/comick_dev.png', finalPng);
  await sharp(finalPng).webp({ quality: 95 }).toFile('public/logos/comick_dev.webp');

  // Also create a tight, perfectly balanced SVG
  // Convert the trimmed PNG to an SVG embedding or use exact viewBox
  // Let's check bbox of finalPng:
  const image = sharp(finalPng);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  let minX = info.width, maxX = 0, minY = info.height, maxY = 0;

  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * info.channels;
      const alpha = info.channels === 4 ? data[idx + 3] : 255;
      if (alpha > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  console.log('Final dimensions:', info.width, 'x', info.height);
  console.log(`Left padding: ${minX}`);
  console.log(`Right padding: ${info.width - 1 - maxX}`);
  console.log(`Top padding: ${minY}`);
  console.log(`Bottom padding: ${info.height - 1 - maxY}`);

  // Also save a matching standalone SVG with the exact trimmed base64 or SVG vector
  const finalPngBase64 = finalPng.toString('base64');
  const balancedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${info.width} ${info.height}" width="${info.width}" height="${info.height}">
  <image href="data:image/png;base64,${finalPngBase64}" x="0" y="0" width="${info.width}" height="${info.height}" />
</svg>`;
  fs.writeFileSync('public/logos/comick_dev.svg', balancedSvg.trim());
  console.log('Successfully written balanced comick_dev.png, .webp, and .svg!');
}

fixComicK().catch(err => {
  console.error(err);
  process.exit(1);
});
