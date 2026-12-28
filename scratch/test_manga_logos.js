
const fs = require('fs');

const sites = JSON.parse(fs.readFileSync('scratch/tbcpl_manga_sites.json', 'utf8'));

// Filter out the ones we already have
const currentDomains = ['mangaball.net', 'mangaball.com', 'comick.dev', 'qtoon.org', 'weebcentral.com', 'kingofshojo.com', 'webtoons.com', 'anireads.cc'];
const newSites = sites.filter(s => !currentDomains.some(d => s.domain.includes(d) || d.includes(s.domain)));

console.log('New manga candidates count:', newSites.length);
console.log(newSites.map(s => ({ name: s.title, domain: s.domain, img: s.img })));
