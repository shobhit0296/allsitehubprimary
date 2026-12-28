const sharp = require('sharp');

async function renderCardPreview() {
  const cardWidth = 320;
  const cardHeight = 160;

  // ComicK logo scaled to height ~54px
  const logo = await sharp('public/logos/comick_dev.png')
    .resize({ height: 54 })
    .toBuffer();

  const logoMeta = await sharp(logo).metadata();

  const left = Math.round((cardWidth - logoMeta.width) / 2);
  const top = Math.round((cardHeight - logoMeta.height) / 2);

  console.log(`Logo rendered at width ${logoMeta.width}x${logoMeta.height}`);
  console.log(`Card dimensions: ${cardWidth}x${cardHeight}. Centered coordinates: left=${left}, top=${top}`);

  const cardSvg = Buffer.from(`
    <svg width="${cardWidth}" height="${cardHeight}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" rx="16" fill="#15151e" stroke="#252536" stroke-width="1.5"/>
    </svg>
  `);

  await sharp(cardSvg)
    .composite([{ input: logo, top, left }])
    .png()
    .toFile('scratch/preview_comick_centered.png');

  console.log('Preview saved to scratch/preview_comick_centered.png');
}

renderCardPreview();
