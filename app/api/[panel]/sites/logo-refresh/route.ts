/**
 * app/api/[panel]/sites/logo-refresh/route.ts
 *
 * Admin-only endpoint. Force-refreshes or manually replaces the icon for a specific site.
 * Sets manualLogo=true on manual URL/file upload so bulk refresh never overwrites it.
 */

import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { resolveWebsiteIcon, fetchLogoFromDirectUrl, normalizeDomain } from '@/lib/logo-fetcher';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';

export const runtime = 'nodejs';

type Params = { params: Promise<{ panel: string }> };

const NOT_FOUND = () => new NextResponse(null, { status: 404 });
const UNAUTHORIZED = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

export async function POST(req: NextRequest, { params }: Params) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return NOT_FOUND();
  if (!isAdminRequest(req)) return UNAUTHORIZED();

  const body = (await req.json()) as {
    siteId?: string;
    domain?: string;
    directUrl?: string;
    logoUrl?: string;
  };
  const { siteId, domain: rawDomain } = body;
  const directLink = (body.directUrl || body.logoUrl || '').trim();

  const db = siteId ? await readDB({ bypassCache: true }) : null;
  const site = siteId
    ? db?.sites.find(s => s.id === siteId)
    : undefined;

  let domain = (rawDomain ? normalizeDomain(rawDomain) : '') || site?.domain || '';
  if (!domain && directLink && !directLink.startsWith('data:')) {
    domain = normalizeDomain(directLink);
  }

  if (!domain && !siteId && !directLink) {
    return NextResponse.json({ error: 'siteId, domain, or directUrl is required' }, { status: 400 });
  }

  let faviconUrl: string | null = null;
  let iconStatus: 'fetched' | 'missing' | 'failed' | 'default' = 'fetched';
  let iconSource = 'auto';
  let manualLogo = false;

  if (directLink) {
    const directResult = await fetchLogoFromDirectUrl(directLink);
    if (directResult.success && directResult.faviconUrl) {
      faviconUrl = directResult.faviconUrl;
      iconStatus = 'fetched';
      iconSource = 'manual';
      manualLogo = true;
    } else {
      return NextResponse.json(
        { error: directResult.error || 'Failed to fetch image from direct URL', domain },
        { status: 422 },
      );
    }
  } else {
    const res = await resolveWebsiteIcon(domain, { force: true });
    faviconUrl = res.faviconUrl;
    iconStatus = res.iconStatus;
    iconSource = res.iconSource;
    manualLogo = false;
  }

  if (!faviconUrl) {
    return NextResponse.json({ error: 'No usable logo found. The previous logo was kept.' }, { status: 422 });
  }
  if (site && db) {
    const idx = db.sites.findIndex(s => s.id === site.id);
    if (idx !== -1) {
      db.sites[idx] = {
        ...db.sites[idx],
        ...(faviconUrl ? { faviconUrl } : {}),
        customLogo: iconStatus === 'fetched',
        manualLogo,
        iconStatus,
        iconSource,
        iconUpdatedAt: Date.now(),
      };
      await writeDB(db);
    }
  }

  return NextResponse.json({
    success: true,
    faviconUrl,
    domain,
    iconStatus,
    iconSource,
    manualLogo,
  });
}
