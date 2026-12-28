import { after } from 'next/server';
/**
 * lib/db.ts — persistence layer with in-memory caching & rate-limit resilience
 */
import { Redis } from '@upstash/redis';
import { revalidatePath } from 'next/cache';
import type { Site } from './data';
import { SITES, CATEGORIES, REGIONS } from './data';
import bundledDbJson from '@/data/db.json';
import { DEFAULT_SOCIAL_LINKS, type SocialLinks } from './siteConfig';

export type { SocialLinks };
export { DEFAULT_SOCIAL_LINKS };

const REDIS_KEY = 'allsitehub:db';
const LEGACY_REDIS_KEY = 'tbcpl-app:db';


const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

// Circuit breaker: if Upstash hits monthly request limit or errors out,
// skip Redis for 5 minutes so workers don't exceed CPU limits with failing network calls.
let redisDisabledUntil = 0;

// In-memory cache shared via globalThis so writeDB invalidates all route chunks in the same process
const GLOBAL_CACHE_KEY = '__ashDbMemoryCache';
const CACHE_TTL_MS = 15_000;

function getMemoryCache(): { data: DB; timestamp: number } | null {
  return (globalThis as Record<string, unknown>)[GLOBAL_CACHE_KEY] as { data: DB; timestamp: number } | null ?? null;
}

function setMemoryCache(entry: { data: DB; timestamp: number } | null): void {
  (globalThis as Record<string, unknown>)[GLOBAL_CACHE_KEY] = entry;
}

export interface SiteRequest {
  id: string;
  siteName: string;
  siteUrl: string;
  targets: Array<{ region: string; category: string }>;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: number;
}

export interface Donation {
  id: string;
  name: string;
  amount: number;
  currency?: string;
  platform: string;
  message?: string;
  email?: string;
  whatsapp?: string;
  utr?: string;
  screenshot?: string;
  status?: string;
  date: string;
  isFeatured?: boolean;
  createdAt?: number;
}



export function publicDonations(rows: Donation[] = []): Donation[] {
  return rows.filter(d => d.status === 'approved' || d.status === 'verified')
    .map(({ id, name, amount, currency, date, isFeatured, createdAt, status, platform }) =>
      ({ id, name, amount, currency, date, isFeatured, createdAt, status, platform }));
}

export type HomepageSectionId =
  | 'featured'
  | 'trending'
  | 'popular_categories'
  | 'latest'
  | 'directory';

export interface HomepageConfig {
  heroBadge?: string;
  heroTitleLine1?: string;
  heroTitleLine2?: string;
  heroSubtitle?: string;
  showHeroStats?: boolean;
  showFeaturedStrip?: boolean;
  showTrendingStrip?: boolean;
  showLatestStrip?: boolean;
  showPopularCategories?: boolean;
  promoBannerEnabled?: boolean;
  promoBannerText?: string;
  promoBannerCta?: string;
  promoBannerUrl?: string;
  showAdPlacements?: boolean;
  sectionOrder?: HomepageSectionId[];
}

export interface SiteSettings {
  donationPageEnabled?: boolean;
  siteName?: string;
  siteTagline?: string;
  logoUrl?: string;
  faviconUrl?: string;
  homepageTitle?: string;
  homepageDescription?: string;
  seoTitle?: string;
  seoDescription?: string;
  contactEmail?: string;
  footerText?: string;
  announcementEnabled?: boolean;
  announcementText?: string;
  announcementUrl?: string;
  announcementTone?: 'info' | 'accent' | 'warning' | 'success';
  maintenanceMode?: boolean;
  maintenanceMessage?: string;
  submissionsEnabled?: boolean;
  favoritesEnabled?: boolean;
  publicDirectoryEnabled?: boolean;
  defaultListingStatus?: 'live' | 'hidden';
  defaultCategory?: string;
  aiProvider?: 'none' | 'gemini' | 'openai';
  aiModel?: string;
  homepage?: HomepageConfig;
}

