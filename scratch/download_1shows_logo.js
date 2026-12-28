const fs = require('fs');

async function download1ShowsLogo() {
  const url = 'https://www.1shows.org/logo/1shows.png';
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    console.log(url, 'status:', res.status, 'content-type:', res.headers.get('content-type'));
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync('scratch/1shows_official_logo.png', buf);
      console.log('Saved scratch/1shows_official_logo.png, size:', buf.length);
    }
  } catch (e) {
    console.error(e);
  }
}
download1ShowsLogo();
