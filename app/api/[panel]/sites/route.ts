import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB, generateId } from '@/lib/db';
import type { Site } from '@/lib/data';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';
import { resolveWebsiteIcon, fetchLogoFromDirectUrl, normalizeDomain } from '@/lib/logo-fetcher';

export const dynamic = 'force-dynamic';

const NOT_FOUND = () => new NextResponse(null, { status: 404 });
const UNAUTHORIZED = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

type Params = { params: Promise<{ panel: string }> };

async function guard(req: NextRequest, params: Params['params']) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return NOT_FOUND();
  if (!isAdminRequest(req)) return UNAUTHORIZED();
  return null;
}

/* GET — list all sites (admin) */
export async function GET(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;
  const db = await readDB({ bypassCache: true });
  return NextResponse.json(db.sites, {
    headers: { 'Cache-Control': 'private, no-store, max-age=0' },
  });
}

/* POST — create site */
export async function POST(req: NextRequest, { params }: Params) {
  try {
    const blocked = await guard(req, params);
    if (blocked) return blocked;
    const body = await req.json() as Partial<Site>;
    const { name, url, domain: rawDomain } = body;
    if (!name || !url) {
      return NextResponse.json({ error: 'Name and URL are required' }, { status: 400 });
    }

    let cleanUrl = url.trim();
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const domain = normalizeDomain(rawDomain?.trim() || cleanUrl);
    if (!domain) {
      return NextResponse.json({ error: 'Could not extract a valid domain from the provided URL' }, { status: 400 });
    }

    const db = await readDB({ bypassCache: true });
    const category = body.category ?? db.categories[0] ?? 'Movies & Shows';
    const maxOrder = db.sites.reduce((max, s) => s.category === category ? Math.max(max, s.order) : max, -1);

    let faviconUrl = body.faviconUrl?.trim();
    let iconStatus: Site['iconStatus'] = faviconUrl ? 'fetched' : 'missing';
    let iconSource = faviconUrl ? 'manual' : 'none';
    let manualLogo = Boolean(body.manualLogo !== false && faviconUrl && !faviconUrl.includes('google.com/s2/favicons'));

    if (body.manualLogo === false && faviconUrl?.startsWith('/api/site-logo/')) {
      iconSource = 'auto';
      iconStatus = body.iconStatus === 'default' ? 'default' : 'fetched';
    } else if (faviconUrl && (faviconUrl.startsWith('http://') || faviconUrl.startsWith('https://') || faviconUrl.startsWith('data:')) && !faviconUrl.includes('google.com/s2/favicons')) {
      try {
        const directResult = await fetchLogoFromDirectUrl(faviconUrl);
        if (!directResult.success || !directResult.faviconUrl) {
          return NextResponse.json({ error: directResult.error || 'Unable to save logo' }, { status: 422 });
        }
        faviconUrl = directResult.faviconUrl;
        iconStatus = 'fetched';
        iconSource = 'manual';
        manualLogo = true;
      } catch (err) {
        console.warn('Logo storage failed', err);
        return NextResponse.json({ error: 'Logo storage unavailable' }, { status: 503 });
      }
    } else if (!faviconUrl && domain) {
      try {
        const res = await resolveWebsiteIcon(domain);
        if (res.faviconUrl) faviconUrl = res.faviconUrl;
        iconStatus = res.iconStatus;
        iconSource = res.iconSource;
        manualLogo = false;
      } catch (err) {
        console.warn('[API sites POST] Logo auto-fetch warning:', err);
        iconStatus = 'failed';
        iconSource = 'error';
      }
    }

    const newSite: Site = {
      id: generateId(),
      name: name.trim(),
      url: cleanUrl,
      domain,
      category,
      regions: body.regions ?? ['Global'],
      tags: body.tags ?? [],
      isTrusted: body.isTrusted ?? false,
      isNew: body.isNew ?? false,
      isFeatured: body.isFeatured ?? false,
      isDownload: body.isDownload ?? false,
      isAdsFree: body.isAdsFree ?? false,
      description: body.description?.trim() ?? '',
      faviconUrl,
      customLogo: body.customLogo !== undefined ? body.customLogo : Boolean(faviconUrl && !faviconUrl.includes('google.com/s2/favicons')),
      manualLogo,
      iconStatus,
      iconSource,
      iconUpdatedAt: Date.now(),
      addedAt: Date.now(),
      order: maxOrder + 1,
      ...(body.isHidden ? { isHidden: true } : {}),
    };
    db.sites.push(newSite);
    await writeDB(db);
    return NextResponse.json(newSite, { status: 201 });
  } catch (err) {
    console.error('[API sites POST] Error adding site:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save site' },
      { status: 500 }
    );
  }
}