export const DEFAULT_HOMEPAGE_CONFIG: HomepageConfig = {
  heroBadge: 'Website Discovery Platform',
  heroTitleLine1: 'Discover Websites.',
  heroTitleLine2: 'Search Smarter.',
  heroSubtitle:
    "AllSiteHub helps you discover useful websites across the internet. Search, explore and refine websites by category to quickly find the tools, resources and online platforms you're looking for.",
  showHeroStats: true,
  showFeaturedStrip: false,
  showTrendingStrip: false,
  showLatestStrip: false,
  showPopularCategories: false,
  promoBannerEnabled: false,
  promoBannerText: '',
  promoBannerCta: 'Explore',
  promoBannerUrl: '',
  showAdPlacements: true,
  sectionOrder: ['featured', 'trending', 'popular_categories', 'latest', 'directory'],
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  donationPageEnabled: true,
  siteName: 'AllSiteHub',
  siteTagline: 'Discover the Best Websites, Tools & Online Resources',
  logoUrl: '/icon.svg?v=20261020',
  faviconUrl: '/favicon.ico?v=20261020',
  homepageTitle: 'AllSiteHub (allsitehub / allsite) — Discover Best Websites & Search Smarter',
  homepageDescription:
    'AllSiteHub (allsitehub / allsite) is the premier directory to discover verified websites, free software, online tools, and web platforms. Search smarter across allsitehub.site.',
  seoTitle: 'AllSiteHub (allsitehub / allsite) — Discover Best Websites & Search Smarter',
  seoDescription:
    'AllSiteHub (allsitehub / allsite) is the premier directory to discover verified websites, free software, online tools, and web platforms. Search smarter across allsitehub.site.',
  contactEmail: 'allsitehubsupport@gmail.com',
  footerText: 'Curated streaming & web directory. We do not host any media files.',
  announcementEnabled: false,
  announcementText: '',
  announcementUrl: '',
  announcementTone: 'accent',
  maintenanceMode: false,
  maintenanceMessage: 'AllSiteHub is currently undergoing brief scheduled maintenance. Please check back shortly.',
  submissionsEnabled: true,
  favoritesEnabled: true,
  publicDirectoryEnabled: true,
  defaultListingStatus: 'live',
  defaultCategory: 'Movies & Shows',
  aiProvider: 'none',
  aiModel: '',
  homepage: { ...DEFAULT_HOMEPAGE_CONFIG },
};

export interface DB {
  sites: Site[];
  categories: string[];
  regions: string[];
  requests: SiteRequest[];
  donations?: Donation[];
  socialLinks?: SocialLinks;
  settings?: SiteSettings;
}

function getBundledData(): DB {
  try {
    let raw = bundledDbJson as unknown as Partial<DB>;
    if (process.env.NODE_ENV === 'development') {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const fs = require('node:fs');
        raw = JSON.parse(fs.readFileSync(process.cwd() + '/data/db.private.json', 'utf8'));
      } catch { /* Use the bundled public snapshot. */ }
    }
    if (Array.isArray(raw?.sites) && raw.sites.length > 0) {
      return {
        sites: raw.sites,
        categories: Array.isArray(raw.categories) ? raw.categories : CATEGORIES.map(c => c.name),
        regions: Array.isArray(raw.regions) ? raw.regions : REGIONS,
        requests: Array.isArray(raw.requests) ? raw.requests : [],
        donations: Array.isArray(raw.donations) ? raw.donations : [],
        socialLinks: raw.socialLinks || { ...DEFAULT_SOCIAL_LINKS },
        settings: raw.settings
          ? {
              ...DEFAULT_SITE_SETTINGS,
              ...raw.settings,
              donationPageEnabled: raw.settings.donationPageEnabled !== false,
              homepage: { ...DEFAULT_HOMEPAGE_CONFIG, ...(raw.settings.homepage || {}) },
            }
          : { ...DEFAULT_SITE_SETTINGS, homepage: { ...DEFAULT_HOMEPAGE_CONFIG } },
      };
    }
  } catch {
    // fallback
  }

  return {
    sites: SITES,
    categories: CATEGORIES.map(c => c.name),
    regions: REGIONS,
    requests: [],
    donations: [],
    socialLinks: { ...DEFAULT_SOCIAL_LINKS },
    settings: { ...DEFAULT_SITE_SETTINGS },
  };
}

