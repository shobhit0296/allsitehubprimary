/**
 * app/api/logo/route.ts
 *
 * Public (no auth required) logo resolution endpoint.
 *
 * GET /api/logo?url=https://example.com
 *
 * Response (success):
 *   { success: true, logo: "/logos/example_com.png", source: "local-cache" }
 *
 * Response (fallback to external service):
 *   { success: true, logo: "https://www.google.com/s2/favicons?domain=example.com&sz=256", source: "google-favicon" }
 *
 * Response (error):
 *   { success: false, error: "..." }
 */

import { NextRequest, NextResponse } from 'next/server';
import { autoFetch4KLogo, getCachedLogoPath, normalizeDomain } from '@/lib/logo-fetcher';
import { isAdminRequest } from '@/lib/admin-auth';
import { readDB } from '@/lib/db';

// Bounded in-memory cache to avoid unbounded memory growth or repeated lookups.
const memCache = new Map<string, { logo: string; source: string; at: number }>();
const MEM_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_MEM_CACHE_ENTRIES = 500;

function setMemCache(domain: string, entry: { logo: string; source: string }) {
  if (memCache.size >= MAX_MEM_CACHE_ENTRIES) {
    const oldestKey = memCache.keys().next().value;
    if (oldestKey) memCache.delete(oldestKey);
  }
  memCache.set(domain, { ...entry, at: Date.now() });
}

export const runtime = 'nodejs'; // needs fs, https — cannot run on Edge

const LOGO_CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
  'CDN-Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=2592000',
  'Cloudflare-CDN-Cache-Control': 'public, max-age=2592000, stale-while-revalidate=2592000',
};

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get('url') ?? req.nextUrl.searchParams.get('domain');
  if (!rawUrl) {
    return NextResponse.json(
      { success: false, error: 'Missing required query param: url' },
      { status: 400 },
    );
  }

  const domain = normalizeDomain(rawUrl);
  if (!domain) {
    return NextResponse.json(
      { success: false, error: 'Could not parse a valid hostname from the provided url' },
      { status: 400 },
    );
  }

  // 1. Check memory cache first
  const cached = memCache.get(domain);
  if (cached && Date.now() - cached.at < MEM_TTL_MS) {
    return NextResponse.json(
      { success: true, logo: cached.logo, source: cached.source, cached: true },
      { headers: LOGO_CACHE_HEADERS },
    );
  }

  // 2. Check local disk cache
  const localPath = getCachedLogoPath(domain);
  if (localPath) {
    const result = { logo: localPath, source: 'local-cache' as const };
    setMemCache(domain, result);
    return NextResponse.json(
      { success: true, ...result },
      { headers: LOGO_CACHE_HEADERS },
    );
  }

  // 3. Check stored site faviconUrl in DB (zero external network cost)
  try {
    const db = await readDB();
    const matched = db.sites.find((s) => normalizeDomain(s.domain || s.url) === domain);
    if (matched?.faviconUrl) {
      const result = { logo: matched.faviconUrl, source: 'db-cache' as const };
      setMemCache(domain, result);
      return NextResponse.json(
        { success: true, ...result },
        { headers: LOGO_CACHE_HEADERS },
      );
    }
  } catch {
    // ignore DB lookup error
  }

  // 4. Only scrape external domains when writable in local dev or requested by an authenticated admin
  const canScrape =
    (process.env.NODE_ENV === 'development' && !process.env.VERCEL) || isAdminRequest(req);
  if (canScrape) {
    try {
      const fetched = await autoFetch4KLogo(domain);
      if (fetched) {
        const result = { logo: fetched, source: 'fetched' as const };
        setMemCache(domain, result);
        return NextResponse.json(
          { success: true, ...result },
          { headers: LOGO_CACHE_HEADERS },
        );
      }
    } catch {
      // Fetch failed — fall through to external fallback
    }
  }

  // 5. External fallback: return Google Favicons API URL immediately (0ms server CPU)
  const googleLogo = `https://www.google.com/s2/favicons?domain=${domain}&sz=256`;
  const fallbackResult = { logo: googleLogo, source: 'google-favicon' as const };
  setMemCache(domain, fallbackResult);

  return NextResponse.json(
    { success: true, ...fallbackResult },
    { headers: LOGO_CACHE_HEADERS },
  );
}
