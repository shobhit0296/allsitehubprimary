import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';
import { generateId, purgeCloudflareCache } from '@/lib/db';
import { sanitizeHref } from '@/lib/url-safety';
import {
  AD_POSITIONS,
  computeAdLifecycle,
  computeCampaignLifecycle,
  queryAdAnalytics,
  readAdsConfig,
  readAdTotals,
  writeAdsConfig,
  type AdCampaign,
  type AdDeviceTarget,
  type AdPosition,
  type AdType,
  type Advertisement,
} from '@/lib/ads';
import {
  ALLOCATION_NETWORKS,
  DEFAULT_TRAFFIC_DISTRIBUTION,
  allocateNetwork,
  computeNormalizedShares,
  computeOptimizedAllocation,
  getEffectiveRule,
  mergeTrafficDistribution,
  type AllocationDevice,
  type AllocationNetworkId,
  type AllocationPageType,
  type TrafficDistributionConfig,
} from '@/lib/traffic-allocator';

export const dynamic = 'force-dynamic';

const NOT_FOUND = () => new NextResponse(null, { status: 404 });
const UNAUTHORIZED = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const VALID_POSITIONS = new Set(AD_POSITIONS.map(p => p.id));
const VALID_TYPES = new Set<AdType>(['image', 'text', 'html', 'sponsored']);
const VALID_DEVICES = new Set<AdDeviceTarget>(['all', 'desktop', 'mobile']);

type Params = { params: Promise<{ panel: string }> };

async function guard(req: NextRequest, params: Params['params']) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return NOT_FOUND();
  if (!isAdminRequest(req)) return UNAUTHORIZED();
  return null;
}

function revalidatePublicAds() {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/recent');
    revalidatePath('/category/[slug]', 'page');
    revalidatePath('/site/[id]', 'page');
    revalidatePath('/api/ads');
  } catch {}
}