async function readDBRedis(): Promise<DB | null> {
  if (!redis || Date.now() < redisDisabledUntil) return null;

  try {
    let data = await redis.get<DB>(REDIS_KEY);
    if (!data) {
      const legacy = await redis.get<DB>(LEGACY_REDIS_KEY);
      if (legacy) {
        data = legacy;
        try { await redis.set(REDIS_KEY, legacy); } catch { /* ignore */ }
      }
    }
    if (!data) {
      const initial = getBundledData();
      try { await redis.set(REDIS_KEY, initial); } catch { /* ignore */ }
      return initial;
    }
    if (!Array.isArray(data.requests)) data.requests = [];
    return data;
  } catch (err: unknown) {
    if ((err as { digest?: string })?.digest === 'DYNAMIC_SERVER_USAGE' || String(err).includes('DYNAMIC_SERVER_USAGE')) {
      throw err;
    }
    const errMsg = String(err);
    if (errMsg.includes('limit exceeded') || errMsg.includes('ERR max requests') || errMsg.includes('plan limits')) {
      console.warn('[DB] Upstash request limit reached, using static bundle cache for 15 minutes.');
      redisDisabledUntil = Date.now() + 15 * 60 * 1000;
    } else {
      console.warn('[DB] Redis read failed, will retry next request:', err);
      redisDisabledUntil = Date.now() + 2 * 1000;
    }
    return null;
  }
}

async function writeDBRedis(data: DB): Promise<boolean> {
  if (!redis) return false;
  try {
    await redis.set(REDIS_KEY, data);
    redisDisabledUntil = 0; // Successfully connected, reset circuit breaker
    try {
      await redis.set(LEGACY_REDIS_KEY, data);
    } catch {
      // Ignore legacy key failures
    }
    return true;
  } catch (err) {
    console.error('[DB] Redis write failed:', err);
    return false;
  }
}

export function tryWriteLocalDbFile(data: DB): boolean {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('fs');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require('path');
    const filePath = path.join(process.cwd(), 'data', 'db.json');
    if (fs.existsSync(filePath)) {
      fs.writeFileSync(path.join(process.cwd(), 'data', 'db.private.json'), JSON.stringify(data, null, 2), { mode: 0o600 });
      const snapshot = { ...data, requests: [], donations: publicDonations(data.donations) };
      fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2), 'utf-8');
      try {
        const dataTsPath = path.join(process.cwd(), 'lib', 'data.ts');
        if (fs.existsSync(dataTsPath)) {
          const dataTs = fs.readFileSync(dataTsPath, 'utf8');
          const startMarker = 'export const SITES: Site[] = ';
          const sIdx = dataTs.indexOf(startMarker);
          if (sIdx !== -1) {
            const endMarker = ';\n\nexport function filterSites';
            const eIdx = dataTs.indexOf(endMarker, sIdx);
            if (eIdx !== -1) {
              const newContent = dataTs.slice(0, sIdx + startMarker.length) + JSON.stringify(data.sites, null, 2) + dataTs.slice(eIdx);
              fs.writeFileSync(dataTsPath, newContent, 'utf8');
            }
          }
        }
      } catch {
        // Ignore data.ts sync error
      }
      return true;
    }
  } catch {
    // Read-only filesystem in serverless environments
  }
  return false;
}

function ensureOrder(data: DB): boolean {
  let changed = false;
  const counters: Record<string, number> = {};
  for (const site of data.sites) {
    if (typeof site.order !== 'number') {
      const order = counters[site.category] ?? 0;
      site.order = order;
      counters[site.category] = order + 1;
      changed = true;
    } else {
      counters[site.category] = Math.max(counters[site.category] ?? 0, site.order + 1);
    }
  }
  data.sites.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return changed;
}

export interface ReadDBOptions {
  bypassCache?: boolean;
}

