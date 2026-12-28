const sharp = require('sharp');
const fs = require('fs');

async function buildLogos() {
  // ─── 1. COMICK ───────────────────────────────────────────────────────────────
  console.log('Building ComicK logo...');
  const unicornBase64 = fs.readFileSync('scratch/unicorn_transparent.png').toString('base64');
  const unicornDataUri = `data:image/png;base64,${unicornBase64}`;

  // SVG dimensions: width 230, height 58
  const comickSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 58" width="460" height="116">
    <!-- Flying Unicorn Mascot -->
    <image href="${unicornDataUri}" x="4" y="2" width="46" height="54" preserveAspectRatio="xMidYMid meet" />

    <!-- Typography: ComicK + The Tracker -->
    <text x="56" y="32" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Quicksand', 'Comfortaa', 'Inter', sans-serif" font-size="29" font-weight="800" fill="#FFFFFF" letter-spacing="-0.3">
      ComicK
    </text>
    <text x="57" y="47" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', sans-serif" font-size="13" font-weight="600" fill="#8FA0B8" letter-spacing="0.2">
      The Tracker
    </text>
  </svg>
  `;

  fs.writeFileSync('public/logos/comick_dev.svg', comickSvg.trim());

  await sharp(Buffer.from(comickSvg))
    .png({ compressionLevel: 9 })
    .toFile('public/logos/comick_dev.png');

  await sharp(Buffer.from(comickSvg))
    .webp({ quality: 95 })
    .toFile('public/logos/comick_dev.webp');

  // ComicK square icon for SiteIcon
  await sharp('scratch/unicorn_transparent.png')
    .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile('public/logos/comick_dev_icon.png');

  console.log('ComicK assets built successfully.');

  // ─── 2. PUBLIC IPTV ──────────────────────────────────────────────────────────
  console.log('Building Public IPTV logo...');
  // Official paths from viewBox 280 132 90 90
  const publicIptvSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 56" width="480" height="112">
    <!-- Icon scaled into 46x46 at (5, 5) -->
    <g transform="translate(5, 5)">
      <!-- viewBox 280 132 90 90 scaled down: 46 / 90 = 0.51111 -->
      <g transform="scale(0.51111) translate(-280, -132)">
        <path fill="#BD10E0" d="M 314.792969 188.316406 C 314.765625 183.289062 314.722656 175.0625 314.703125 170.039062 C 314.675781 165.011719 318.4375 162.9375 322.730469 165.429688 C 327.03125 167.921875 334.191406 172 338.492188 174.484375 C 342.785156 176.976562 342.875 181.085938 338.605469 183.625 C 334.332031 186.160156 327.113281 190.308594 322.839844 192.847656 C 318.570312 195.382812 314.816406 193.347656 314.792969 188.316406 Z" fill-opacity="1" />
        <path fill="#8CC640" d="M 305.746094 175.425781 C 306.039062 157.730469 310.59375 149.449219 316.269531 145.445312 C 319.441406 143.652344 322.046875 143.316406 324.480469 143.257812 C 326.277344 143.214844 328 143.367188 329.664062 143.664062 C 334.941406 144.335938 346.53125 147.824219 357.566406 158.007812 C 351.703125 143.027344 333.824219 132.800781 317.441406 135.183594 C 304.851562 137.011719 293.925781 147.328125 292.867188 169.835938 C 291.960938 189.140625 300.523438 201.402344 307.078125 199.722656 C 306.375 190.46875 305.640625 181.726562 305.746094 175.425781 Z" fill-opacity="1" />
        <path fill="#F15B26" d="M 330.621094 197.125 C 315.191406 205.789062 305.742188 206.039062 299.425781 203.152344 C 296.277344 201.3125 294.667969 199.238281 293.394531 197.164062 C 292.449219 195.636719 291.710938 194.078125 291.136719 192.484375 C 289.054688 187.589844 286.226562 175.816406 289.460938 161.15625 C 279.480469 173.769531 279.65625 194.367188 289.96875 207.3125 C 297.894531 217.257812 312.3125 221.492188 332.28125 211.066406 C 349.417969 202.117188 355.691406 188.546875 350.929688 183.734375 C 343.304688 189.003906 336.125 194.039062 330.621094 197.125 Z" fill-opacity="1" />
        <path fill="#29AAE2" d="M 337.121094 164.800781 C 352.234375 174.003906 357.085938 182.113281 357.664062 189.039062 C 357.605469 192.6875 356.578125 195.105469 355.40625 197.234375 C 354.535156 198.808594 353.535156 200.214844 352.4375 201.503906 C 349.191406 205.714844 340.316406 213.953125 325.945312 218.316406 C 341.832031 220.828125 359.699219 210.585938 365.925781 195.242188 C 370.710938 183.460938 367.335938 168.816406 348.453125 156.519531 C 332.257812 145.972656 317.351562 147.15625 315.488281 153.664062 C 323.820312 157.738281 331.730469 161.523438 337.121094 164.800781 Z" fill-opacity="1" />
      </g>
    </g>

    <!-- Typography: Public IPTV -->
    <text x="60" y="37" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', Montserrat, sans-serif" font-size="30" font-weight="900" fill="#FFFFFF" letter-spacing="-0.2">
      Public <tspan fill="#FFFFFF">IPTV</tspan>
    </text>
  </svg>
  `;

  fs.writeFileSync('public/logos/publiciptv_com.svg', publicIptvSvg.trim());

  await sharp(Buffer.from(publicIptvSvg))
    .png({ compressionLevel: 9 })
    .toFile('public/logos/publiciptv_com.png');

  await sharp(Buffer.from(publicIptvSvg))
    .webp({ quality: 95 })
    .toFile('public/logos/publiciptv_com.webp');

  // Square icon for Public IPTV
  const publicIptvIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="280 132 90 90" width="128" height="128">
    <path fill="#BD10E0" d="M 314.792969 188.316406 C 314.765625 183.289062 314.722656 175.0625 314.703125 170.039062 C 314.675781 165.011719 318.4375 162.9375 322.730469 165.429688 C 327.03125 167.921875 334.191406 172 338.492188 174.484375 C 342.785156 176.976562 342.875 181.085938 338.605469 183.625 C 334.332031 186.160156 327.113281 190.308594 322.839844 192.847656 C 318.570312 195.382812 314.816406 193.347656 314.792969 188.316406 Z" fill-opacity="1" />
    <path fill="#8CC640" d="M 305.746094 175.425781 C 306.039062 157.730469 310.59375 149.449219 316.269531 145.445312 C 319.441406 143.652344 322.046875 143.316406 324.480469 143.257812 C 326.277344 143.214844 328 143.367188 329.664062 143.664062 C 334.941406 144.335938 346.53125 147.824219 357.566406 158.007812 C 351.703125 143.027344 333.824219 132.800781 317.441406 135.183594 C 304.851562 137.011719 293.925781 147.328125 292.867188 169.835938 C 291.960938 189.140625 300.523438 201.402344 307.078125 199.722656 C 306.375 190.46875 305.640625 181.726562 305.746094 175.425781 Z" fill-opacity="1" />
    <path fill="#F15B26" d="M 330.621094 197.125 C 315.191406 205.789062 305.742188 206.039062 299.425781 203.152344 C 296.277344 201.3125 294.667969 199.238281 293.394531 197.164062 C 292.449219 195.636719 291.710938 194.078125 291.136719 192.484375 C 289.054688 187.589844 286.226562 175.816406 289.460938 161.15625 C 279.480469 173.769531 279.65625 194.367188 289.96875 207.3125 C 297.894531 217.257812 312.3125 221.492188 332.28125 211.066406 C 349.417969 202.117188 355.691406 188.546875 350.929688 183.734375 C 343.304688 189.003906 336.125 194.039062 330.621094 197.125 Z" fill-opacity="1" />
    <path fill="#29AAE2" d="M 337.121094 164.800781 C 352.234375 174.003906 357.085938 182.113281 357.664062 189.039062 C 357.605469 192.6875 356.578125 195.105469 355.40625 197.234375 C 354.535156 198.808594 353.535156 200.214844 352.4375 201.503906 C 349.191406 205.714844 340.316406 213.953125 325.945312 218.316406 C 341.832031 220.828125 359.699219 210.585938 365.925781 195.242188 C 370.710938 183.460938 367.335938 168.816406 348.453125 156.519531 C 332.257812 145.972656 317.351562 147.15625 315.488281 153.664062 C 323.820312 157.738281 331.730469 161.523438 337.121094 164.800781 Z" fill-opacity="1" />
  </svg>
  `;

  await sharp(Buffer.from(publicIptvIconSvg))
    .png({ compressionLevel: 9 })
    .toFile('public/logos/publiciptv_com_icon.png');

  console.log('Public IPTV assets built successfully.');

  // ─── 3. FAMELACK ─────────────────────────────────────────────────────────────
  console.log('Building Famelack logo...');
  // Extract the clean "fl" from scratch/famelack_192.png
  // It is a dark squircle with white "fl".
  // Let's create a gorgeous, high-end vector logo for Famelack:
  // Sleek gradient squircle badge (warm amber / fire gold: #F59E0B -> #EA580C)
  // Inside: clean white "fl" typography with broadcast signal wave
  // Right side: "FAMELACK" in bold modern font + "LIVE TV & RADIO" subtitle
  const famelackSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 56" width="480" height="112">
    <defs>
      <linearGradient id="flGlow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F59E0B" />
        <stop offset="100%" stop-color="#EF4444" />
      </linearGradient>
      <linearGradient id="flBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#241B10" />
        <stop offset="100%" stop-color="#140E0A" />
      </linearGradient>
      <filter id="flDrop" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#F59E0B" flood-opacity="0.3" />
      </filter>
    </defs>

    <!-- Badge / Squircle icon at (5, 5) -->
    <g transform="translate(5, 5)" filter="url(#flDrop)">
      <!-- Outer rounded squircle with amber border -->
      <rect x="0" y="0" width="46" height="46" rx="13" fill="url(#flBg)" stroke="url(#flGlow)" stroke-width="2" />
      
      <!-- Stylized "fl" letters -->
      <!-- 'f' stem and arch -->
      <path d="M 22 13 C 18.5 13 16 15 16 18.5 L 16 35 L 20 35 L 20 25 L 24 25 L 24 21.5 L 20 21.5 L 20 18.5 C 20 17 21 16.5 22.5 16.5 L 24 16.5 L 24 13 Z" fill="#FFFFFF" />
      <rect x="13" y="21.5" width="4.5" height="3.5" fill="#FFFFFF" rx="0.5" />
      
      <!-- 'l' stem with curved bottom hook -->
      <path d="M 28 13 L 28 30 C 28 33.5 30 35 34 35 L 34.5 31.5 C 32.5 31.5 31.5 30.8 31.5 29.5 L 31.5 13 Z" fill="#F59E0B" />

      <!-- Live broadcast pulsing dot on top right corner -->
      <circle cx="39" cy="8" r="3.2" fill="#EF4444" />
      <circle cx="39" cy="8" r="5" fill="none" stroke="#EF4444" stroke-width="1" opacity="0.6" />
    </g>

    <!-- Typography: FAMELACK + Live TV & Radio -->
    <text x="60" y="31" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', Montserrat, sans-serif" font-size="25" font-weight="900" fill="#FFFFFF" letter-spacing="0.5">
      FAMELACK
    </text>
    <text x="61" y="47" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', sans-serif" font-size="11" font-weight="700" fill="#F59E0B" letter-spacing="1.6">
      LIVE TV &amp; RADIO
    </text>
  </svg>
  `;

  fs.writeFileSync('public/logos/famelack_com.svg', famelackSvg.trim());

  await sharp(Buffer.from(famelackSvg))
    .png({ compressionLevel: 9 })
    .toFile('public/logos/famelack_com.png');

  await sharp(Buffer.from(famelackSvg))
    .webp({ quality: 95 })
    .toFile('public/logos/famelack_com.webp');

  // Square icon for Famelack
  const famelackIconSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 46" width="128" height="128">
    <defs>
      <linearGradient id="flGlow2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F59E0B" />
        <stop offset="100%" stop-color="#EF4444" />
      </linearGradient>
      <linearGradient id="flBg2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#241B10" />
        <stop offset="100%" stop-color="#140E0A" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="46" height="46" rx="13" fill="url(#flBg2)" stroke="url(#flGlow2)" stroke-width="2.5" />
    <path d="M 22 13 C 18.5 13 16 15 16 18.5 L 16 35 L 20 35 L 20 25 L 24 25 L 24 21.5 L 20 21.5 L 20 18.5 C 20 17 21 16.5 22.5 16.5 L 24 16.5 L 24 13 Z" fill="#FFFFFF" />
    <rect x="13" y="21.5" width="4.5" height="3.5" fill="#FFFFFF" rx="0.5" />
    <path d="M 28 13 L 28 30 C 28 33.5 30 35 34 35 L 34.5 31.5 C 32.5 31.5 31.5 30.8 31.5 29.5 L 31.5 13 Z" fill="#F59E0B" />
    <circle cx="39" cy="8" r="3.2" fill="#EF4444" />
  </svg>
  `;

  await sharp(Buffer.from(famelackIconSvg))
    .png({ compressionLevel: 9 })
    .toFile('public/logos/famelack_com_icon.png');

  console.log('Famelack assets built successfully.');
}

buildLogos().catch(console.error);
