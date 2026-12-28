import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
import {
  DEFAULT_TRAFFIC_DISTRIBUTION,
  mergeTrafficDistribution,
  ALLOCATION_NETWORKS,
  type AllocationNetworkId,
  type TrafficDistributionConfig,
} from './traffic-allocator';

export type AdType = 'image' | 'text' | 'html' | 'sponsored';

export type AdPosition =
  | 'header_banner'
  | 'homepage_banner'
  | 'sidebar'
  | 'in_content'
  | 'category_banner'
  | 'listing_banner'
  | 'footer_banner'
  | 'sponsored_listing';

export type AdRotationMode = 'priority' | 'round_robin' | 'random';
export type AdDeviceTarget = 'all' | 'desktop' | 'mobile';
export type AdLifecycleStatus = 'active' | 'paused' | 'scheduled' | 'expired' | 'capped';

export const AD_POSITIONS: { id: AdPosition; label: string; hint: string }[] = [
  { id: 'header_banner', label: 'Header Banner', hint: 'Slim strip below navbar across eligible pages' },
  { id: 'homepage_banner', label: 'Homepage Banner', hint: 'Prominent banner between Hero and Directory' },
  { id: 'sidebar', label: 'Sidebar Ad', hint: 'Compact unit under desktop category sidebar' },
  { id: 'in_content', label: 'In-Content Ad', hint: 'Between category sections inside directory' },
  { id: 'category_banner', label: 'Category Page Banner', hint: 'Displayed on /category/[slug] pages' },
  { id: 'listing_banner', label: 'Listing Page Banner', hint: 'Displayed on /site/[id] detail pages' },
  { id: 'footer_banner', label: 'Footer Banner', hint: 'Wide slot right above the site footer' },
  { id: 'sponsored_listing', label: 'Sponsored Listing Card', hint: 'Native sponsored card slot in directory' },
];

export const TARGET_PAGE_OPTIONS = [
  { id: 'all', label: 'All Public Pages' },
  { id: '/', label: 'Homepage (/)' },
  { id: '/category', label: 'Category Pages' },
  { id: '/site', label: 'Listing Detail Pages' },
  { id: '/recent', label: 'Recently Added (/recent)' },
  { id: '/collections', label: 'Collections (/collections)' },
] as const;

