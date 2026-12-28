const sharp = require('sharp');
const fs = require('fs');

async function optimizeLogos() {
  const list = [
    { name: 'fitgirl_repacks_site.png', maxW: 640 },
    { name: 'filmyfly_bingo.png', maxW: 640 },
    { name: 'filecr_com.png', maxW: 600 },
    { name: 'hdhub4u_bi.png', maxW: 520 }
  ];

  for (const item of list) {
    const src = 'public/logos/' + item.name;
    const buf = fs.readFileSync(src);
    const optimizedPng = await sharp(buf)
      .resize({ width: item.maxW, withoutEnlargement: true })
      .png({ compressionLevel: 9, quality: 90 })
      .toBuffer();
    fs.writeFileSync(src, optimizedPng);

    const webpSrc = src.replace('.png', '.webp');
    const optimizedWebp = await sharp(buf)
      .resize({ width: item.maxW, withoutEnlargement: true })
      .webp({ quality: 90 })
      .toBuffer();
    fs.writeFileSync(webpSrc, optimizedWebp);

    console.log(item.name, 'new size:', optimizedPng.length, 'bytes | WebP:', optimizedWebp.length, 'bytes');
  }
}

optimizeLogos();
