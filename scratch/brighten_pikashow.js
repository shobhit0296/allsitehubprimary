const sharp = require('sharp');


async function processLogo() {
  const inputPath = 'public/logos/pikashowtv_in.png.bak';
  const { data, info } = await sharp(inputPath).raw().toBuffer({ resolveWithObject: true });

  const buf = Buffer.from(data);
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * 4;
      const alpha = buf[idx + 3];
      if (alpha === 0) continue;

      if (x >= 85) {
        // Text "PIKASHOW" -> turn to bright, crisp white
        buf[idx] = 255;
        buf[idx + 1] = 255;
        buf[idx + 2] = 255;
      } else {
        // Icon (Pikachu head) -> enhance yellow brightness
        const r = buf[idx];
        const g = buf[idx + 1];
        const b = buf[idx + 2];
        // If it's a yellow pixel
        if (r > 120 && g > 100 && b < 120) {
          buf[idx] = 255;
          buf[idx + 1] = 222;
          buf[idx + 2] = 0;
        }
      }
    }
  }

  // Save bright PNG
  await sharp(buf, { raw: info })
    .png({ compressionLevel: 9 })
    .toFile('public/logos/pikashowtv_in.png');

  // Save bright WebP
  await sharp(buf, { raw: info })
    .webp({ lossless: true, quality: 100 })
    .toFile('public/logos/pikashowtv_in.webp');

  console.log('Successfully brightened Pikashow logo (PNG & WebP)!');
}

processLogo().catch(err => {
  console.error(err);
  process.exit(1);
});
