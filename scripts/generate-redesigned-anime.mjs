import sharp from 'sharp';
import fs from 'fs';

// ── 1. AniShows Redesign (480 x 130) ──
const anishowsSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 130" width="480" height="130">
  <defs>
    <linearGradient id="aniCoral" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff416c"/>
      <stop offset="100%" stop-color="#ff4b2b"/>
    </linearGradient>
    <linearGradient id="aniViolet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#a855f7"/>
      <stop offset="100%" stop-color="#ec4899"/>
    </linearGradient>
    <filter id="aniGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#ff416c" flood-opacity="0.45"/>
    </filter>
  </defs>

  <g transform="translate(35, 15)">
    <!-- Anime Torii / Play Mask Icon -->
    <g transform="translate(0, 5)">
      <!-- Outer rounded badge -->
      <rect x="0" y="0" width="90" height="90" rx="26" fill="#141724" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
      <rect x="0" y="0" width="90" height="90" rx="26" fill="url(#aniCoral)" opacity="0.12"/>
      
      <!-- Torii Gate / Stylized A Icon in Neon Coral -->
      <!-- Top curved bar -->
      <path d="M 16 28 C 30 22, 60 22, 74 28" stroke="url(#aniCoral)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#aniGlow)"/>
      <!-- Cross bar -->
      <line x1="22" y1="38" x2="68" y2="38" stroke="url(#aniCoral)" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Two vertical pillars angled -->
      <line x1="30" y1="30" x2="26" y2="72" stroke="white" stroke-width="5" stroke-linecap="round"/>
      <line x1="60" y1="30" x2="64" y2="72" stroke="white" stroke-width="5" stroke-linecap="round"/>
      <!-- Inner Play Arrow -->
      <polygon points="41,47 54,55 41,63" fill="url(#aniCoral)" filter="url(#aniGlow)"/>
    </g>

    <!-- Typography -->
    <!-- "ANI" in bold crisp white -->
    <text x="110" y="66" font-family="system-ui, -apple-system, 'Sora', sans-serif" font-size="52" font-weight="900" fill="#ffffff" letter-spacing="-0.02em">ANI</text>
    <!-- "SHOWS" in vivid coral gradient with subtle glow -->
    <text x="210" y="66" font-family="system-ui, -apple-system, 'Sora', sans-serif" font-size="52" font-weight="900" fill="url(#aniCoral)" letter-spacing="-0.02em" filter="url(#aniGlow)">SHOWS</text>
    
    <!-- Subtitle pill: "HD ANIME STREAMING" -->
    <g transform="translate(112, 76)">
      <rect x="0" y="0" width="168" height="18" rx="5" fill="rgba(255, 65, 108, 0.14)" stroke="rgba(255, 65, 108, 0.3)" stroke-width="1"/>
      <text x="84" y="13" font-family="system-ui, sans-serif" font-size="9.5" font-weight="800" fill="#ff758c" letter-spacing="0.14em" text-anchor="middle">ANIME STREAMING</text>
    </g>
  </g>
</svg>
`;

// ── 2. Anime TV Redesign (480 x 130) ──
const animetvSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 130" width="480" height="130">
  <defs>
    <linearGradient id="rubyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff2e55"/>
      <stop offset="50%" stop-color="#e60039"/>
      <stop offset="100%" stop-color="#990022"/>
    </linearGradient>
    <filter id="tvGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#ff2e55" flood-opacity="0.45"/>
    </filter>
  </defs>

  <g transform="translate(30, 15)">
    <!-- Ruby TV Icon Screen -->
    <g transform="translate(0, 5)">
      <!-- TV Screen Outer -->
      <rect x="0" y="0" width="90" height="90" rx="24" fill="#0d101a" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
      <rect x="4" y="4" width="82" height="82" rx="20" fill="url(#rubyGrad)" opacity="0.2"/>
      <!-- Inner TV Display frame -->
      <rect x="12" y="14" width="66" height="52" rx="12" fill="url(#rubyGrad)" filter="url(#tvGlow)"/>
      <!-- Play Triangle -->
      <polygon points="39,29 55,40 39,51" fill="#ffffff"/>
      <!-- TV Stand Legs -->
      <line x1="28" y1="74" x2="22" y2="82" stroke="white" stroke-width="3" stroke-linecap="round"/>
      <line x1="62" y1="74" x2="68" y2="82" stroke="white" stroke-width="3" stroke-linecap="round"/>
      <!-- Twin Antennas -->
      <line x1="34" y1="14" x2="24" y2="2" stroke="#ff2e55" stroke-width="3" stroke-linecap="round"/>
      <line x1="56" y1="14" x2="66" y2="2" stroke="#ff2e55" stroke-width="3" stroke-linecap="round"/>
      <circle cx="23" cy="2" r="2.5" fill="#ffffff"/>
      <circle cx="67" cy="2" r="2.5" fill="#ffffff"/>
    </g>

    <!-- Typography: "ANIME TV" + "PLUS" -->
    <!-- "ANIME" in white -->
    <text x="110" y="66" font-family="system-ui, -apple-system, 'Sora', sans-serif" font-size="50" font-weight="900" fill="#ffffff" letter-spacing="-0.02em">ANIME</text>
    <!-- "TV" in ruby gradient -->
    <text x="290" y="66" font-family="system-ui, -apple-system, 'Sora', sans-serif" font-size="50" font-weight="900" fill="url(#rubyGrad)" filter="url(#tvGlow)">TV</text>
    
    <!-- "PLUS" Pill Badge -->
    <g transform="translate(372, 34)">
      <rect x="0" y="0" width="46" height="24" rx="7" fill="url(#rubyGrad)" filter="url(#tvGlow)"/>
      <text x="23" y="16.5" font-family="system-ui, sans-serif" font-size="11" font-weight="900" fill="#ffffff" letter-spacing="0.08em" text-anchor="middle">PLUS</text>
    </g>

    <!-- Subtitle -->
    <text x="112" y="90" font-family="system-ui, sans-serif" font-size="10" font-weight="800" fill="rgba(255,255,255,0.4)" letter-spacing="0.22em">FREE HD STREAMING</text>
  </g>
</svg>
`;

