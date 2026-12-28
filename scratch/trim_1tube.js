const sharp = require('sharp');

async function process1Tube() {
  const input = 'public/logos/1tube_org.png';
  
  // Trim transparent borders
  await sharp(input)
    .trim()
    .png({ compressionLevel: 9 })
    .toFile('public/logos/1tube_org.png.trimmed');

  // Overwrite png
  const fs = require('fs');
  fs.copyFileSync('public/logos/1tube_org.png.trimmed', 'public/logos/1tube_org.png');
  fs.unlinkSync('public/logos/1tube_org.png.trimmed');

  // Convert to lossless webp
  await sharp('public/logos/1tube_org.png')
    .webp({ lossless: true, quality: 100 })
    .toFile('public/logos/1tube_org.webp');

  console.log('1tube logo trimmed and saved as PNG & WebP!');
}

process1Tube().catch(err => {
  console.error(err);
  process.exit(1);
});
