const https = require('https');
const fs = require('fs');

https.get('https://tbcpl.lol/', { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }, (res) => {
  let html = '';
  res.on('data', c => html += c);
  res.on('end', () => {
    fs.writeFileSync('scratch/tbcpl_live.html', html);
    console.log('Saved scratch/tbcpl_live.html, size:', html.length);
    // Find Next.js payload or JSON state if any
    const scriptMatches = html.match(/<script[^>]*>[\s\S]*?<\/script>/gi) || [];
    console.log('Script tags count:', scriptMatches.length);
    for (const s of scriptMatches) {
      if (s.includes('manga') || s.includes('Manga')) {
        console.log('Script with manga found, length:', s.length);
        fs.writeFileSync('scratch/tbcpl_manga_script.txt', s.slice(0, 5000));
      }
    }
  });
}).on('error', console.error);
