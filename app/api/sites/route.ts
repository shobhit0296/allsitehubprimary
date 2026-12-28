import { isAdminRequest } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
import { readDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const fresh = req.nextUrl.searchParams.has('_t') && isAdminRequest(req);
  const db = await readDB({ bypassCache: fresh });

  return NextResponse.json(
    {
      sites: db.sites.filter(s => !s.isHidden),
      categories: db.categories,
      regions: db.regions,
    },
    {
      headers: fresh ? {
        'Cache-Control': 'private, no-store',
        'CDN-Cache-Control': 'no-store',
        'Cloudflare-CDN-Cache-Control': 'no-store',
      } : {
        'Cache-Control': 'public, max-age=0, s-maxage=15, must-revalidate',
        'CDN-Cache-Control': 'public, s-maxage=15, must-revalidate',
        'Cloudflare-CDN-Cache-Control': 'public, max-age=15, must-revalidate',
      },
    }
  );
}
