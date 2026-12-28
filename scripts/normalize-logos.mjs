import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const LOGO_DIR = path.resolve('public/logos');

async function processAllLogos() {
  if (!fs.existsSync(LOGO_DIR)) {
    console.error('Logo directory not found:', LOGO_DIR);
    return;
  }

  const files = fs.readdirSync(LOGO_DIR).filter(f => f.endsWith('.png'));
  console.log(`Processing ${files.length} logos in ${LOGO_DIR}...`);

  let squareCount = 0;
  let wideCount = 0;
  let errorCount = 0;

  for (const file of files) {
    const fullPath = path.join(LOGO_DIR, file);
    try {
      // 1. Trim outer transparent pixels
      const trimmed = await sharp(fullPath).trim().toBuffer({ resolveWithObject: true });
      const { width: w, height: h } = trimmed.info;
      const ratio = w / h;

      if (ratio < 1.65) {
        // Square / Icon: normalize to 256x256 canvas with 224x224 inner content
        squareCount++;
        const innerSize = 224;
        const resized = await sharp(trimmed.data)
          .resize(innerSize, innerSize, { fit: 'inside' })
          .toBuffer({ resolveWithObject: true });

        const finalImage = await sharp({
          create: {
            width: 256,
            height: 256,
            channels: 4,
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          },
        })
          .composite([{ input: resized.data, gravity: 'center' }])
          .png({ compressionLevel: 9 })
          .toBuffer();

        fs.writeFileSync(fullPath, finalImage);
      } else {
        // Wide wordmark: trim empty borders and give clean 6% breathing room
        wideCount++;
        const padY = Math.max(4, Math.round(h * 0.06));
        const padX = Math.max(6, Math.round(w * 0.06));

        const finalImage = await sharp(trimmed.data)
          .extend({
            top: padY,
            bottom: padY,
            left: padX,
            right: padX,
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .png({ compressionLevel: 9 })
          .toBuffer();

        fs.writeFileSync(fullPath, finalImage);
      }
    } catch (err) {
      errorCount++;
      console.warn(`Could not process ${file}:`, err.message);
    }
  }

  console.log(`Finished processing logos:`);
  console.log(`- Square / Icon normalized (256x256): ${squareCount}`);
  console.log(`- Wide wordmarks normalized: ${wideCount}`);
  console.log(`- Errors: ${errorCount}`);
}

processAllLogos();