export interface AdCampaign {
  id: string;
  name: string;
  advertiser: string;
  startDate?: string; // ISO YYYY-MM-DD or full ISO
  endDate?: string;
  status: 'active' | 'paused' | 'archived';
  priority: number;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Advertisement {
  id: string;
  name: string;
  advertiser: string;
  campaignId?: string;
  type: AdType;
  position: AdPosition;
  imageUrl?: string;
  destinationUrl: string;
  title: string;
  description?: string;
  ctaText?: string;
  customHtml?: string;
  startDate?: string;
  expiryDate?: string;
  status: 'active' | 'paused';
  priority: number; // 1–100 (higher displays first)
  targetPages: string[]; // ['all'] or prefixes
  targetCategories: string[]; // empty = all categories
  deviceTarget: AdDeviceTarget;
  maxImpressions?: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface AdNetworkIntegrations {
  monetag: {
    enabled: boolean;
    zoneId: string;
    scriptUrl: string;
    excludePaths: string[];
  };
  adsterraPopunder: {
    enabled: boolean;
    scriptUrl: string;
    excludePaths: string[];
  };
  adsCoreTopScroll: {
    enabled: boolean;
    loaderId: string;
    scriptUrl: string;
    excludePaths: string[];
  };
  cleverCoreTopScroll: {
    enabled: boolean;
    loaderId: string;
    scriptUrl: string;
    excludePaths: string[];
  };
  vpnAffiliate: {
    enabled: boolean;
    label: string;
    affiliateUrl: string;
    badge: string;
    headline: string;
    subtext: string;
  };
  adsense: {
    enabled: boolean;
    publisherId: string;
    autoAds: boolean;
  };
  customTag: {
    enabled: boolean;
    label: string;
    scriptUrl: string;
    excludePaths: string[];
    delayMs?: number;            // wait after page paint so LCP/clicks stay fast
    cooldownMinutes?: number;    // min minutes before loading tag again for same browser
    maxLoadsPerSession?: number; // cap per browser session (0 = unlimited)
    requireInteraction?: boolean;
  };
}

export interface AdsConfig {
  globalEnabled: boolean;
  globalPaused: boolean;
  desktopEnabled: boolean;
  mobileEnabled: boolean;
  maxAdsPerPage: number;
  rotationMode: AdRotationMode;
  disabledPositions: AdPosition[];
  excludedPages: string[];
  excludedCategories: string[];
  consentRequired: boolean;
  adsTxtContent: string;
  networks: AdNetworkIntegrations;
  campaigns: AdCampaign[];
  ads: Advertisement[];
  trafficDistribution: TrafficDistributionConfig;
  updatedAt: number;
}

export const DEFAULT_ADS_TXT = 'google.com, pub-1348117799300846, DIRECT, f08c47fec0942fa0';

export const DEFAULT_ADS_CONFIG: AdsConfig = {
  globalEnabled: true,
  globalPaused: false,
  desktopEnabled: true,
  mobileEnabled: true,
  maxAdsPerPage: 4,
  rotationMode: 'priority',
  disabledPositions: [],
  excludedPages: ['/donate', '/support'],
  excludedCategories: [],
  consentRequired: false,
  adsTxtContent: DEFAULT_ADS_TXT,
  networks: {
    monetag: {
      enabled: false,
      zoneId: '282088',
      scriptUrl: 'https://quge5.com/88/tag.min.js',
      excludePaths: ['/donate', '/support'],
    },
    adsterraPopunder: {
      enabled: false,
      scriptUrl: 'https://bibleearthquake.com/af/43/a8/af43a8a497a35fa461a277ea55d8898a.js',
      excludePaths: ['/donate', '/support'],
    },
    adsCoreTopScroll: {
      enabled: true,
      loaderId: 'AdsCoreLoader106969',
      scriptUrl: 'https://sads.adsboosters.xyz/7d5d63b1d7a48601a1a774c8e8d4a88a.js',
      excludePaths: ['/donate', '/support'],
    },
    cleverCoreTopScroll: {
      enabled: true,
      loaderId: 'CleverCoreLoader106970',
      scriptUrl: 'https://scripts.cleverwebserver.com/77d8d82dadf46681086f15ed2ce5ab08.js',
      excludePaths: ['/donate', '/support'],
    },
    vpnAffiliate: {
      enabled: false,
      label: 'NordVPN',
      affiliateUrl: 'https://nordvpn.com/?utm_medium=affiliates&utm_source=aff_xxxxxxxx',
      badge: '73% OFF',
      headline: 'Some sites may be geo-blocked in your region',
      subtext: 'Unblock & stream securely with NordVPN — trusted by 14M+ users',
    },
    adsense: {
      enabled: false,
      publisherId: 'pub-1348117799300846',
      autoAds: false,
    },
    customTag: {
      enabled: true,
      label: 'CloudFront Custom Tag (Test)',
      scriptUrl: 'https://d3qz54uw3vi4mp.cloudfront.net/?wuzqd=1742112',
      excludePaths: ['/donate', '/support', '/request'],
      delayMs: 1500,
      cooldownMinutes: 10,
      maxLoadsPerSession: 2,
      requireInteraction: true,
    },
  },
  campaigns: [],
  ads: [],
  trafficDistribution: DEFAULT_TRAFFIC_DISTRIBUTION,
  updatedAt: 0,
};

const ADS_CONFIG_KEY = 'allsitehub:ads_config';
const AD_STATS_TOTALS_KEY = 'allsitehub:ad_stats:totals';
const AD_STATS_DAILY_PREFIX = 'allsitehub:ad_stats:daily:';
const ADS_CACHE_KEY = '__ashAdsConfigCache';
const ADS_CACHE_TTL_MS = 60_000; // 1m memory cache (writeAdsConfig invalidates immediately)


function getRedis(): Redis | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

const redis = getRedis();

function mergeAdsConfig(raw?: Partial<AdsConfig> | null): AdsConfig {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_ADS_CONFIG);
  const net = raw.networks || ({} as Partial<AdNetworkIntegrations>);
  return {
    globalEnabled: raw.globalEnabled !== false,
    globalPaused: Boolean(raw.globalPaused),
    desktopEnabled: raw.desktopEnabled !== false,
    mobileEnabled: raw.mobileEnabled !== false,
    maxAdsPerPage: typeof raw.maxAdsPerPage === 'number' ? Math.max(0, Math.min(12, Math.round(raw.maxAdsPerPage))) : 4,
    rotationMode: raw.rotationMode === 'round_robin' || raw.rotationMode === 'random' ? raw.rotationMode : 'priority',
    disabledPositions: Array.isArray(raw.disabledPositions) ? raw.disabledPositions : [],
    excludedPages: Array.isArray(raw.excludedPages)
      ? Array.from(new Set(['/donate', '/support', ...raw.excludedPages.map(p => String(p).trim()).filter(Boolean)]))
      : ['/donate', '/support'],
    excludedCategories: Array.isArray(raw.excludedCategories) ? raw.excludedCategories.map(String) : [],
    consentRequired: Boolean(raw.consentRequired),
    adsTxtContent: typeof raw.adsTxtContent === 'string' && raw.adsTxtContent.trim() ? raw.adsTxtContent : DEFAULT_ADS_TXT,
    networks: {
      monetag: { ...DEFAULT_ADS_CONFIG.networks.monetag, ...(net.monetag || {}) },
      adsterraPopunder: { ...DEFAULT_ADS_CONFIG.networks.adsterraPopunder, ...(net.adsterraPopunder || {}) },
      adsCoreTopScroll: { ...DEFAULT_ADS_CONFIG.networks.adsCoreTopScroll, ...(net.adsCoreTopScroll || {}) },
      cleverCoreTopScroll: { ...DEFAULT_ADS_CONFIG.networks.cleverCoreTopScroll, ...(net.cleverCoreTopScroll || {}) },
      vpnAffiliate: { ...DEFAULT_ADS_CONFIG.networks.vpnAffiliate, ...(net.vpnAffiliate || {}) },
      adsense: { ...DEFAULT_ADS_CONFIG.networks.adsense, ...(net.adsense || {}) },
      customTag: { ...DEFAULT_ADS_CONFIG.networks.customTag, ...(net.customTag || {}) },
    },
    campaigns: Array.isArray(raw.campaigns) ? raw.campaigns : [],
    ads: Array.isArray(raw.ads) ? raw.ads : [],
    trafficDistribution: mergeTrafficDistribution(raw.trafficDistribution),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}

export async function readAdsConfig(options: { bypassCache?: boolean } = {}): Promise<AdsConfig> {
  const now = Date.now();
  const cached = (globalThis as Record<string, unknown>)[ADS_CACHE_KEY] as { data: AdsConfig; ts: number } | undefined;
  if (!options.bypassCache && cached && now - cached.ts < ADS_CACHE_TTL_MS) {
    return cached.data;
  }

  let data: AdsConfig | null = null;
  if (redis) {
    try {
      const raw = await redis.get<Partial<AdsConfig>>(ADS_CONFIG_KEY);
      if (raw) data = mergeAdsConfig(raw);
    } catch {
      // fallback to local file or defaults
    }
  }

  if (!data) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const fs = require('fs');
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const path = require('path');
      const fp = path.join(process.cwd(), 'data', 'ads.json');
      if (fs.existsSync(fp)) {
        data = mergeAdsConfig(JSON.parse(fs.readFileSync(fp, 'utf8')));
      }
    } catch {
      // ignore
    }
  }

