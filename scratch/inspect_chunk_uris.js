const fs = require('fs');

async function inspectChunk() {
  const url = 'https://www.1shows.org/_next/static/chunks/283c928c-6f0e2c6e0322a48d.js';
  const res = await fetch(url);
  const text = await res.text();
  console.log('Chunk length:', text.length);

  const re = /data:image\/[^\"']+/g;
  let m;
  let i = 0;
  while ((m = re.exec(text)) !== null) {
    console.log(`URI ${i++}:`, m[0].slice(0, 80));
    // Check if it's png or webp
    if (m[0].startsWith('data:image/png;base64,') || m[0].startsWith('data:image/webp;base64,')) {
      const b64 = m[0].split(',')[1];
      const buf = Buffer.from(b64, 'base64');
      fs.writeFileSync(`scratch/data_uri_${i}.png`, buf);
      console.log(`  Saved scratch/data_uri_${i}.png, size: ${buf.length}`);
    }
  }
}
inspectChunk();
