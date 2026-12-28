const fs = require('fs');
const https = require('https');

const env = fs.readFileSync('.env.local', 'utf8');
const urlMatch = env.match(/(?:UPSTASH_REDIS_REST_URL|KV_REST_API_URL)="?([^"\r\n]+)/);
const tokenMatch = env.match(/(?:UPSTASH_REDIS_REST_TOKEN|KV_REST_API_TOKEN)="?([^"\r\n]+)/);

if (!urlMatch || !tokenMatch) {
  console.log('No redis credentials found');
  process.exit(0);
}

const redisUrl = urlMatch[1];
const redisToken = tokenMatch[1];
const dbContent = fs.readFileSync('data/db.json', 'utf8');
const parsed = JSON.parse(dbContent);

async function syncKey(key) {
  return new Promise((resolve, reject) => {
    const req = https.request(redisUrl + '/set/' + key, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + redisToken,
        'Content-Type': 'application/json'
      }
    }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => {
        console.log(`Redis [${key}] sync response:`, body);
        resolve(body);
      });
    });
    req.on('error', reject);
    req.write(JSON.stringify(parsed));
    req.end();
  });
}

(async () => {
  await syncKey('allsitehub:db');
  await syncKey('allsitehub:db:legacy');
  console.log('All Redis keys synced successfully!');
})();
