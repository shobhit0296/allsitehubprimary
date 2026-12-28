import { NextRequest, NextResponse } from 'next/server';
import {
  readAdsConfig,
  readNetworkHealth,
  queryAdAnalytics,
  recordNetworkEvent,
  hashVisitorKey,
} from '@/lib/ads';
import { requestIp } from '@/lib/admin-auth';
import {
  ALLOCATION_NETWORKS,
  allocateNetwork,
  classifyPageType,
  type AllocationDevice,
  type AllocationNetworkId,
  type NetworkPerformanceInput,
} from '@/lib/traffic-allocator';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const pathname = url.searchParams.get('path') || '/';
    const deviceParam = url.searchParams.get('device');
    const device: AllocationDevice = deviceParam === 'mobile' ? 'mobile' : 'desktop';
    const sessionToken = (url.searchParams.get('sid') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    const skipTrack = url.searchParams.get('dry') === '1';

    const [config, health] = await Promise.all([readAdsConfig(), readNetworkHealth()]);
    if (!config.globalEnabled || config.globalPaused) {
      return NextResponse.json({ active: false, mode: config.trafficDistribution.mode, selected: null, fallbackChain: [] });
    }
    if (device === 'desktop' && !config.desktopEnabled) {
      return NextResponse.json({ active: false, mode: config.trafficDistribution.mode, selected: null, fallbackChain: [] });
    }
    if (device === 'mobile' && !config.mobileEnabled) {
      return NextResponse.json({ active: false, mode: config.trafficDistribution.mode, selected: null, fallbackChain: [] });
    }

    const pageType = classifyPageType(pathname);
    const ip = requestIp(req);
    const visitorHash = hashVisitorKey(ip);
    const bucketMin = Math.max(1, config.trafficDistribution.stickySessionMinutes || 1);
    const timeWindow =
      config.trafficDistribution.stickySessionMinutes > 0
        ? Math.floor(Date.now() / (bucketMin * 60_000))
        : Math.floor(Date.now() / 1000);

    const seed = sessionToken
      ? `${sessionToken}:${pageType}:${device}`
      : `${visitorHash}:${timeWindow}:${pageType}:${device}`;

    const now = Date.now();
    const degraded: AllocationNetworkId[] = [];
    for (const n of ALLOCATION_NETWORKS) {
      const h = health[n.id];
      if (h?.cooldownUntil && h.cooldownUntil > now) {
        degraded.push(n.id);
      }
    }

    const externalEnabledMap: Partial<Record<AllocationNetworkId, boolean>> = {
      monetag: config.networks.monetag.enabled,
      adsterraPopunder: config.networks.adsterraPopunder.enabled,
      adsCoreTopScroll: config.networks.adsCoreTopScroll.enabled,
      cleverCoreTopScroll: config.networks.cleverCoreTopScroll.enabled,
      adsense: config.networks.adsense.enabled && Boolean(config.networks.adsense.publisherId),
      direct: true,
    };

    // Only query 7d analytics when smart auto/hybrid optimization is actively turned on
    let metrics: Partial<Record<AllocationNetworkId, NetworkPerformanceInput>> | undefined;
    if (
      config.trafficDistribution.routingStrategy !== 'manual' &&
      config.trafficDistribution.optimization.enabled &&
      !config.trafficDistribution.optimization.paused
    ) {
      const analytics = await queryAdAnalytics('7d');
      metrics = analytics.byNetwork;
    }

    const decision = allocateNetwork(config.trafficDistribution, {
      pageType,
      device,
      seed,
      externalEnabledMap,
      exclude: degraded,
      metrics,
    });

    // If every enabled network happened to be in cooldown, allow half-open retry on highest priority
    const finalDecision =
      !decision.selected && degraded.length > 0
        ? allocateNetwork(config.trafficDistribution, {
            pageType,
            device,
            seed,
            externalEnabledMap,
            metrics,
          })
        : decision;

    if (!skipTrack && finalDecision.selected && config.trafficDistribution.mode === 'weighted_split') {
      await recordNetworkEvent({
        networkId: finalDecision.selected,
        event: 'allocation',
        pageType,
        device,
        ip,
        stickyMinutes: config.trafficDistribution.stickySessionMinutes,
        cooldownSeconds: config.trafficDistribution.optimization.healthCooldownSeconds,
      });
      if (finalDecision.usedFallback || degraded.length > 0) {
        await recordNetworkEvent({
          networkId: finalDecision.selected,
          event: 'fallback',
          pageType,
          device,
          ip,
        });
      }
    }

    return NextResponse.json(
      {
        active: true,
        mode: finalDecision.mode,
        strategy: finalDecision.strategy,
        scope: finalDecision.scope,
        selected: finalDecision.selected,
        usedFallback: finalDecision.usedFallback,
        degradedNetworks: degraded,
        fallbackChain: finalDecision.fallbackChain,
        timeouts: finalDecision.timeouts,
        stickySessionMinutes: config.trafficDistribution.stickySessionMinutes,
        pageType,
        device,
      },
      { headers: { 'Cache-Control': 'private, no-store, max-age=0' } }
    );
  } catch {
    return NextResponse.json({ active: false, selected: null, fallbackChain: [] }, { status: 200 });
  }
}
