import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';
import { readDB } from '@/lib/db';
import { safeFetch } from '@/lib/url-safety';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ panel: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return new NextResponse(null, { status: 404 });
  if (!isAdminRequest(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { siteIds?: string[]; limit?: number };
  const db = await readDB({ bypassCache: true });

  const limit = Math.max(1, Math.min(20, Number(body.limit) || 12));
  const targets = Array.isArray(body.siteIds) && body.siteIds.length > 0
    ? db.sites.filter(s => body.siteIds!.includes(s.id)).slice(0, limit)
    : db.sites.filter(s => !s.isHidden).slice(0, limit);

  const results = await Promise.all(
    targets.map(async site => {
      const started = Date.now();
      let res = await safeFetch(site.url, { method: 'HEAD', timeoutMs: 5500 });
      // Fallback to GET if server rejects HEAD (403/405)
      if (res.status === 405 || res.status === 403 || (!res.ok && res.status === 0 && !res.error?.includes('blocked'))) {
        res = await safeFetch(site.url, { method: 'GET', timeoutMs: 5500, maxBytes: 4096 });
      }
      return {
        id: site.id,
        name: site.name,
        url: site.url,
        category: site.category,
        ok: res.ok,
        status: res.status,
        finalUrl: res.finalUrl,
        redirects: res.redirects,
        latencyMs: Date.now() - started,
        error: res.ok ? undefined : (res.error || `HTTP ${res.status}`),
        checkedAt: Date.now(),
      };
    })
  );

  return NextResponse.json({
    checked: results.length,
    healthy: results.filter(r => r.ok).length,
    broken: results.filter(r => !r.ok).length,
    results,
  });
}
