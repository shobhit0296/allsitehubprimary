#!/usr/bin/env node
/**
 * scripts/deploy.mjs
 * 1-Command Automated Production Deployment Pipeline
 * Usage: npm run deploy [optional commit message]
 *    or: npm run live [optional commit message]
 */

import { execSync, execFileSync } from 'child_process';
import fs from 'fs';

const customMsg = process.argv.slice(2).join(' ').trim();
const commitMsg = customMsg || `deploy: live update ${new Date().toISOString().replace('T', ' ').slice(0, 19)}`;

function run(cmd, desc, options = {}) {
  console.log(`\n\x1b[36m⚡ [${desc}] Running:\x1b[0m ${cmd}`);
  try {
    execSync(cmd, {
      stdio: 'inherit',
      cwd: process.cwd(),
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      ...options,
    });
    return true;
  } catch (err) {
    console.error(`\x1b[31m❌ Error during ${desc}\x1b[0m`);
    throw err;
  }
}

async function main() {
  process.loadEnvFile('.env.local');
  const target = JSON.parse(fs.readFileSync('.vercel/project.json', 'utf8'));
  const origin = execFileSync('git', ['remote', 'get-url', '--push', 'origin'], { encoding: 'utf8' }).trim();
  const branch = execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim();
  if (origin !== 'https://github.com/shobhit0296/allsitehubprimary.git' || branch !== 'main' ||
      target.projectId !== 'prj_eVBeQT9wWXn2xdGeRiImS92llzi2' ||
      target.orgId !== 'team_1D0GbgEHuz6MJGDOF6Wpw2rF' || target.projectName !== 'allsitehub') {
    throw new Error('Unexpected deployment target');
  }
  process.env.VERCEL_ORG_ID = target.orgId;
  process.env.VERCEL_PROJECT_ID = target.projectId;
  console.log('\x1b[32m🚀 Starting 1-Command Production Deployment...\x1b[0m');

  // 0. Auto-sync latest live DB from Redis into local data/db.json & lib/data.ts
  try {
    console.log('\n\x1b[36m⚡ [0/4 Syncing Live Database]\x1b[0m Pulling latest admin changes from Redis...');
    const redisUrl = process.env.KV_REST_API_URL;
    const redisToken = process.env.KV_REST_API_TOKEN;
    if (!redisToken) throw new Error('Missing Redis token');
    const redisRes = await fetch(`${redisUrl}/get/allsitehub:db`, {
      headers: { Authorization: `Bearer ${redisToken}` }
    });
    const redisJson = await redisRes.json();
    let data = redisJson.result;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch {}
    }
    if (data && Array.isArray(data.sites) && data.sites.length > 0) {
      const donations = (data.donations || []).filter(d => ['approved', 'verified'].includes(d.status))
        .map(({ id, name, amount, currency, date, isFeatured, createdAt, status, platform }) =>
          ({ id, name, amount, currency, date, isFeatured, createdAt, status, platform }));
      fs.writeFileSync('data/db.json', JSON.stringify({ ...data, requests: [], donations }, null, 2), 'utf8');
      console.log(`\x1b[32m✅ Synced ${data.sites.length} sites from Redis to data/db.json\x1b[0m`);
      
      const dataTs = fs.readFileSync('lib/data.ts', 'utf8');
      const startMarker = 'export const SITES: Site[] = ';
      const sIdx = dataTs.indexOf(startMarker);
      if (sIdx !== -1) {
        const endMarker = ';\n\nexport function filterSites';
        const eIdx = dataTs.indexOf(endMarker, sIdx);
        if (eIdx !== -1) {
          const newContent = dataTs.slice(0, sIdx + startMarker.length) + JSON.stringify(data.sites, null, 2) + dataTs.slice(eIdx);
          fs.writeFileSync('lib/data.ts', newContent, 'utf8');
        }
      }
    }
  } catch (syncErr) {
    console.warn('⚠️  Could not auto-sync from Redis:', syncErr.message);
  }

  // 1. Stage all changes
  run('git add -A', '1/3 Staging Git Changes');

  // 2. Commit & Push if there are uncommitted changes
  try {
    const status = execSync('git status --porcelain', { encoding: 'utf8' }).trim();
    if (status) {
      execFileSync('git', ['commit', '-m', commitMsg], { stdio: 'inherit' });
    } else {
      console.log('ℹ️  No uncommitted changes in Git working tree.');
    }
    run('git push origin main', 'Pushing to GitHub', { timeout: 25000 });
  } catch (err) {
    console.warn('⚠️  Git push step skipped or completed:', err.message);
  }

  // 3. Deploy directly to Vercel Production
  let vercelToken = process.env.VERCEL_TOKEN;
  if (!vercelToken) {
    try {
      const envLocal = fs.readFileSync('.env.local', 'utf8');
      const m = envLocal.match(/VERCEL_TOKEN=["']?([^"'\r\n]+)/);
      if (m) vercelToken = m[1];
    } catch {}
  }
  if (!vercelToken) throw new Error('Missing Vercel credentials');
  try {
    execFileSync(process.execPath, ['node_modules/vercel/dist/vc.js', '--prod', '--yes', '--token', vercelToken], { stdio: 'inherit' });
  } catch {
    throw new Error('Vercel deployment failed');
  }

  // UI releases can keep immutable chunks, images and API responses warm.
  try {
    const scope = process.env.DEPLOY_CACHE_SCOPE === 'pages' ? '--pages' : '--all';
    run(`node scripts/purge-cf-cache.mjs ${scope}`, '4/5 Refreshing Cloudflare Edge Cache');
  } catch (cfErr) {
    console.warn('⚠️ Cloudflare cache purge warning:', cfErr.message);
  }

  // 5. Ensure Telegram Welcome Bot Webhook is connected & active
  try {
    console.log('\n\x1b[36m⚡ [5/5 Verifying Telegram Webhook]\x1b[0m Connecting Telegram webhook...');
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken || !process.env.TELEGRAM_SECRET_TOKEN) throw new Error('Missing Telegram settings');
    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/setWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: 'https://www.allsitehub.site/api/telegram/webhook',
        secret_token: process.env.TELEGRAM_SECRET_TOKEN,
        allowed_updates: ['message', 'callback_query', 'chat_member', 'my_chat_member', 'chat_join_request'],
        drop_pending_updates: false,
      }),
    });
    const tgData = await tgRes.json();
    if (tgData.ok) {
      console.log('\x1b[32m✅ Telegram Webhook verified and connected to https://www.allsitehub.site/api/telegram/webhook\x1b[0m');
    } else {
      console.warn('\x1b[33m⚠️ Telegram Webhook warning:\x1b[0m', tgData.description);
    }
  } catch (tgErr) {
    console.warn('⚠️ Telegram webhook verification notice:', tgErr.message);
  }

  console.log('\n\x1b[32m✅ LIVE DEPLOYMENT COMPLETE!\x1b[0m');
  console.log('\x1b[35m🌐 Production Domain: https://www.allsitehub.site/\x1b[0m\n');
}

main().catch((err) => {
  console.error('\x1b[31mDeployment failed:\x1b[0m', err.message);
  process.exit(1);
});
