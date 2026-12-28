import { NextResponse } from 'next/server';
import { readDB, DEFAULT_SOCIAL_LINKS } from '@/lib/db';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET() {
  try {
    const db = await readDB();
    const social = db.socialLinks || { ...DEFAULT_SOCIAL_LINKS };
    return NextResponse.json(social, {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
        'CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        'Cloudflare-CDN-Cache-Control': 'public, max-age=2592000, stale-while-revalidate=2592000',
      },
    });
  } catch {
    return NextResponse.json(DEFAULT_SOCIAL_LINKS, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  }
}
