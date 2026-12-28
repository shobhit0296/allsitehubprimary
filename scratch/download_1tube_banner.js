const https = require('https');
const fs = require('fs');

const url = 'https://www.1tube.org/banner/black_theme.png';
const dest = 'public/logos/1tube_org_banner_raw.png';

const file = fs.createWriteStream(dest);

https.get(url, {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  }
}, res => {
  console.log('Status code:', res.statusCode);
  console.log('Content-Type:', res.headers['content-type']);
  console.log('Content-Length:', res.headers['content-length']);

  if (res.statusCode === 200) {
    res.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log('Downloaded successfully! File size:', fs.statSync(dest).size);
    });
  } else {
    console.error('Failed to download, status:', res.statusCode);
    process.exit(1);
  }
}).on('error', err => {
  console.error('Download error:', err.message);
  process.exit(1);
});
