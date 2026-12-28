const fs = require('fs');
const html = fs.readFileSync('scratch/dramaplanets.html', 'utf8');
const m = html.match(/href=["'](data:image\/png;base64,[^"']+)["']/);
if (m) {
  const b64 = m[1].replace('data:image/png;base64,', '');
  fs.writeFileSync('public/logos/dramaplanets_online.png', Buffer.from(b64, 'base64'));
  console.log('Saved dramaplanets_online.png from favicon link, size:', fs.statSync('public/logos/dramaplanets_online.png').size);
} else {
  console.log('Not found');
}
