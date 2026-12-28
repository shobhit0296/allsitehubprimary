import { NextRequest, NextResponse } from 'next/server';
import { readAdsConfig, recordAdEvent, recordNetworkEvent } from '@/lib/ads';
import { requestIp } from '@/lib/admin-auth';
import { ALLOCATION_NETWORKS, type AllocationNetworkId } from '@/lib/traffic-allocator';

export const dynamic = 'force-dynamic';

const VALID_POSITIONS = new Set([
  'header_banner',
  'homepage_banner',
  'sidebar',
  'in_content',
  'category_banner',
  'listing_banner',
  'footer_banner',
  'sponsored_listing',
]);

const VALID_NETWORKS = new Set<AllocationNetworkId>(ALLOCATION_NETWORKS.map(n => n.id));

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      adId?: string;
      networkId?: string;
      event?: string;
      device?: string;
      pageGroup?: string;
      latencyMs?: number;
    } | null;

    if (!body?.event) {
      return NextResponse.json({ error: 'event required' }, { status: 400 });
    }

    const device: 'desktop' | 'mobile' = body.device === 'mobile' ? 'mobile' : 'desktop';
    const rawPage = typeof body.pageGroup === 'string' ? body.pageGroup.trim() : '/';
    const pageGroup =
      rawPage.startsWith('/category') || rawPage === 'category' ? 'category' :
      rawPage.startsWith('/site') || rawPage === 'listing' ? 'listing' :
      rawPage.startsWith('/recent') ? 'recent' :
      rawPage.startsWith('/collections') ? 'collections' :
      'homepage';

    // Network-level tracking events
    if (
      body.event === 'network_impression' ||
      body.event === 'network_click' ||
      body.event === 'network_error' ||
      body.event === 'network_fallback'
    ) {
      if (!body.networkId || !VALID_NETWORKS.has(body.networkId as AllocationNetworkId)) {
        return NextResponse.json({ error: 'valid networkId required' }, { status: 400 });
      }
      const evMap = {
        network_impression: 'impression',
        network_click: 'click',
        network_error: 'error',
        network_fallback: 'fallback',
      } as const;
      const config = await readAdsConfig();
      const res = await recordNetworkEvent({
        networkId: body.networkId as AllocationNetworkId,
        event: evMap[body.event],
        pageType: pageGroup,
        device,
        ip: requestIp(req),
        latencyMs: typeof body.latencyMs === 'number' ? body.latencyMs : undefined,
        cooldownSeconds: config.trafficDistribution.optimization.healthCooldownSeconds,
      });
      return NextResponse.json(res, { status: res.recorded ? 200 : 202 });
    }

    // Managed ad-unit tracking events
    if (!body.adId || typeof body.adId !== 'string') {
      return NextResponse.json({ error: 'adId required' }, { status: 400 });
    }
    if (body.event !== 'impression' && body.event !== 'click') {
      return NextResponse.json({ error: 'invalid event' }, { status: 400 });
    }

    const config = await readAdsConfig();
    const ad = config.ads.find(a => a.id === body.adId);
    if (!ad) {
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    const position = VALID_POSITIONS.has(ad.position) ? ad.position : 'in_content';
    const [adRes] = await Promise.all([
      recordAdEvent({
        adId: ad.id,
        event: body.event,
        position,
        device,
        pageGroup,
        campaignId: ad.campaignId,
        ip: requestIp(req),
      }),
      // Mirror managed ad events under 'direct' network metrics for unified RPM/share reporting
      recordNetworkEvent({
        networkId: 'direct',
        event: body.event,
        pageType: pageGroup,
        device,
        ip: requestIp(req),
      }),
    ]);

    return NextResponse.json(adRes, { status: adRes.recorded ? 200 : 202 });
  } catch {
    return NextResponse.json({ recorded: false }, { status: 200 });
  }
}
