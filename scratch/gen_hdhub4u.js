const sharp = require('sharp');

async function buildHDHub4U() {
  // Trim margins and scale up slightly if needed
  const trimmedBuf = await sharp('scratch/hdhub4u_official.webp')
    .trim({ threshold: 5 })
    .toBuffer();

  const meta = await sharp(trimmedBuf).metadata();
  console.log('HDHub4U trimmed size:', meta.width, 'x', meta.height);

  // Resize to high density (e.g. 520px wide) with lanczos3
  await sharp(trimmedBuf)
    .resize({ width: 520, fit: 'inside', kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/hdhub4u_bi.png');

  await sharp(trimmedBuf)
    .resize({ width: 520, fit: 'inside', kernel: 'lanczos3' })
    .webp({ quality: 95 })
    .toFile('public/logos/hdhub4u_bi.webp');

  console.log('HDHub4U generated successfully');
}

buildHDHub4U();
