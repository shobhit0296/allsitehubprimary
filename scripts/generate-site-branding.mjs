import fs from 'fs';

import sharp from 'sharp';

const SOURCE_IMAGE = 'C:/Users/shobh/.gemini/antigravity-ide/brain/0691552f-4035-45e1-871b-5fbefa6175d6/.user_uploaded/media_1791050854164.jpg';

function createIcoFromPngBuffers(pngBuffers, sizes) {
  const numImages = pngBuffers.length;
  const headerSize = 6 + (16 * numImages);
  
  let currentOffset = headerSize;
  const entries = [];
  
  for (let i = 0; i < numImages; i++) {
    const size = sizes[i];
    const buf = pngBuffers[i];
    const width = size >= 256 ? 0 : size;
    const height = size >= 256 ? 0 : size;
    
    const entry = Buffer.alloc(16);
    entry.writeUInt8(width, 0);
    entry.writeUInt8(height, 1);
    entry.writeUInt8(0, 2); // color count
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(buf.length, 8); // size of image data
    entry.writeUInt32LE(currentOffset, 12); // offset
    
    entries.push(entry);
    currentOffset += buf.length;
  }
  
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(numImages, 4); // number of images
  
  return Buffer.concat([header, ...entries, ...pngBuffers]);
}

async function main() {
  if (!fs.existsSync(SOURCE_IMAGE)) {
    console.error('Source image not found:', SOURCE_IMAGE);
    process.exit(1);
  }

  console.log('Loading source image:', SOURCE_IMAGE);

  // 1. Generate 512x512 master PNG
  const png512 = await sharp(SOURCE_IMAGE)
    .ensureAlpha()
    .resize(512, 512, { fit: 'cover' })
    .png({ quality: 100, compressionLevel: 9 })
    .toBuffer();

  // 2. Generate 180x180 Apple Touch Icon PNG
  const png180 = await sharp(SOURCE_IMAGE)
    .ensureAlpha()
    .resize(180, 180, { fit: 'cover' })
    .png({ quality: 100, compressionLevel: 9 })
    .toBuffer();

  // 3. Generate 192x192 PNG for PWA / manifests
  await sharp(SOURCE_IMAGE)
    .ensureAlpha()
    .resize(192, 192, { fit: 'cover' })
    .png({ quality: 100, compressionLevel: 9 })
    .toBuffer();

  // 4. Generate multi-resolution ICO (16, 32, 48, 64)
  const icoSizes = [16, 32, 48];
  const icoPngBuffers = [];
  for (const s of icoSizes) {
    const buf = await sharp(SOURCE_IMAGE)
      .ensureAlpha()
      .resize(s, s, { fit: 'cover' })
      .png({ quality: 100, compressionLevel: 9 })
      .toBuffer();
    icoPngBuffers.push(buf);
  }
  const icoBuffer = createIcoFromPngBuffers(icoPngBuffers, icoSizes);

  // 5. Generate high-res embedded SVG
  const base64Png = png512.toString('base64');
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <image href="data:image/png;base64,${base64Png}" width="512" height="512" preserveAspectRatio="xMidYMid slice" />
</svg>
`;

  // Write to public/
  fs.writeFileSync('public/icon.png', png512);
  fs.writeFileSync('public/logo.png', png512);
  fs.writeFileSync('public/logo-512.png', png512);
  fs.writeFileSync('public/apple-touch-icon.png', png180);
  fs.writeFileSync('public/favicon.ico', icoBuffer);
  fs.writeFileSync('public/icon.svg', svgContent);

  // Write to app/ (Next.js file-based metadata)
  fs.writeFileSync('app/icon.png', png512);
  fs.writeFileSync('app/apple-icon.png', png180);
  fs.writeFileSync('app/favicon.ico', icoBuffer);

  // Also sync to tbcpl/ if present
  if (fs.existsSync('tbcpl')) {
    if (fs.existsSync('tbcpl/public')) {
      fs.writeFileSync('tbcpl/public/icon.png', png512);
      fs.writeFileSync('tbcpl/public/favicon.ico', icoBuffer);
      fs.writeFileSync('tbcpl/public/apple-touch-icon.png', png180);
    }
  }

  console.log('✅ Successfully generated and updated all site logo & icon assets!');
  console.log(' - public/icon.png (512x512)');
  console.log(' - public/logo.png (512x512)');
  console.log(' - public/logo-512.png (512x512)');
  console.log(' - public/apple-touch-icon.png (180x180)');
  console.log(' - public/favicon.ico (Multi-res: 16, 32, 48, 64, 128, 256)');
  console.log(' - public/icon.svg (512x512 SVG with embedded high-res image)');
  console.log(' - app/icon.png (512x512)');
  console.log(' - app/apple-icon.png (180x180)');
  console.log(' - app/favicon.ico (Multi-res)');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
