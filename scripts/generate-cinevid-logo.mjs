import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

// Exact match with user's Cinevid logo:
// CINE in pure white, VID in vibrant red (#E50914)
// Condensed geometric sans-serif (Bahnschrift / DIN / Bebas Neue)
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 84" width="360" height="84">
  <defs>
    <filter id="cinevidGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#E50914" flood-opacity="0.35" />
    </filter>
  </defs>
  <g transform="translate(180, 58)" text-anchor="middle" filter="url(#cinevidGlow)">
    <text font-family="'Bahnschrift', 'DIN Condensed', 'Bebas Neue', 'Oswald', 'Anton', 'Impact', sans-serif" 
          font-size="62" 
          font-weight="700" 
          letter-spacing="6"
          transform="scale(0.92, 1.12)">
      <tspan fill="#FFFFFF">CINE</tspan><tspan fill="#E50914">VID</tspan>
    </text>
  </g>
</svg>
`;

async function run() {
  const publicDir = path.resolve('public/logos');
  const svgPath = path.join(publicDir, 'cinevid_st.svg');
  const pngPath = path.join(publicDir, 'cinevid_st.png');
  const webpPath = path.join(publicDir, 'cinevid_st.webp');

  fs.writeFileSync(svgPath, svgContent, 'utf8');
  console.log('Wrote SVG:', svgPath);

  // Render high-res PNG (height 160)
  await sharp(Buffer.from(svgContent), { density: 300 })
    .resize({ height: 160, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ quality: 100, compressionLevel: 9 })
    .toFile(pngPath);
  console.log('Wrote PNG:', pngPath);

  // Render WebP
  await sharp(Buffer.from(svgContent), { density: 300 })
    .resize({ height: 160, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 95, lossless: true })
    .toFile(webpPath);
  console.log('Wrote WebP:', webpPath);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
