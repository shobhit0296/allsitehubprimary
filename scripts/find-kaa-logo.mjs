import https from 'https';

https.get('https://kaa.lt/', { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    const scripts = [];
    const r = /src="(\/_nuxt\/[^"]+\.js)"/g;
    let m;
    while ((m = r.exec(d)) !== null) scripts.push(m[1]);
    console.log('Nuxt scripts on kaa.lt:', scripts);

    if (scripts.length > 0) {
      // Fetch the first app script
      const appScript = scripts.find(s => s.includes('app')) || scripts[0];
      https.get('https://kaa.lt' + appScript, { headers: { 'User-Agent': 'Mozilla/5.0' } }, sRes => {
        let sd = '';
        sRes.on('data', c => { if (sd.length < 5000000) sd += c; });
        sRes.on('end', () => {
          const imgMatches = [];
          const ir = /["']([^"']+\.(?:png|svg|webp|jpg))["']/g;
          let im;
          while ((im = ir.exec(sd)) !== null) {
            if (im[1].includes('logo') || im[1].includes('brand') || im[1].includes('icon') || im[1].includes('kaa')) {
              imgMatches.push(im[1]);
            }
          }
          console.log('Matching image paths in script:', imgMatches);
        });
      });
    }
  });
});