  const finalConfig = data ?? mergeAdsConfig(DEFAULT_ADS_CONFIG);
  (globalThis as Record<string, unknown>)[ADS_CACHE_KEY] = { data: finalConfig, ts: now };
  return finalConfig;
}

export async function writeAdsConfig(config: AdsConfig): Promise<void> {
  const normalized = mergeAdsConfig({ ...config, updatedAt: Date.now() });
  (globalThis as Record<string, unknown>)[ADS_CACHE_KEY] = { data: normalized, ts: Date.now() };

  let localSaved = false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('fs');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require('path');
    const dir = path.join(process.cwd(), 'data');
    if (fs.existsSync(dir)) {
      fs.writeFileSync(path.join(dir, 'ads.json'), JSON.stringify(normalized, null, 2), 'utf8');
      localSaved = true;
    }
    const adsTxtPath = path.join(process.cwd(), 'public', 'ads.txt');
    if (fs.existsSync(path.join(process.cwd(), 'public'))) {
      fs.writeFileSync(adsTxtPath, normalized.adsTxtContent.trim() + '\n', 'utf8');
    }
  } catch {
    // Read-only filesystem in serverless
  }

  let redisSaved = false;
  if (redis) {
    try {
      await redis.set(ADS_CONFIG_KEY, normalized);
      redisSaved = true;
    } catch (err) {
      console.error('[Ads] Redis write failed:', err);
    }
  }

  if (!redisSaved && !localSaved) {
    throw new Error('Failed to save ads configuration to Redis or local disk.');
  }
}

