import https from 'https';

const bundles = [
  '/_nuxt/fc0ae64.js',
  '/_nuxt/3f566d7.js',
  '/_nuxt/035d52b.js',
  '/_nuxt/ec0316b.js',
  '/_nuxt/02629ac.js',
  '/_nuxt/9315c5c.js',
  '/_nuxt/afcd21b.js'
];

for (const b of bundles) {
  https.get('https://kaa.lt' + b, res => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
      const reg = /"([^"]+\.(?:png|svg|webp|ico))"/gi;
      let m;
      while ((m = reg.exec(d)) !== null) {
        console.log(b, '->', m[1]);
      }
    });
  });
}
