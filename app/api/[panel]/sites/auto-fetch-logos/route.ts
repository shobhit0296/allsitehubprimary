/**
 * app/api/[panel]/sites/auto-fetch-logos/route.ts
 *
 * Parallel bulk favicon/logo resolver supporting:
 * - mode: 'missing' (default) — missing, external fallback, or broken local cache files
 * - mode: 'failed' — only sites marked failed or missing
 * - mode: 'selected' — specific siteIds[]
 * - mode: 'all' — all non-manual sites (or all including manual when includeManual=true)
 *
 * Protects manually uploaded/replaced logos (manualLogo === true) unless includeManual is explicitly true.
 */

import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { getCachedLogoPath, resolveWebsiteIcon } from '@/lib/logo-fetcher';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';

export const runtime = 'nodejs';

type Params = { params: Promise<{ panel: string }> };

const NOT_FOUND = () => new NextResponse(null, { status: 404 });
const UNAUTHORIZED = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

async function mapConcurrent<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i]);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export async function POST(req: NextRequest, { params }: Params) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return NOT_FOUND();
  if (!isAdminRequest(req)) return UNAUTHORIZED();

  try {
    const body = (await req.json().catch(() => ({}))) as {
      mode?: 'missing' | 'failed' | 'all' | 'selected';
      siteIds?: string[];
      includeManual?: boolean;
    };

    const mode = body.mode || 'missing';
    const includeManual = Boolean(body.includeManual);
    const selectedSet = new Set(Array.isArray(body.siteIds) ? body.siteIds : []);

    const db = await readDB({ bypassCache: true });
    let skippedManual = 0;

    const sitesToRefresh = db.sites.filter(site => {
      if (mode === 'selected') {
        if (!selectedSet.has(site.id)) return false;
        if (site.manualLogo && !includeManual) {
          skippedManual++;
          return false;
        }
        return true;
      }

      if (site.manualLogo && !includeManual) {
        skippedManual++;
        return false;
      }

      if (mode === 'all') return true;

      const fav = (site.faviconUrl ?? '').trim();
      const isMissing = !fav;
      const isFailed = site.iconStatus === 'failed';
      const isBrokenLocal = fav.startsWith('/logos/') && !getCachedLogoPath(site.domain);
      const isFallbackCdn =
        fav.includes('google.com/s2/favicons') ||
        fav.includes('duckduckgo.com') ||
        fav.includes('icon.horse') ||
        fav.includes('clearbit') ||
        fav.includes('gstatic.com');

      if (mode === 'failed') return isFailed || isMissing || isBrokenLocal;
      return isMissing || isFailed || isFallbackCdn || isBrokenLocal;
    });

    let updatedCount = 0;
    let fetchedCount = 0;
    let defaultCount = 0;
    let failedCount = 0;
    const results: Array<{ id: string; name: string; status: string; source: string; faviconUrl: string | null }> = [];

    if (sitesToRefresh.length > 0) {
      await mapConcurrent(sitesToRefresh, 8, async site => {
        try {
          const res = await resolveWebsiteIcon(site.domain || site.url, {
            force: mode === 'all' || mode === 'selected' || site.iconStatus === 'failed',
          });
          site.iconStatus = res.iconStatus;
          site.iconSource = res.iconSource;
          site.iconUpdatedAt = Date.now();
          if (res.faviconUrl) {
            site.faviconUrl = res.faviconUrl;
            site.customLogo = res.iconStatus === 'fetched';
            site.manualLogo = false;
            updatedCount++;
            if (res.iconStatus === 'fetched') fetchedCount++;
            else defaultCount++;
          } else {
            failedCount++;
          }
          results.push({
            id: site.id,
            name: site.name,
            status: res.iconStatus,
            source: res.iconSource,
            faviconUrl: res.faviconUrl,
          });
        } catch {
          site.iconStatus = 'failed';
          site.iconSource = 'error';
          site.iconUpdatedAt = Date.now();
          failedCount++;
          results.push({ id: site.id, name: site.name, status: 'failed', source: 'error', faviconUrl: null });
        }
      });

      await writeDB(db);
    }

    return NextResponse.json({
      success: true,
      mode,
      updatedCount,
      fetchedCount,
      defaultCount,
      failedCount,
      skippedManual,
      totalSites: db.sites.length,
      refreshedCandidates: sitesToRefresh.length,
      results,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