export async function readDB(options: ReadDBOptions = {}): Promise<DB> {
  const now = Date.now();
  if (!options.bypassCache) {
    const cached = getMemoryCache();
    if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
      return cached.data;
    }
  }

  let data: DB | null = null;
  if (redis && now >= redisDisabledUntil) {
    data = await readDBRedis();
  }

  if (!data) {
    data = getBundledData();
  } else {
    // Ensure all configured default categories exist in data.categories
    const defaultCats = CATEGORIES.map(c => c.name);
    if (!Array.isArray(data.categories)) {
      data.categories = defaultCats;
    } else {
      for (const cat of defaultCats) {
        if (!data.categories.some(c => c.toLowerCase() === cat.toLowerCase())) {
          data.categories.push(cat);
        }
      }
    }

    // Ensure any category with zero sites gets its bundled starter sites
    const bundled = getBundledData();
    for (const cat of defaultCats) {
      const hasSites = data.sites.some(s => s.category.toLowerCase() === cat.toLowerCase());
      if (!hasSites) {
        const starterSitesForCat = bundled.sites.filter(s => s.category.toLowerCase() === cat.toLowerCase());
        for (const s of starterSitesForCat) {
          if (!data.sites.some(existing => existing.id === s.id || existing.domain === s.domain)) {
            data.sites.push(s);
          }
        }
      }
    }
  }

  if (!data.socialLinks) {
    data.socialLinks = { ...DEFAULT_SOCIAL_LINKS };
  } else if (!data.socialLinks.discordHelp) {
    data.socialLinks.discordHelp = DEFAULT_SOCIAL_LINKS.discordHelp;
  }

  if (!data.settings) {
    data.settings = { ...DEFAULT_SITE_SETTINGS, homepage: { ...DEFAULT_HOMEPAGE_CONFIG } };
  } else {
    data.settings = {
      ...DEFAULT_SITE_SETTINGS,
      ...data.settings,
      donationPageEnabled: data.settings.donationPageEnabled !== false,
      homepage: { ...DEFAULT_HOMEPAGE_CONFIG, ...(data.settings.homepage || {}) },
    };
  }

  ensureOrder(data);
  setMemoryCache({ data, timestamp: now });
  return data;
}

export async function purgeCloudflareCache(specificFiles?: string[]): Promise<{ success: boolean; error?: string }> {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const globalKey = process.env.CLOUDFLARE_GLOBAL_KEY;
  const email = process.env.CLOUDFLARE_EMAIL || 'Shobhitverma9336@gmail.com';
  const zoneId = process.env.CLOUDFLARE_ZONE_ID || 'cd22aaa61fd8b649cb501d06c9ac1fc3';
  if ((!token && !globalKey) || !zoneId) return { success: false, error: 'Missing Cloudflare credentials' };

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (globalKey) {
      headers['X-Auth-Email'] = email;
      headers['X-Auth-Key'] = globalKey;
    } else {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // TARGETED PURGE: Never nuke entire CDN cache (purge_everything) on updates!
    // Nuking everything causes Vercel to handle 100% of traffic for 2 hours until recached.
    // Targeted purge purges ONLY the modified pages, while keeping all logos, assets, and other pages 100% cached on Cloudflare.
    const targetFiles = specificFiles && specificFiles.length > 0 ? specificFiles : [
      'https://allsitehub.site/',
      'https://www.allsitehub.site/',
      'https://allsitehub.site/recent',
      'https://www.allsitehub.site/recent',
      'https://allsitehub.site/support',
      'https://www.allsitehub.site/support',
      'https://allsitehub.site/donate',
      'https://www.allsitehub.site/donate',
      'https://allsitehub.site/collections',
      'https://www.allsitehub.site/collections',
      'https://allsitehub.site/sitemap.xml',
      'https://www.allsitehub.site/sitemap.xml',
      'https://allsitehub.site/api/sites',
      'https://www.allsitehub.site/api/sites',
      'https://allsitehub.site/api/social',
      'https://www.allsitehub.site/api/social',
      'https://allsitehub.site/api/donations',
      'https://www.allsitehub.site/api/donations',
      'https://allsitehub.site/api/settings',
      'https://www.allsitehub.site/api/settings',
    ];

    const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ files: targetFiles.slice(0, 30) }),
      signal: AbortSignal.timeout(8000),
    });
    let result = await res.json() as { success?: boolean; errors?: unknown[] };

    // Purge remaining files in batches of 30 (Cloudflare API limit per request)
    for (let i = 30; i < targetFiles.length; i += 30) {
      try {
        const batchRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ files: targetFiles.slice(i, i + 30) }),
          signal: AbortSignal.timeout(8000),
        });
        const batchResult = await batchRes.json() as { success?: boolean; errors?: unknown[] };
        if (!batchResult?.success) result = batchResult;
      } catch {
        // continue best-effort
      }
    }

    // Wait for the warm-up in the post-response task so serverless runtimes keep it alive.
    if (result?.success && process.env.NODE_ENV === 'production') {
      await Promise.allSettled(['/', '/recent', '/support', '/api/sites'].map(async path => {
        const response = await fetch('https://www.allsitehub.site' + path, { signal: AbortSignal.timeout(3000) });
        await response.body?.cancel();
      }));
    }

    if (result?.success) {
      return { success: true };
    }
    return { success: false, error: JSON.stringify(result?.errors ?? 'Unknown error') };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.warn('[Cloudflare] Cache purge warning:', msg);
    return { success: false, error: msg };
  }
}