function parseDateMs(value?: string, endOfDay = false): number | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`
    : trimmed;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}

export function computeCampaignLifecycle(campaign: AdCampaign, now = Date.now()): 'active' | 'paused' | 'scheduled' | 'expired' | 'archived' {
  if (campaign.status === 'archived') return 'archived';
  if (campaign.status === 'paused') return 'paused';
  const start = parseDateMs(campaign.startDate, false);
  const end = parseDateMs(campaign.endDate, true);
  if (start !== null && now < start) return 'scheduled';
  if (end !== null && now > end) return 'expired';
  return 'active';
}

export function computeAdLifecycle(
  ad: Advertisement,
  campaigns: AdCampaign[],
  totalImpressions = 0,
  now = Date.now()
): AdLifecycleStatus {
  if (ad.status === 'paused') return 'paused';

  if (ad.campaignId) {
    const camp = campaigns.find(c => c.id === ad.campaignId);
    if (camp) {
      const cState = computeCampaignLifecycle(camp, now);
      if (cState === 'paused' || cState === 'archived') return 'paused';
      if (cState === 'scheduled') return 'scheduled';
      if (cState === 'expired') return 'expired';
    }
  }

  const start = parseDateMs(ad.startDate, false);
  const end = parseDateMs(ad.expiryDate, true);
  if (start !== null && now < start) return 'scheduled';
  if (end !== null && now > end) return 'expired';
  if (typeof ad.maxImpressions === 'number' && ad.maxImpressions > 0 && totalImpressions >= ad.maxImpressions) {
    return 'capped';
  }
  return 'active';
}

export function getPublicAdsSummary(config: AdsConfig, totalsMap: Record<string, { impressions: number; clicks: number }>) {
  const now = Date.now();
  const activeAds = config.globalEnabled && !config.globalPaused
    ? config.ads.filter(ad => {
        if (config.disabledPositions.includes(ad.position)) return false;
        const tot = totalsMap[ad.id]?.impressions ?? 0;
        return computeAdLifecycle(ad, config.campaigns, tot, now) === 'active';
      })
    : [];

  return {
    globalEnabled: config.globalEnabled,
    globalPaused: config.globalPaused,
    desktopEnabled: config.desktopEnabled,
    mobileEnabled: config.mobileEnabled,
    maxAdsPerPage: config.maxAdsPerPage,
    rotationMode: config.rotationMode,
    disabledPositions: config.disabledPositions,
    excludedPages: config.excludedPages,
    excludedCategories: config.excludedCategories,
    consentRequired: config.consentRequired,
    networks: {
      monetag: { enabled: config.networks.monetag.enabled, zoneId: config.networks.monetag.zoneId, scriptUrl: config.networks.monetag.scriptUrl, excludePaths: config.networks.monetag.excludePaths },
      adsterraPopunder: { enabled: config.networks.adsterraPopunder.enabled, scriptUrl: config.networks.adsterraPopunder.scriptUrl, excludePaths: config.networks.adsterraPopunder.excludePaths },
      adsCoreTopScroll: { enabled: config.networks.adsCoreTopScroll.enabled, loaderId: config.networks.adsCoreTopScroll.loaderId, scriptUrl: config.networks.adsCoreTopScroll.scriptUrl, excludePaths: config.networks.adsCoreTopScroll.excludePaths },
      cleverCoreTopScroll: { enabled: config.networks.cleverCoreTopScroll.enabled, loaderId: config.networks.cleverCoreTopScroll.loaderId, scriptUrl: config.networks.cleverCoreTopScroll.scriptUrl, excludePaths: config.networks.cleverCoreTopScroll.excludePaths },
      vpnAffiliate: config.networks.vpnAffiliate,
      adsense: { enabled: config.networks.adsense.enabled, publisherId: config.networks.adsense.publisherId, autoAds: config.networks.adsense.autoAds },
      customTag: {
        enabled: config.networks.customTag.enabled,
        label: config.networks.customTag.label,
        scriptUrl: config.networks.customTag.scriptUrl,
        excludePaths: config.networks.customTag.excludePaths,
        delayMs: config.networks.customTag.delayMs ?? 1500,
        cooldownMinutes: config.networks.customTag.cooldownMinutes ?? 10,
        maxLoadsPerSession: config.networks.customTag.maxLoadsPerSession ?? 2,
        requireInteraction: config.networks.customTag.requireInteraction !== false,
      },
    },
    trafficDistribution: {
      mode: config.trafficDistribution.mode,
      redistributeDisabled: config.trafficDistribution.redistributeDisabled,
      fallbackNetwork: config.trafficDistribution.fallbackNetwork,
      stickySessionMinutes: config.trafficDistribution.stickySessionMinutes,
    },
    ads: activeAds.map(ad => ({
      id: ad.id,
      campaignId: ad.campaignId,
      type: ad.type,
      position: ad.position,
      imageUrl: ad.imageUrl,
      destinationUrl: ad.destinationUrl,
      title: ad.title,
      description: ad.description,
      ctaText: ad.ctaText,
      customHtml: ad.customHtml,
      priority: ad.priority,
      targetPages: ad.targetPages,
      targetCategories: ad.targetCategories,
      deviceTarget: ad.deviceTarget,
      name: ad.name,
      advertiser: ad.advertiser,
    })),
    updatedAt: config.updatedAt,
  };
}

export function hashVisitorKey(ip: string): string {
  return crypto.createHash('sha256').update(`ash_ad_v1:${ip}`).digest('hex').slice(0, 16);
}

export function todayUtcKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function readAdTotals(): Promise<Record<string, { impressions: number; clicks: number }>> {
  const out: Record<string, { impressions: number; clicks: number }> = {};
  if (!redis) return out;
  try {
    const hash = await redis.hgetall<Record<string, number | string>>(AD_STATS_TOTALS_KEY);
    if (!hash) return out;
    for (const [k, v] of Object.entries(hash)) {
      const n = Number(v) || 0;
      if (k.startsWith('imp:')) {
        const id = k.slice(4);
        out[id] = out[id] || { impressions: 0, clicks: 0 };
        out[id].impressions = n;
      } else if (k.startsWith('clk:')) {
        const id = k.slice(4);
        out[id] = out[id] || { impressions: 0, clicks: 0 };
        out[id].clicks = n;
      }
    }
  } catch {
    // return empty stats on Redis outage
  }
  return out;
}

export async function recordAdEvent(params: {
  adId: string;
  event: 'impression' | 'click';
  position: string;
  device: 'desktop' | 'mobile';
  pageGroup: string;
  campaignId?: string;
  ip: string;
}): Promise<{ recorded: boolean; reason?: string }> {
  if (!redis) return { recorded: false, reason: 'no_redis' };
  const visitorHash = hashVisitorKey(params.ip);

  try {
    // Per-IP rate limit (60 events/min)
    const rlKey = `ratelimit:adtrack:${visitorHash}`;
    const rlCount = await redis.incr(rlKey);
    if (rlCount === 1) await redis.expire(rlKey, 60);
    if (rlCount > 60) return { recorded: false, reason: 'rate_limited' };

    // Duplicate click / impression guard
    const dedupKey =
      params.event === 'click'
        ? `adclk_dedup:${params.adId}:${visitorHash}`
        : `adimp_dedup:${params.adId}:${visitorHash}:${params.pageGroup}`;
    const dedupOk = await redis.set(dedupKey, 1, { nx: true, ex: params.event === 'click' ? 30 : 15 });
    if (!dedupOk) return { recorded: false, reason: 'duplicate' };

    const dayKey = `${AD_STATS_DAILY_PREFIX}${todayUtcKey()}`;
    const prefix = params.event === 'click' ? 'clk' : 'imp';
    const p = redis.pipeline();
    p.hincrby(AD_STATS_TOTALS_KEY, `${prefix}:${params.adId}`, 1);
    p.hincrby(dayKey, `${prefix}:${params.adId}`, 1);
    p.hincrby(dayKey, `pos_${prefix}:${params.position}`, 1);
    p.hincrby(dayKey, `dev_${prefix}:${params.device}`, 1);
    p.hincrby(dayKey, `page_${prefix}:${params.pageGroup}`, 1);
    if (params.campaignId) {
      p.hincrby(dayKey, `camp_${prefix}:${params.campaignId}`, 1);
    }
    p.expire(dayKey, 60 * 60 * 24 * 120); // keep 120 days of daily stats
    await p.exec();

    return { recorded: true };
  } catch {
    return { recorded: false, reason: 'redis_error' };
  }
}

export interface NetworkStats {
  allocations: number;
  impressions: number;
  clicks: number;
  errors: number;
  fallbacks: number;
  ctr: number;
  actualSharePct: number;
  fillRatePct: number;
  availabilityPct: number;
  avgLatencyMs: number;
  degraded?: boolean;
  cooldownUntil?: number | null;
}

export interface NetworkHealthEntry {
  consecutiveErrors: number;
  cooldownUntil: number;
  lastErrorAt: number;
  lastOkAt: number;
}

const NET_HEALTH_KEY = 'allsitehub:net_health';
const HEALTH_ERROR_THRESHOLD = 3;

export async function readNetworkHealth(): Promise<Partial<Record<AllocationNetworkId, NetworkHealthEntry>>> {
  const out: Partial<Record<AllocationNetworkId, NetworkHealthEntry>> = {};
  if (!redis) return out;
  try {
    const hash = await redis.hgetall<Record<string, string>>(NET_HEALTH_KEY);
    if (!hash) return out;
    for (const [k, v] of Object.entries(hash)) {
      if (!VALID_ALLOC_NETS.has(k as AllocationNetworkId)) continue;
      try {
        out[k as AllocationNetworkId] = typeof v === 'string' ? JSON.parse(v) : (v as unknown as NetworkHealthEntry);
      } catch {}
    }
  } catch {}
  return out;
}

export async function updateNetworkHealth(
  networkId: AllocationNetworkId,
  ok: boolean,
  cooldownSeconds = 300
): Promise<void> {
  if (!redis || !VALID_ALLOC_NETS.has(networkId)) return;
  try {
    const existingRaw = await redis.hget<string>(NET_HEALTH_KEY, networkId);
    const cur: NetworkHealthEntry = existingRaw
      ? (typeof existingRaw === 'string' ? JSON.parse(existingRaw) : existingRaw)
      : { consecutiveErrors: 0, cooldownUntil: 0, lastErrorAt: 0, lastOkAt: 0 };
    const now = Date.now();
    if (ok) {
      if (cur.consecutiveErrors === 0 && cur.cooldownUntil === 0 && now - cur.lastOkAt < 60_000) return;
      cur.consecutiveErrors = 0;
      cur.cooldownUntil = 0;
      cur.lastOkAt = now;
    } else {
      cur.consecutiveErrors = (cur.consecutiveErrors || 0) + 1;
      cur.lastErrorAt = now;
      if (cur.consecutiveErrors >= HEALTH_ERROR_THRESHOLD) {
        cur.cooldownUntil = now + Math.max(30, cooldownSeconds) * 1000;
      }
    }
    await redis.hset(NET_HEALTH_KEY, { [networkId]: JSON.stringify(cur) });
  } catch {}
}

export interface AdAnalyticsResult {
  range: string;
  dates: string[];
  totals: { impressions: number; clicks: number; ctr: number };
  series: { label: string; value: number; secondary: number }[];
  byAd: Record<string, { impressions: number; clicks: number; ctr: number }>;
  byPosition: Record<string, { impressions: number; clicks: number; ctr: number }>;
  byDevice: Record<string, { impressions: number; clicks: number; ctr: number }>;
  byPage: Record<string, { impressions: number; clicks: number; ctr: number }>;
  byCampaign: Record<string, { impressions: number; clicks: number; ctr: number }>;
  byNetwork: Record<AllocationNetworkId, NetworkStats>;
}

const VALID_ALLOC_NETS = new Set<AllocationNetworkId>(ALLOCATION_NETWORKS.map(n => n.id));

export async function recordNetworkEvent(params: {
  networkId: AllocationNetworkId;
  event: 'allocation' | 'impression' | 'click' | 'error' | 'fallback';
  pageType?: string;
  device?: 'desktop' | 'mobile';
  ip: string;
  stickyMinutes?: number;
  latencyMs?: number;
  cooldownSeconds?: number;
}): Promise<{ recorded: boolean; reason?: string }> {
  if (!redis || !VALID_ALLOC_NETS.has(params.networkId)) return { recorded: false, reason: 'invalid_or_no_redis' };
  const visitorHash = hashVisitorKey(params.ip);
  try {
    const rlKey = `ratelimit:adtrack:${visitorHash}`;
    const rlCount = await redis.incr(rlKey);
    if (rlCount === 1) await redis.expire(rlKey, 60);
    if (rlCount > 90) return { recorded: false, reason: 'rate_limited' };

    // Dedup per event window to prevent inflation
    if (params.event === 'allocation' || params.event === 'impression' || params.event === 'click') {
      const ttl =
        params.event === 'allocation'
          ? Math.max(15, Math.min(3600, (params.stickyMinutes || 1) * 60))
          : params.event === 'click'
          ? 30
          : 20;
      const dedupKey = `net_${params.event}:${params.networkId}:${visitorHash}:${params.pageType || 'other'}`;
      const ok = await redis.set(dedupKey, 1, { nx: true, ex: ttl });
      if (!ok) return { recorded: false, reason: 'duplicate' };
    }

    const fieldMap: Record<typeof params.event, string> = {
      allocation: 'net_alloc',
      impression: 'net_imp',
      click: 'net_clk',
      error: 'net_err',
      fallback: 'net_fb',
    };
    const field = `${fieldMap[params.event]}:${params.networkId}`;
    const dayKey = `${AD_STATS_DAILY_PREFIX}${todayUtcKey()}`;
    const p = redis.pipeline();
    p.hincrby(AD_STATS_TOTALS_KEY, field, 1);
    p.hincrby(dayKey, field, 1);
    if (
      params.event === 'impression' &&
      typeof params.latencyMs === 'number' &&
      Number.isFinite(params.latencyMs) &&
      params.latencyMs >= 0 &&
      params.latencyMs <= 30_000
    ) {
      p.hincrby(dayKey, `net_lat_sum:${params.networkId}`, Math.round(params.latencyMs));
      p.hincrby(dayKey, `net_lat_cnt:${params.networkId}`, 1);
    }
    p.expire(dayKey, 60 * 60 * 24 * 120);
    await p.exec();

    if (params.event === 'impression') {
      await updateNetworkHealth(params.networkId, true, params.cooldownSeconds);
    } else if (params.event === 'error') {
      await updateNetworkHealth(params.networkId, false, params.cooldownSeconds);
    }
    return { recorded: true };
  } catch {
    return { recorded: false, reason: 'redis_error' };
  }
}

function pctCtr(clicks: number, impressions: number): number {
  if (impressions <= 0) return 0;
  return Math.round((clicks / impressions) * 10000) / 100;
}

export async function queryAdAnalytics(range: 'today' | '7d' | '30d' | 'custom', from?: string, to?: string): Promise<AdAnalyticsResult> {
  const dates: string[] = [];
  const now = new Date();

  if (range === 'today') {
    dates.push(todayUtcKey());
  } else if (range === 'custom' && from && to) {
    const startMs = parseDateMs(from, false);
    const endMs = parseDateMs(to, false);
    if (startMs !== null && endMs !== null && endMs >= startMs) {
      const maxSpan = 90;
      let cursor = startMs;
      let steps = 0;
      while (cursor <= endMs && steps < maxSpan) {
        dates.push(new Date(cursor).toISOString().slice(0, 10));
        cursor += 86_400_000;
        steps++;
      }
    }
  } else {
    const count = range === '30d' ? 30 : 7;
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
      dates.push(d.toISOString().slice(0, 10));
    }
  }

  const byAd: Record<string, { impressions: number; clicks: number; ctr: number }> = {};
  const byPosition: Record<string, { impressions: number; clicks: number; ctr: number }> = {};
  const byDevice: Record<string, { impressions: number; clicks: number; ctr: number }> = {};
  const byPage: Record<string, { impressions: number; clicks: number; ctr: number }> = {};
  const byCampaign: Record<string, { impressions: number; clicks: number; ctr: number }> = {};
  const byNetwork = {} as Record<AllocationNetworkId, NetworkStats>;
  const latSums: Record<string, number> = {};
  const latCnts: Record<string, number> = {};
  for (const n of ALLOCATION_NETWORKS) {
    byNetwork[n.id] = {
      allocations: 0,
      impressions: 0,
      clicks: 0,
      errors: 0,
      fallbacks: 0,
      ctr: 0,
      actualSharePct: 0,
      fillRatePct: 0,
      availabilityPct: 100,
      avgLatencyMs: 0,
    };
  }
  const healthMap = await readNetworkHealth();
  const series: { label: string; value: number; secondary: number }[] = [];
  let totalImp = 0;
  let totalClk = 0;

  if (redis && dates.length > 0) {
    try {
      const hashes = await Promise.all(
        dates.map(day => redis.hgetall<Record<string, number | string>>(`${AD_STATS_DAILY_PREFIX}${day}`))
      );

      const bump = (map: Record<string, { impressions: number; clicks: number; ctr: number }>, key: string, kind: 'imp' | 'clk', n: number) => {
        if (!map[key]) map[key] = { impressions: 0, clicks: 0, ctr: 0 };
        if (kind === 'imp') map[key].impressions += n;
        else map[key].clicks += n;
      };

      hashes.forEach((hash, idx) => {
        let dayImp = 0;
        let dayClk = 0;
        if (hash && typeof hash === 'object') {
          for (const [k, v] of Object.entries(hash)) {
            const n = Number(v) || 0;
            if (n <= 0) continue;
            if (k.startsWith('imp:')) {
              dayImp += n;
              bump(byAd, k.slice(4), 'imp', n);
            } else if (k.startsWith('clk:')) {
              dayClk += n;
              bump(byAd, k.slice(4), 'clk', n);
            } else if (k.startsWith('pos_imp:')) bump(byPosition, k.slice(8), 'imp', n);
            else if (k.startsWith('pos_clk:')) bump(byPosition, k.slice(8), 'clk', n);
            else if (k.startsWith('dev_imp:')) bump(byDevice, k.slice(8), 'imp', n);
            else if (k.startsWith('dev_clk:')) bump(byDevice, k.slice(8), 'clk', n);
            else if (k.startsWith('page_imp:')) bump(byPage, k.slice(9), 'imp', n);
            else if (k.startsWith('page_clk:')) bump(byPage, k.slice(9), 'clk', n);
            else if (k.startsWith('camp_imp:')) bump(byCampaign, k.slice(9), 'imp', n);
            else if (k.startsWith('camp_clk:')) bump(byCampaign, k.slice(9), 'clk', n);
            else if (k.startsWith('net_alloc:')) {
              const id = k.slice(10) as AllocationNetworkId;
              if (byNetwork[id]) byNetwork[id].allocations += n;
            } else if (k.startsWith('net_imp:')) {
              const id = k.slice(8) as AllocationNetworkId;
              if (byNetwork[id]) byNetwork[id].impressions += n;
            } else if (k.startsWith('net_clk:')) {
              const id = k.slice(8) as AllocationNetworkId;
              if (byNetwork[id]) byNetwork[id].clicks += n;
            } else if (k.startsWith('net_err:')) {
              const id = k.slice(8) as AllocationNetworkId;
              if (byNetwork[id]) byNetwork[id].errors += n;
            } else if (k.startsWith('net_fb:')) {
              const id = k.slice(7) as AllocationNetworkId;
              if (byNetwork[id]) byNetwork[id].fallbacks += n;
            } else if (k.startsWith('net_lat_sum:')) {
              const id = k.slice(12);
              latSums[id] = (latSums[id] || 0) + n;
            } else if (k.startsWith('net_lat_cnt:')) {
              const id = k.slice(12);
              latCnts[id] = (latCnts[id] || 0) + n;
            }
          }
        }
        totalImp += dayImp;
        totalClk += dayClk;
        series.push({ label: dates[idx].slice(5), value: dayImp, secondary: dayClk });
      });

      for (const map of [byAd, byPosition, byDevice, byPage, byCampaign]) {
        for (const rec of Object.values(map)) {
          rec.ctr = pctCtr(rec.clicks, rec.impressions);
        }
      }

      const netImpTotal = Object.values(byNetwork).reduce((s, r) => s + r.impressions, 0);
      const netAllocTotal = Object.values(byNetwork).reduce((s, r) => s + r.allocations, 0);
      const shareDenom = netImpTotal > 0 ? netImpTotal : netAllocTotal;
      const nowMs = Date.now();
      for (const n of ALLOCATION_NETWORKS) {
        const rec = byNetwork[n.id];
        rec.ctr = pctCtr(rec.clicks, rec.impressions);
        const num = netImpTotal > 0 ? rec.impressions : rec.allocations;
        rec.actualSharePct = shareDenom > 0 ? Math.round((num / shareDenom) * 10000) / 100 : 0;
        const attempts = Math.max(rec.allocations, rec.impressions + rec.errors);
        rec.fillRatePct = attempts > 0 ? Math.round((rec.impressions / attempts) * 10000) / 100 : 0;
        const healthDenom = rec.impressions + rec.errors;
        rec.availabilityPct = healthDenom > 0 ? Math.round((rec.impressions / healthDenom) * 10000) / 100 : 100;
        rec.avgLatencyMs = latCnts[n.id] > 0 ? Math.round(latSums[n.id] / latCnts[n.id]) : 0;
        const h = healthMap[n.id];
        rec.cooldownUntil = h?.cooldownUntil && h.cooldownUntil > nowMs ? h.cooldownUntil : null;
        rec.degraded = Boolean(rec.cooldownUntil);
      }
    } catch {
      // return empty real analytics on Redis error
    }
  }

  return {
    range,
    dates,
    totals: { impressions: totalImp, clicks: totalClk, ctr: pctCtr(totalClk, totalImp) },
    series,
    byAd,
    byPosition,
    byDevice,
    byPage,
    byCampaign,
    byNetwork,
  };
}
