const sharp = require('sharp');

async function extractUnicorn() {
  const { data, info } = await sharp('scratch/comick_512.png')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const channels = info.channels; // 3 or 4

  // Sample top-left corner blue color
  const bgR = data[0];
  const bgG = data[1];
  const bgB = data[2];
  console.log(`Background sampled color: rgb(${bgR}, ${bgG}, ${bgB})`);

  // Create RGBA buffer
  const out = Buffer.alloc(width * height * 4);

  // We can do a flood fill from (0,0) or color distance threshold
  // Since the background is uniform blue and the character has black outlines and pastel colors,
  // let's check distance to bg color.
  for (let i = 0; i < width * height; i++) {
    const r = data[i * channels];
    const g = data[i * channels + 1];
    const b = data[i * channels + 2];

    const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);

    if (dist < 15) {
      // Background
      out[i * 4] = 0;
      out[i * 4 + 1] = 0;
      out[i * 4 + 2] = 0;
      out[i * 4 + 3] = 0;
    } else if (dist < 35) {
      // Edge anti-aliasing transition
      const alpha = Math.min(255, Math.max(0, Math.round(((dist - 15) / 20) * 255)));
      out[i * 4] = r;
      out[i * 4 + 1] = g;
      out[i * 4 + 2] = b;
      out[i * 4 + 3] = alpha;
    } else {
      out[i * 4] = r;
      out[i * 4 + 1] = g;
      out[i * 4 + 2] = b;
      out[i * 4 + 3] = 255;
    }
  }

  await sharp(out, { raw: { width, height, channels: 4 } })
    .trim({ threshold: 5 })
    .toFile('scratch/unicorn_transparent.png');

  const meta = await sharp('scratch/unicorn_transparent.png').metadata();
  console.log(`Saved transparent unicorn: ${meta.width}x${meta.height}`);
}

extractUnicorn().catch(console.error);