// ── 3. KAA (KickAssAnime) Centered Redesign (480 x 130) ──
const kaaCenteredSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 130" width="480" height="130">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff59d"/>
      <stop offset="45%" stop-color="#fdd835"/>
      <stop offset="100%" stop-color="#f57f17"/>
    </linearGradient>
    <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#fdd835" flood-opacity="0.45"/>
    </filter>
  </defs>

  <!-- Perfectly Centered Group (width ~350px, centered in 480 => translate(65, 18)) -->
  <g transform="translate(65, 18)">
    <!-- Golden Shield Crest Emblem (left side of lockup) -->
    <g transform="translate(0, 0)">
      <!-- Outer glow ring -->
      <circle cx="48" cy="48" r="46" fill="url(#goldGrad)" filter="url(#goldGlow)"/>
      <circle cx="48" cy="48" r="40" fill="#0f1118"/>
      <circle cx="48" cy="48" r="35" fill="url(#goldGrad)"/>

      <!-- Dark Visor / Mask shape -->
      <path d="M 27 34 C 27 28, 69 28, 69 34 C 69 48, 60 62, 48 66 C 36 62, 27 48, 27 34 Z" fill="#0f1118"/>
      <!-- Angled golden eye slits -->
      <polygon points="33,38 44,43 43,47 32,42" fill="url(#goldGrad)"/>
      <polygon points="63,38 52,43 53,47 64,42" fill="url(#goldGrad)"/>
      <!-- Ventilator line -->
      <line x1="42" y1="56" x2="54" y2="56" stroke="url(#goldGrad)" stroke-width="3" stroke-linecap="round"/>
    </g>

    <!-- Typography: KAA + KICKASSANIME -->
    <!-- "KAA" in bold gold -->
    <text x="114" y="60" font-family="system-ui, -apple-system, 'Sora', sans-serif" font-size="64" font-weight="900" fill="url(#goldGrad)" letter-spacing="0.03em" filter="url(#goldGlow)">KAA</text>
    
    <!-- Subtitle: "KICKASSANIME" -->
    <g transform="translate(116, 70)">
      <rect x="0" y="0" width="180" height="18" rx="5" fill="rgba(253, 216, 53, 0.12)" stroke="rgba(253, 216, 53, 0.28)" stroke-width="1"/>
      <text x="90" y="13" font-family="system-ui, sans-serif" font-size="10.5" font-weight="900" fill="#fdd835" letter-spacing="0.18em" text-anchor="middle">KICKASSANIME</text>
    </g>
  </g>
</svg>
`;

async function main() {
  // 1. Write AniShows
  fs.writeFileSync('public/logos/anishows_org.svg', anishowsSvg);
  const anishowsPng = await sharp(Buffer.from(anishowsSvg)).png({ quality: 100 }).toBuffer();
  fs.writeFileSync('public/logos/anishows_org.png', anishowsPng);
  console.log('✅ Generated public/logos/anishows_org.png');

  // 2. Write Anime TV
  fs.writeFileSync('public/logos/animetvplus_xyz.svg', animetvSvg);
  const animetvPng = await sharp(Buffer.from(animetvSvg)).png({ quality: 100 }).toBuffer();
  fs.writeFileSync('public/logos/animetvplus_xyz.png', animetvPng);
  console.log('✅ Generated public/logos/animetvplus_xyz.png');

  // 3. Write KAA Centered
  fs.writeFileSync('public/logos/kaa_lt.svg', kaaCenteredSvg);
  const kaaPng = await sharp(Buffer.from(kaaCenteredSvg)).png({ quality: 100 }).toBuffer();
  fs.writeFileSync('public/logos/kaa_lt.png', kaaPng);
  console.log('✅ Generated public/logos/kaa_lt.png (Centered)');

  // Sync to tbcpl/ if present
  if (fs.existsSync('tbcpl/public/logos')) {
    fs.writeFileSync('tbcpl/public/logos/anishows_org.png', anishowsPng);
    fs.writeFileSync('tbcpl/public/logos/animetvplus_xyz.png', animetvPng);
    fs.writeFileSync('tbcpl/public/logos/kaa_lt.png', kaaPng);
    console.log('✅ Synced to tbcpl/public/logos/');
  }
}

main().catch(console.error);
