import https from 'https';

async function fetchPage(url) {
  return new Promise((resolve) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
      },
      timeout: 8000
    }, res => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, data }));
    }).on('error', e => resolve({ error: e.message }));
  });
}

async function main() {
  console.log('=== Inspecting ENMA (enma.lol) ===');
  const enma = await fetchPage('https://www.enma.lol/home');
  if (enma.data) {
    const images = [];
    const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
    let m;
    while ((m = imgRegex.exec(enma.data)) !== null) images.push(m[1]);
    console.log('ENMA Images:', images);

    const icons = [];
    const iconRegex = /<link[^>]+(?:href)=["']([^"']+)["'][^>]*>/gi;
    while ((m = iconRegex.exec(enma.data)) !== null) icons.push(m[1]);
    console.log('ENMA Links:', icons);
  } else {
    console.log('ENMA error or empty:', enma);
  }

  console.log('\n=== Inspecting FLIXANI (flixani.studio) ===');
  const flixani = await fetchPage('https://flixani.studio/');
  if (flixani.data) {
    const images = [];
    const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
    let m;
    while ((m = imgRegex.exec(flixani.data)) !== null) images.push(m[1]);
    console.log('FLIXANI Images:', images);

    const icons = [];
    const iconRegex = /<link[^>]+(?:href)=["']([^"']+)["'][^>]*>/gi;
    while ((m = iconRegex.exec(flixani.data)) !== null) icons.push(m[1]);
    console.log('FLIXANI Links:', icons);
  } else {
    console.log('FLIXANI error or empty:', flixani);
  }
}

main().catch(console.error);
