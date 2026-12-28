const fs = require('fs');
const html = fs.readFileSync('scratch/dramaplanets.html', 'utf8');

const imgs = [];
const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
let m;
while ((m = imgRegex.exec(html)) !== null) {
  imgs.push(m[1]);
}
console.log('Images:', imgs.slice(0, 10));

const favs = [];
const linkRegex = /<link[^>]+href=["']([^"']+)["']/gi;
while ((m = linkRegex.exec(html)) !== null) {
  favs.push(m[1]);
}
console.log('Links:', favs.slice(0, 10));