/* PUT — update site */
export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const blocked = await guard(req, params);
    if (blocked) return blocked;
    const body = await req.json() as Partial<Site> & { id: string };
    if (!body.id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    const db = await readDB({ bypassCache: true });
    const idx = db.sites.findIndex(s => s.id === body.id);
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const current = db.sites[idx];
    
    if (body.url) {
      let cleanUrl = body.url.trim();
      if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
        cleanUrl = `https://${cleanUrl}`;
      }
      body.url = cleanUrl;
    }

    if (body.domain) {
      body.domain = normalizeDomain(body.domain);
    } else if (body.url) {
      body.domain = normalizeDomain(body.url);
    }

    const effectiveDomain = body.domain || current.domain;
    const domainChanged = Boolean(body.domain && body.domain !== current.domain);

    let nextIconStatus = current.iconStatus;
    let nextIconSource = current.iconSource;
    let nextManualLogo = current.manualLogo;
    let nextIconUpdatedAt = current.iconUpdatedAt;

    const resetLogo = body.faviconUrl === '';
    const changedLogo = body.faviconUrl && body.faviconUrl !== current.faviconUrl;
    if (body.faviconUrl && changedLogo && (body.faviconUrl.startsWith('http://') || body.faviconUrl.startsWith('https://') || body.faviconUrl.startsWith('data:')) && !body.faviconUrl.includes('google.com/s2/favicons')) {
      try {
        const directResult = await fetchLogoFromDirectUrl(body.faviconUrl);
        if (!directResult.success || !directResult.faviconUrl) {
          return NextResponse.json({ error: directResult.error || 'Unable to save logo' }, { status: 422 });
        }
        body.faviconUrl = directResult.faviconUrl;
        nextIconStatus = 'fetched';
        nextIconSource = 'manual';
        nextManualLogo = true;
        nextIconUpdatedAt = Date.now();
      } catch (err) {
        console.warn('Logo storage failed', err);
        return NextResponse.json({ error: 'Logo storage unavailable' }, { status: 503 });
      }
    } else if (body.faviconUrl && changedLogo && body.faviconUrl.startsWith('/api/site-logo/')) {
      nextIconStatus = 'fetched';
      nextIconSource = 'manual';
      nextManualLogo = true;
      nextIconUpdatedAt = Date.now();
    } else if (resetLogo || (domainChanged && !current.manualLogo && !changedLogo)) {
      try {
        const res = await resolveWebsiteIcon(effectiveDomain, { force: true });
        if (!res.faviconUrl && current.faviconUrl && !domainChanged) {
          return NextResponse.json({ error: 'No replacement logo found. Previous logo kept.' }, { status: 422 });
        }
        body.faviconUrl = res.faviconUrl || '';
        body.customLogo = false;
        nextIconStatus = res.iconStatus;
        nextIconSource = res.iconSource;
        nextManualLogo = false;
        nextIconUpdatedAt = Date.now();
      } catch (err) {
        console.warn('[API sites PUT] Logo auto-fetch warning:', err);
      }
    } else if (body.faviconUrl === undefined) {
      body.faviconUrl = current.faviconUrl;
    }

    if (body.isHidden !== undefined) {
      body.isHidden = Boolean(body.isHidden);
    }

    if (body.category && body.category !== current.category) {
      const maxOrder = db.sites.reduce((max, s) => s.category === body.category ? Math.max(max, s.order) : max, -1);
      body.order = maxOrder + 1;
    }
    const finalFavicon = body.faviconUrl !== undefined ? body.faviconUrl : current.faviconUrl;
    const customLogo = body.customLogo !== undefined
      ? body.customLogo
      : body.faviconUrl !== undefined
      ? Boolean(finalFavicon && finalFavicon.trim() && !finalFavicon.includes('google.com/s2/favicons'))
      : current.customLogo;

    db.sites[idx] = {
      ...current,
      ...body,
      customLogo,
      manualLogo: nextManualLogo,
      iconStatus: nextIconStatus,
      iconSource: nextIconSource,
      iconUpdatedAt: nextIconUpdatedAt,
    };
    await writeDB(db);
    return NextResponse.json(db.sites[idx]);
  } catch (err) {
    console.error('[API sites PUT] Error updating site:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save site' },
      { status: 500 }
    );
  }
}

/* DELETE — remove site */
export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const blocked = await guard(req, params);
    if (blocked) return blocked;
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    const db = await readDB({ bypassCache: true });
    db.sites = db.sites.filter(s => s.id !== id);
    await writeDB(db);
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error('[API sites DELETE] Error removing site:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete site' },
      { status: 500 }
    );
  }
}
