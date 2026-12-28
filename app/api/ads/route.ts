import { NextResponse } from 'next/server';
import { readAdsConfig, readAdTotals, getPublicAdsSummary } from '@/lib/ads';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [config, totals] = await Promise.all([readAdsConfig(), readAdTotals()]);
    return NextResponse.json(getPublicAdsSummary(config, totals), {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
        'CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        'Cloudflare-CDN-Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    });
  } catch {
    return NextResponse.json(
      { globalEnabled: true, globalPaused: false, desktopEnabled: true, mobileEnabled: true, maxAdsPerPage: 4, rotationMode: 'priority', disabledPositions: [], excludedPages: ['/donate', '/support'], excludedCategories: [], consentRequired: false, ads: [] },
      { status: 200 }
    );
  }
}