function sanitizeAdPayload(body: Partial<Advertisement>, existing?: Advertisement): Advertisement | { error: string } {
  const name = String(body.name ?? existing?.name ?? '').trim().slice(0, 100);
  const title = String(body.title ?? existing?.title ?? name).trim().slice(0, 140);
  if (!name) return { error: 'Ad name is required.' };
  const type = (body.type ?? existing?.type ?? 'image') as AdType;
  if (!VALID_TYPES.has(type)) return { error: 'Invalid ad type.' };
  const position = (body.position ?? existing?.position ?? 'homepage_banner') as AdPosition;
  if (!VALID_POSITIONS.has(position)) return { error: 'Invalid ad position.' };

  const rawDest = String(body.destinationUrl ?? existing?.destinationUrl ?? '').trim();
  const dest = type === 'html' && !rawDest ? '' : sanitizeHref(rawDest);
  if (type !== 'html' && !dest) {
    return { error: 'Valid destination URL (http://, https://, or relative /) is required.' };
  }

  const imageUrlRaw = body.imageUrl !== undefined ? body.imageUrl : existing?.imageUrl;
  const imageUrl = imageUrlRaw ? sanitizeHref(String(imageUrlRaw)) : '';
  if (imageUrlRaw && String(imageUrlRaw).trim() && !imageUrl) {
    return { error: 'Invalid banner image URL.' };
  }

  const deviceTarget = (body.deviceTarget ?? existing?.deviceTarget ?? 'all') as AdDeviceTarget;
  const priorityNum = Number(body.priority ?? existing?.priority ?? 50);
  const maxImpRaw = body.maxImpressions !== undefined ? body.maxImpressions : existing?.maxImpressions;
  const maxImpressions =
    maxImpRaw === null || maxImpRaw === undefined || String(maxImpRaw) === ''
      ? null
      : Math.max(0, Math.round(Number(maxImpRaw) || 0));

  const targetPages = Array.isArray(body.targetPages)
    ? Array.from(new Set(body.targetPages.map(p => String(p).trim()).filter(Boolean)))
    : existing?.targetPages ?? ['all'];
  const targetCategories = Array.isArray(body.targetCategories)
    ? Array.from(new Set(body.targetCategories.map(c => String(c).trim()).filter(Boolean)))
    : existing?.targetCategories ?? [];

  const now = Date.now();
  return {
    id: existing?.id ?? generateId(),
    name,
    advertiser: String(body.advertiser ?? existing?.advertiser ?? '').trim().slice(0, 80),
    campaignId: body.campaignId !== undefined ? (String(body.campaignId).trim() || undefined) : existing?.campaignId,
    type,
    position,
    imageUrl: imageUrl || undefined,
    destinationUrl: dest,
    title: title || name,
    description: String(body.description ?? existing?.description ?? '').trim().slice(0, 260) || undefined,
    ctaText: String(body.ctaText ?? existing?.ctaText ?? 'Learn More').trim().slice(0, 40) || undefined,
    customHtml: body.customHtml !== undefined ? String(body.customHtml).slice(0, 15_000) : existing?.customHtml,
    startDate: body.startDate !== undefined ? String(body.startDate).trim() || undefined : existing?.startDate,
    expiryDate: body.expiryDate !== undefined ? String(body.expiryDate).trim() || undefined : existing?.expiryDate,
    status: (body.status ?? existing?.status ?? 'active') === 'paused' ? 'paused' : 'active',
    priority: Number.isFinite(priorityNum) ? Math.max(1, Math.min(100, Math.round(priorityNum))) : 50,
    targetPages: targetPages.length ? targetPages : ['all'],
    targetCategories,
    deviceTarget: VALID_DEVICES.has(deviceTarget) ? deviceTarget : 'all',
    maxImpressions,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  const url = new URL(req.url);
  const rangeParam = url.searchParams.get('range') || '7d';
  const range =
    rangeParam === 'today' || rangeParam === '30d' || rangeParam === 'custom' ? rangeParam : '7d';
  const from = url.searchParams.get('from') || undefined;
  const to = url.searchParams.get('to') || undefined;

  const [config, totals, analytics] = await Promise.all([
    readAdsConfig({ bypassCache: true }),
    readAdTotals(),
    queryAdAnalytics(range, from, to),
  ]);

  const now = Date.now();
  const adsWithMetrics = config.ads.map(ad => {
    const t = totals[ad.id] || { impressions: 0, clicks: 0 };
    const ctr = t.impressions > 0 ? Math.round((t.clicks / t.impressions) * 10000) / 100 : 0;
    return {
      ...ad,
      lifecycle: computeAdLifecycle(ad, config.campaigns, t.impressions, now),
      impressions: t.impressions,
      clicks: t.clicks,
      ctr,
    };
  });

  const campaignsWithLifecycle = config.campaigns.map(c => ({
    ...c,
    lifecycle: computeCampaignLifecycle(c, now),
    linkedAds: config.ads.filter(a => a.campaignId === c.id).length,
    impressions: analytics.byCampaign[c.id]?.impressions ?? 0,
    clicks: analytics.byCampaign[c.id]?.clicks ?? 0,
    ctr: analytics.byCampaign[c.id]?.ctr ?? 0,
  }));

  const summary = {
    total: adsWithMetrics.length,
    active: adsWithMetrics.filter(a => a.lifecycle === 'active').length,
    paused: adsWithMetrics.filter(a => a.lifecycle === 'paused').length,
    scheduled: adsWithMetrics.filter(a => a.lifecycle === 'scheduled').length,
    expired: adsWithMetrics.filter(a => a.lifecycle === 'expired').length,
    capped: adsWithMetrics.filter(a => a.lifecycle === 'capped').length,
    displayedNow:
      config.globalEnabled && !config.globalPaused
        ? adsWithMetrics.filter(a => a.lifecycle === 'active' && !config.disabledPositions.includes(a.position)).length
        : 0,
  };

  return NextResponse.json({
    config,
    ads: adsWithMetrics,
    campaigns: campaignsWithLifecycle,
    summary,
    analytics,
  });
}

export async function POST(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  const body = (await req.json().catch(() => ({}))) as {
    entity?: 'ad' | 'campaign' | 'duplicate_ad' | 'simulate_allocation' | 'run_optimization' | 'reset_distribution';
    data?: Record<string, unknown>;
    id?: string;
  };

  const config = await readAdsConfig({ bypassCache: true });

  if (body.entity === 'reset_distribution') {
    config.trafficDistribution = structuredClone(DEFAULT_TRAFFIC_DISTRIBUTION);
    await writeAdsConfig(config);
    revalidatePublicAds();
    purgeCloudflareCache(['https://allsitehub.site/', 'https://www.allsitehub.site/', 'https://www.allsitehub.site/api/ads']).catch(() => {});
    return NextResponse.json({ success: true, trafficDistribution: config.trafficDistribution });
  }

  if (body.entity === 'run_optimization') {
    const td = body.data?.draftConfig
      ? mergeTrafficDistribution(body.data.draftConfig as Partial<TrafficDistributionConfig>)
      : config.trafficDistribution;
    const analytics = await queryAdAnalytics('7d');
    const externalEnabledMap: Partial<Record<AllocationNetworkId, boolean>> = {
      monetag: config.networks.monetag.enabled,
      adsterraPopunder: config.networks.adsterraPopunder.enabled,
      adsCoreTopScroll: config.networks.adsCoreTopScroll.enabled,
      cleverCoreTopScroll: config.networks.cleverCoreTopScroll.enabled,
      adsense: config.networks.adsense.enabled && Boolean(config.networks.adsense.publisherId),
      direct: true,
    };

    const optRes = computeOptimizedAllocation(td, analytics.byNetwork, externalEnabledMap);
    const now = Date.now();
    const updatedEntries = td.entries.map(e => ({
      ...e,
      weight: optRes.weights[e.networkId] ?? e.weight,
    }));
    const nextHistory = [
      {
        timestamp: now,
        strategy: td.routingStrategy,
        weights: optRes.weights,
        reason: optRes.summaryReason,
      },
      ...(td.optimization.history || []),
    ].slice(0, 20);

    config.trafficDistribution = mergeTrafficDistribution({
      ...td,
      entries: optRes.usedPerformanceData ? updatedEntries : td.entries,
      optimization: {
        ...td.optimization,
        lastOptimizedAt: now,
        lastReason: optRes.summaryReason,
        networkReasons: optRes.reasons,
        lastOptimizedWeights: optRes.weights,
        history: nextHistory,
      },
    });
    await writeAdsConfig(config);
    revalidatePublicAds();
    purgeCloudflareCache(['https://allsitehub.site/', 'https://www.allsitehub.site/', 'https://www.allsitehub.site/api/ads']).catch(() => {});

    return NextResponse.json({
      success: true,
      result: optRes,
      trafficDistribution: config.trafficDistribution,
    });
  }

  if (body.entity === 'simulate_allocation') {
    const d = (body.data || {}) as {
      pageType?: AllocationPageType;
      device?: AllocationDevice;
      samples?: number;
      exclude?: AllocationNetworkId[];
      draftConfig?: Partial<TrafficDistributionConfig>;
    };
    const td = d.draftConfig ? mergeTrafficDistribution(d.draftConfig) : config.trafficDistribution;
    const pageType: AllocationPageType =
      d.pageType === 'homepage' || d.pageType === 'category' || d.pageType === 'listing' ? d.pageType : 'homepage';
    const device: AllocationDevice = d.device === 'mobile' ? 'mobile' : 'desktop';
    const samples = Math.max(100, Math.min(5000, Math.round(Number(d.samples) || 1000)));
    const exclude = Array.isArray(d.exclude) ? d.exclude : [];

    const externalEnabledMap: Partial<Record<AllocationNetworkId, boolean>> = {
      monetag: config.networks.monetag.enabled,
      adsterraPopunder: config.networks.adsterraPopunder.enabled,
      adsCoreTopScroll: config.networks.adsCoreTopScroll.enabled,
      cleverCoreTopScroll: config.networks.cleverCoreTopScroll.enabled,
      adsense: config.networks.adsense.enabled && Boolean(config.networks.adsense.publisherId),
      direct: true,
    };

    const counts: Record<AllocationNetworkId, number> = {
      monetag: 0,
      adsterraPopunder: 0,
      adsCoreTopScroll: 0,
      cleverCoreTopScroll: 0,
      adsense: 0,
      direct: 0,
    };
    let unassigned = 0;
    let fallbackHits = 0;

    let sampleDecision = null;
    for (let i = 0; i < samples; i++) {
      const dec = allocateNetwork(td, {
        pageType,
        device,
        seed: `sim:${pageType}:${device}:${i}`,
        externalEnabledMap,
        exclude,
      });
      if (i === 0) sampleDecision = dec;
      if (dec.selected) counts[dec.selected]++;
      else unassigned++;
      if (dec.usedFallback) fallbackHits++;
    }

    const effective = getEffectiveRule(td, { pageType, device });
    const shares = computeNormalizedShares(effective.entries, td.redistributeDisabled, externalEnabledMap, exclude);

    return NextResponse.json({
      dryRun: true,
      pageType,
      device,
      scope: effective.scope,
      samples,
      fallbackHits,
      unassigned,
      sampleFallbackChain: sampleDecision?.fallbackChain || [],
      results: ALLOCATION_NETWORKS.map(n => ({
        networkId: n.id,
        label: n.shortLabel,
        expectedPct: shares.find(s => s.networkId === n.id)?.effectivePct ?? 0,
        simulatedCount: counts[n.id],
        simulatedPct: Math.round((counts[n.id] / samples) * 10000) / 100,
      })),
    });
  }

  if (body.entity === 'campaign') {
    const raw = (body.data || {}) as Partial<AdCampaign>;
    const name = String(raw.name || '').trim().slice(0, 100);
    if (!name) return NextResponse.json({ error: 'Campaign name is required.' }, { status: 400 });
    const now = Date.now();
    const campaign: AdCampaign = {
      id: generateId(),
      name,
      advertiser: String(raw.advertiser || '').trim().slice(0, 80),
      startDate: raw.startDate ? String(raw.startDate).trim() : undefined,
      endDate: raw.endDate ? String(raw.endDate).trim() : undefined,
      status: raw.status === 'paused' ? 'paused' : raw.status === 'archived' ? 'archived' : 'active',
      priority: Math.max(1, Math.min(100, Math.round(Number(raw.priority) || 50))),
      notes: raw.notes ? String(raw.notes).trim().slice(0, 300) : undefined,
      createdAt: now,
      updatedAt: now,
    };
    config.campaigns.unshift(campaign);
    await writeAdsConfig(config);
    revalidatePublicAds();
    return NextResponse.json({ success: true, campaign }, { status: 201 });
  }

  if (body.entity === 'duplicate_ad' && body.id) {
    const source = config.ads.find(a => a.id === body.id);
    if (!source) return NextResponse.json({ error: 'Ad not found.' }, { status: 404 });
    const now = Date.now();
    const copy: Advertisement = {
      ...source,
      id: generateId(),
      name: `${source.name} (Copy)`.slice(0, 100),
      status: 'paused',
      createdAt: now,
      updatedAt: now,
    };
    config.ads.unshift(copy);
    await writeAdsConfig(config);
    revalidatePublicAds();
    return NextResponse.json({ success: true, ad: copy }, { status: 201 });
  }

  const sanitized = sanitizeAdPayload((body.data || body) as Partial<Advertisement>);
  if ('error' in sanitized) {
    return NextResponse.json({ error: sanitized.error }, { status: 400 });
  }

  config.ads.unshift(sanitized);
  await writeAdsConfig(config);
  revalidatePublicAds();
  return NextResponse.json({ success: true, ad: sanitized }, { status: 201 });
}

export async function PUT(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  const body = (await req.json().catch(() => ({}))) as {
    entity?: 'ad' | 'campaign' | 'controls' | 'networks' | 'ads_txt' | 'traffic_distribution';
    id?: string;
    data?: Record<string, unknown>;
  };

  const config = await readAdsConfig({ bypassCache: true });

  if (body.entity === 'traffic_distribution') {
    const merged = mergeTrafficDistribution((body.data || {}) as Partial<TrafficDistributionConfig>);
    config.trafficDistribution = merged;
    await writeAdsConfig(config);
    revalidatePublicAds();
    purgeCloudflareCache([
      'https://allsitehub.site/',
      'https://www.allsitehub.site/',
      'https://www.allsitehub.site/api/ads',
    ]).catch(() => {});
    return NextResponse.json({ success: true, trafficDistribution: merged });
  }

  if (body.entity === 'controls') {
    const d = (body.data || {}) as Record<string, unknown>;
    if (typeof d.globalEnabled === 'boolean') config.globalEnabled = d.globalEnabled;
    if (typeof d.globalPaused === 'boolean') config.globalPaused = d.globalPaused;
    if (typeof d.desktopEnabled === 'boolean') config.desktopEnabled = d.desktopEnabled;
    if (typeof d.mobileEnabled === 'boolean') config.mobileEnabled = d.mobileEnabled;
    if (typeof d.consentRequired === 'boolean') config.consentRequired = d.consentRequired;
    if (d.maxAdsPerPage !== undefined) {
      config.maxAdsPerPage = Math.max(0, Math.min(12, Math.round(Number(d.maxAdsPerPage) || 0)));
    }
    if (d.rotationMode === 'priority' || d.rotationMode === 'round_robin' || d.rotationMode === 'random') {
      config.rotationMode = d.rotationMode;
    }
    if (Array.isArray(d.disabledPositions)) {
      config.disabledPositions = d.disabledPositions.filter((p): p is AdPosition => VALID_POSITIONS.has(p as AdPosition));
    }
    if (Array.isArray(d.excludedPages)) {
      config.excludedPages = Array.from(
        new Set(['/donate', '/support', ...d.excludedPages.map(p => String(p).trim()).filter(Boolean)])
      );
    }
    if (Array.isArray(d.excludedCategories)) {
      config.excludedCategories = d.excludedCategories.map(c => String(c).trim()).filter(Boolean);
    }
    await writeAdsConfig(config);
    revalidatePublicAds();
    purgeCloudflareCache(['https://allsitehub.site/', 'https://www.allsitehub.site/', 'https://www.allsitehub.site/api/ads']).catch(() => {});
    return NextResponse.json({ success: true, config });
  }

  if (body.entity === 'networks') {
    const d = (body.data || {}) as Record<string, Record<string, unknown>>;
    if (d.monetag) {
      config.networks.monetag = {
        ...config.networks.monetag,
        enabled: typeof d.monetag.enabled === 'boolean' ? d.monetag.enabled : config.networks.monetag.enabled,
        zoneId: String(d.monetag.zoneId ?? config.networks.monetag.zoneId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40),
        scriptUrl: sanitizeHref(String(d.monetag.scriptUrl ?? config.networks.monetag.scriptUrl)) || config.networks.monetag.scriptUrl,
        excludePaths: Array.isArray(d.monetag.excludePaths) ? d.monetag.excludePaths.map(String) : config.networks.monetag.excludePaths,
      };
    }
    if (d.adsterraPopunder) {
      config.networks.adsterraPopunder = {
        ...config.networks.adsterraPopunder,
        enabled: typeof d.adsterraPopunder.enabled === 'boolean' ? d.adsterraPopunder.enabled : config.networks.adsterraPopunder.enabled,
        scriptUrl: sanitizeHref(String(d.adsterraPopunder.scriptUrl ?? config.networks.adsterraPopunder.scriptUrl)) || config.networks.adsterraPopunder.scriptUrl,
        excludePaths: Array.isArray(d.adsterraPopunder.excludePaths) ? d.adsterraPopunder.excludePaths.map(String) : config.networks.adsterraPopunder.excludePaths,
      };
    }
    if (d.adsCoreTopScroll) {
      config.networks.adsCoreTopScroll = {
        ...config.networks.adsCoreTopScroll,
        enabled: typeof d.adsCoreTopScroll.enabled === 'boolean' ? d.adsCoreTopScroll.enabled : config.networks.adsCoreTopScroll.enabled,
        loaderId: String(d.adsCoreTopScroll.loaderId ?? config.networks.adsCoreTopScroll.loaderId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60),
        scriptUrl: sanitizeHref(String(d.adsCoreTopScroll.scriptUrl ?? config.networks.adsCoreTopScroll.scriptUrl)) || config.networks.adsCoreTopScroll.scriptUrl,
        excludePaths: Array.isArray(d.adsCoreTopScroll.excludePaths) ? d.adsCoreTopScroll.excludePaths.map(String) : config.networks.adsCoreTopScroll.excludePaths,
      };
    }
    if (d.cleverCoreTopScroll) {
      config.networks.cleverCoreTopScroll = {
        ...config.networks.cleverCoreTopScroll,
        enabled: typeof d.cleverCoreTopScroll.enabled === 'boolean' ? d.cleverCoreTopScroll.enabled : config.networks.cleverCoreTopScroll.enabled,
        loaderId: String(d.cleverCoreTopScroll.loaderId ?? config.networks.cleverCoreTopScroll.loaderId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60),
        scriptUrl: sanitizeHref(String(d.cleverCoreTopScroll.scriptUrl ?? config.networks.cleverCoreTopScroll.scriptUrl)) || config.networks.cleverCoreTopScroll.scriptUrl,
        excludePaths: Array.isArray(d.cleverCoreTopScroll.excludePaths) ? d.cleverCoreTopScroll.excludePaths.map(String) : config.networks.cleverCoreTopScroll.excludePaths,
      };
    }
    if (d.vpnAffiliate) {
      config.networks.vpnAffiliate = {
        enabled: typeof d.vpnAffiliate.enabled === 'boolean' ? d.vpnAffiliate.enabled : config.networks.vpnAffiliate.enabled,
        label: String(d.vpnAffiliate.label ?? config.networks.vpnAffiliate.label).trim().slice(0, 40) || 'NordVPN',
        affiliateUrl: sanitizeHref(String(d.vpnAffiliate.affiliateUrl ?? config.networks.vpnAffiliate.affiliateUrl)) || config.networks.vpnAffiliate.affiliateUrl,
        badge: String(d.vpnAffiliate.badge ?? config.networks.vpnAffiliate.badge).trim().slice(0, 24),
        headline: String(d.vpnAffiliate.headline ?? config.networks.vpnAffiliate.headline).trim().slice(0, 120),
        subtext: String(d.vpnAffiliate.subtext ?? config.networks.vpnAffiliate.subtext).trim().slice(0, 160),
      };
    }
    if (d.adsense) {
      config.networks.adsense = {
        enabled: typeof d.adsense.enabled === 'boolean' ? d.adsense.enabled : config.networks.adsense.enabled,
        publisherId: String(d.adsense.publisherId ?? config.networks.adsense.publisherId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40),
        autoAds: typeof d.adsense.autoAds === 'boolean' ? d.adsense.autoAds : config.networks.adsense.autoAds,
      };
    }
    if (d.customTag) {
      config.networks.customTag = {
        ...config.networks.customTag,
        enabled: typeof d.customTag.enabled === 'boolean' ? d.customTag.enabled : config.networks.customTag.enabled,
        label: String(d.customTag.label ?? config.networks.customTag.label).trim().slice(0, 60) || 'Custom Tag',
        scriptUrl: sanitizeHref(String(d.customTag.scriptUrl ?? config.networks.customTag.scriptUrl)) || config.networks.customTag.scriptUrl,
        excludePaths: Array.isArray(d.customTag.excludePaths) ? d.customTag.excludePaths.map(String) : config.networks.customTag.excludePaths,
        delayMs: d.customTag.delayMs !== undefined ? Math.max(0, Math.min(15000, Math.round(Number(d.customTag.delayMs) || 0))) : (config.networks.customTag.delayMs ?? 1500),
        cooldownMinutes: d.customTag.cooldownMinutes !== undefined ? Math.max(0, Math.min(1440, Math.round(Number(d.customTag.cooldownMinutes) || 0))) : (config.networks.customTag.cooldownMinutes ?? 8),
        maxLoadsPerSession: d.customTag.maxLoadsPerSession !== undefined ? Math.max(0, Math.min(50, Math.round(Number(d.customTag.maxLoadsPerSession) || 0))) : (config.networks.customTag.maxLoadsPerSession ?? 2),
        requireInteraction: typeof d.customTag.requireInteraction === 'boolean' ? d.customTag.requireInteraction : Boolean(config.networks.customTag.requireInteraction),
      };
    }
    await writeAdsConfig(config);
    revalidatePublicAds();
    purgeCloudflareCache(['https://allsitehub.site/', 'https://www.allsitehub.site/', 'https://www.allsitehub.site/api/ads']).catch(() => {});
    return NextResponse.json({ success: true, config });
  }

  if (body.entity === 'ads_txt') {
    const content = String(body.data?.content ?? '').trim().slice(0, 20_000);
    if (!content) return NextResponse.json({ error: 'ads.txt content cannot be empty.' }, { status: 400 });
    config.adsTxtContent = content;
    await writeAdsConfig(config);
    return NextResponse.json({ success: true, adsTxtContent: config.adsTxtContent });
  }

  if (body.entity === 'campaign') {
    const id = body.id || String(body.data?.id || '');
    const idx = config.campaigns.findIndex(c => c.id === id);
    if (idx === -1) return NextResponse.json({ error: 'Campaign not found.' }, { status: 404 });
    const raw = (body.data || {}) as Partial<AdCampaign>;
    const current = config.campaigns[idx];
    config.campaigns[idx] = {
      ...current,
      name: raw.name !== undefined ? String(raw.name).trim().slice(0, 100) || current.name : current.name,
      advertiser: raw.advertiser !== undefined ? String(raw.advertiser).trim().slice(0, 80) : current.advertiser,
      startDate: raw.startDate !== undefined ? String(raw.startDate).trim() || undefined : current.startDate,
      endDate: raw.endDate !== undefined ? String(raw.endDate).trim() || undefined : current.endDate,
      status:
        raw.status === 'active' || raw.status === 'paused' || raw.status === 'archived'
          ? raw.status
          : current.status,
      priority: raw.priority !== undefined ? Math.max(1, Math.min(100, Math.round(Number(raw.priority) || 50))) : current.priority,
      notes: raw.notes !== undefined ? String(raw.notes).trim().slice(0, 300) || undefined : current.notes,
      updatedAt: Date.now(),
    };
    await writeAdsConfig(config);
    revalidatePublicAds();
    return NextResponse.json({ success: true, campaign: config.campaigns[idx] });
  }

  // Update ad
  const id = body.id || String(body.data?.id || '');
  const idx = config.ads.findIndex(a => a.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Ad not found.' }, { status: 404 });
  const sanitized = sanitizeAdPayload((body.data || body) as Partial<Advertisement>, config.ads[idx]);
  if ('error' in sanitized) {
    return NextResponse.json({ error: sanitized.error }, { status: 400 });
  }
  config.ads[idx] = sanitized;
  await writeAdsConfig(config);
  revalidatePublicAds();
  return NextResponse.json({ success: true, ad: sanitized });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  const url = new URL(req.url);
  const entity = url.searchParams.get('entity') || 'ad';
  const id = url.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  const config = await readAdsConfig({ bypassCache: true });

  if (entity === 'campaign') {
    config.campaigns = config.campaigns.filter(c => c.id !== id);
    config.ads = config.ads.map(a => (a.campaignId === id ? { ...a, campaignId: undefined } : a));
  } else {
    config.ads = config.ads.filter(a => a.id !== id);
  }

  await writeAdsConfig(config);
  revalidatePublicAds();
  return NextResponse.json({ success: true });
}
