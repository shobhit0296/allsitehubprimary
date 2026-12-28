import { NextResponse } from 'next/server';
import { readDB, DEFAULT_SITE_SETTINGS, DEFAULT_HOMEPAGE_CONFIG } from '@/lib/db';

export const dynamic = 'force-static';
export const revalidate = 300;

export async function GET() {
  try {
    const db = await readDB();
    const s = { ...DEFAULT_SITE_SETTINGS, ...(db.settings || {}) };
    return NextResponse.json(
      {
        donationPageEnabled: s.donationPageEnabled !== false,
        siteName: s.siteName || 'AllSiteHub',
        logoUrl: s.logoUrl || DEFAULT_SITE_SETTINGS.logoUrl,
        contactEmail: s.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail,
        footerText: s.footerText || DEFAULT_SITE_SETTINGS.footerText,
        announcementEnabled: Boolean(s.announcementEnabled),
        announcementText: s.announcementText || '',
        announcementUrl: s.announcementUrl || '',
        announcementTone: s.announcementTone || 'accent',
        maintenanceMode: Boolean(s.maintenanceMode),
        maintenanceMessage: s.maintenanceMessage || DEFAULT_SITE_SETTINGS.maintenanceMessage,
        submissionsEnabled: s.submissionsEnabled !== false,
        favoritesEnabled: s.favoritesEnabled !== false,
        publicDirectoryEnabled: s.publicDirectoryEnabled !== false,
        homepage: { ...DEFAULT_HOMEPAGE_CONFIG, ...(s.homepage || {}) },
      },
      {
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        donationPageEnabled: true,
        submissionsEnabled: true,
        favoritesEnabled: true,
        publicDirectoryEnabled: true,
        maintenanceMode: false,
      },
      { status: 200 }
    );
  }
}
