const fs = require('fs');
const html = fs.readFileSync('scratch/1shows_html.txt', 'utf8');

// Find all chunk URLs in the html
const chunkRegex = /static\/chunks\/[a-zA-Z0-9_\-\.]+\.js/g;
const chunks = Array.from(new Set(html.match(chunkRegex) || []));

async function searchChunks() {
  for (const chunk of chunks) {
    try {
      const url = `https://www.1shows.org/_next/${chunk}`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      if (res.ok) {
        const text = await res.text();
        if (text.includes('data:image') || text.includes('xmas') || text.includes('christmas') || text.includes('Santa') || text.includes('Shows') || text.includes('.png')) {
          const imgMatches = text.match(/[\"']([^\"']+\.(png|webp|svg|jpg))[\"']/g) || [];
          const dataMatches = text.match(/data:image\/[^\"']+/g) || [];
          if (imgMatches.length > 0 || dataMatches.length > 0) {
            console.log(chunk, 'found images:', imgMatches.slice(0, 5), 'data URIs:', dataMatches.length);
          }
        }
      }
    } catch (e) {
      console.error(chunk, e.message);
    }
  }
}
searchChunks();