export interface WriteDBOptions {
  skipRevalidate?: boolean;
  skipCloudflarePurge?: boolean;
}

export async function writeDB(data: DB, options: WriteDBOptions = {}): Promise<void> {
  ensureOrder(data);
  setMemoryCache({ data, timestamp: Date.now() });

  // 1. Persist to data/db.json on disk if filesystem is writable
  const localSuccess = tryWriteLocalDbFile(data);

  // 2. Write to Redis immediately
  const redisSuccess = await writeDBRedis(data);

  if (!redisSuccess && !localSuccess) {
    console.error('[DB] CRITICAL: Failed to write to Upstash Redis and local disk is not writable!');
    throw new Error('Database write failed: Upstash Redis plan limit reached. Please check Upstash console.');
  }

  if (!redisSuccess && localSuccess) {
    console.warn('[DB] Redis write failed (likely quota limit), but changes were successfully persisted locally to data/db.json and lib/data.ts.');
  }

  // 3. Revalidate Next.js router paths (skipped for non-public mutations like pending requests)
  if (!options.skipRevalidate) {
    try {
      revalidatePath('/', 'layout');
      revalidatePath('/');
      revalidatePath('/recent');
      revalidatePath('/api/sites');
      revalidatePath('/api/social');
      revalidatePath('/api/donations');
      revalidatePath('/api/settings');
      if (Array.isArray(data.categories)) {
        for (const cat of data.categories) {
          try {
            const catSlug = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            if (catSlug) revalidatePath(`/category/${catSlug}`);
          } catch { /* ignore individual path error */ }
        }
      }
      revalidatePath('/category/[slug]', 'page');
      revalidatePath('/collections/[slug]', 'page');
      revalidatePath('/site/[id]', 'page');
    } catch {
      // Ignore when called outside Next.js request context
    }
  }

  // Invalidate Next.js immediately and run CDN work after returning the saved result.
  if (!options.skipCloudflarePurge) {
    try {
      const filesToPurge = [
        'https://allsitehub.site/',
        'https://www.allsitehub.site/',
        'https://allsitehub.site/recent',
        'https://www.allsitehub.site/recent',
        'https://allsitehub.site/support',
        'https://www.allsitehub.site/support',
        'https://allsitehub.site/donate',
        'https://www.allsitehub.site/donate',
        'https://allsitehub.site/collections',
        'https://www.allsitehub.site/collections',
        'https://allsitehub.site/sitemap.xml',
        'https://www.allsitehub.site/sitemap.xml',
        'https://allsitehub.site/api/sites',
        'https://www.allsitehub.site/api/sites',
        'https://allsitehub.site/api/social',
        'https://www.allsitehub.site/api/social',
        'https://allsitehub.site/api/donations',
        'https://www.allsitehub.site/api/donations',
        'https://allsitehub.site/api/settings',
        'https://www.allsitehub.site/api/settings',
      ];
      if (Array.isArray(data.categories)) {
        for (const cat of data.categories) {
          const catSlug = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          if (catSlug) {
            filesToPurge.push(`https://allsitehub.site/category/${catSlug}`);
            filesToPurge.push(`https://www.allsitehub.site/category/${catSlug}`);
          }
        }
      }
      const purge = async () => {
        const result = await purgeCloudflareCache(filesToPurge);
        if (!result.success) console.warn('[DB] CDN purge failed:', result.error);
      };
      try { after(purge); } catch { await purge(); }
    } catch (cfErr) {
      console.warn('[DB] Cloudflare purge error in writeDB:', cfErr);
    }
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
