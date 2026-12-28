const sharp = require('sharp');
const fs = require('fs');

async function processOfficialBanner() {
  const input = 'public/logos/1tube_org_banner_raw.png';
  
  // Save trimmed PNG
  await sharp(input)
    .trim()
    .png({ compressionLevel: 9 })
    .toFile('public/logos/1tube_org.png');

  // Save trimmed WebP (high quality, lossless)
  await sharp(input)
    .trim()
    .webp({ lossless: true, quality: 100 })
    .toFile('public/logos/1tube_org.webp');

  // Clean up raw
  if (fs.existsSync('public/logos/1tube_org_banner_raw.png')) {
    fs.unlinkSync('public/logos/1tube_org_banner_raw.png');
  }

  console.log('Official 1tube banner saved successfully as 1tube_org.png and 1tube_org.webp!');
}

processOfficialBanner().catch(err => {
  console.error(err);
  process.exit(1);
});
