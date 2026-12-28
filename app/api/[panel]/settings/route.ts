import { NextRequest, NextResponse } from 'next/server';
import {
  readDB,
  writeDB,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_HOMEPAGE_CONFIG,
  type SiteSettings,
  type HomepageConfig,
  type HomepageSectionId,
} from '@/lib/db';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';
import { sanitizeHref } from '@/lib/url-safety';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

const NOT_FOUND = () => new NextResponse(null, { status: 404 });
const UNAUTHORIZED = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const VALID_SECTIONS = new Set<HomepageSectionId>([
  'featured',
  'trending',
  'popular_categories',
  'latest',
  'directory',
]);

type Params = { params: Promise<{ panel: string }> };

async function guard(req: NextRequest, params: Params['params']) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return NOT_FOUND();
  if (!isAdminRequest(req)) return UNAUTHORIZED();
  return null;
}

function getAiEnvStatus() {
  return {
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim()),
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  const db = await readDB({ bypassCache: true });
  const settings: SiteSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...(db.settings || {}),
    homepage: { ...DEFAULT_HOMEPAGE_CONFIG, ...(db.settings?.homepage || {}) },
  };
  return NextResponse.json({ ...settings, aiEnv: getAiEnvStatus() });
}

export async function PUT(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  const body = (await req.json().catch(() => ({}))) as Partial<SiteSettings>;
  const db = await readDB({ bypassCache: true });
  const current: SiteSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...(db.settings || {}),
    homepage: { ...DEFAULT_HOMEPAGE_CONFIG, ...(db.settings?.homepage || {}) },
  };

  const str = (val: unknown, fallback: string, max = 300) =>
    typeof val === 'string' ? val.trim().slice(0, max) : fallback;

  const curHp = current.homepage || DEFAULT_HOMEPAGE_CONFIG;
  const rawHp = (body.homepage || {}) as Partial<HomepageConfig>;
  const rawOrder = Array.isArray(rawHp.sectionOrder) ? rawHp.sectionOrder : curHp.sectionOrder;
  const sectionOrder = Array.from(
    new Set([
      ...(rawOrder || []).filter((s): s is HomepageSectionId => VALID_SECTIONS.has(s)),
      'featured',
      'trending',
      'popular_categories',
      'latest',
      'directory',
    ])
  ) as HomepageSectionId[];

  const updatedHomepage: HomepageConfig = {
    heroBadge: str(rawHp.heroBadge, curHp.heroBadge || DEFAULT_HOMEPAGE_CONFIG.heroBadge!, 60),
    heroTitleLine1: str(rawHp.heroTitleLine1, curHp.heroTitleLine1 || DEFAULT_HOMEPAGE_CONFIG.heroTitleLine1!, 80),
    heroTitleLine2: str(rawHp.heroTitleLine2, curHp.heroTitleLine2 || DEFAULT_HOMEPAGE_CONFIG.heroTitleLine2!, 80),
    heroSubtitle: str(rawHp.heroSubtitle, curHp.heroSubtitle || DEFAULT_HOMEPAGE_CONFIG.heroSubtitle!, 340),
    showHeroStats: typeof rawHp.showHeroStats === 'boolean' ? rawHp.showHeroStats : curHp.showHeroStats !== false,
    showFeaturedStrip: typeof rawHp.showFeaturedStrip === 'boolean' ? rawHp.showFeaturedStrip : Boolean(curHp.showFeaturedStrip),
    showTrendingStrip: typeof rawHp.showTrendingStrip === 'boolean' ? rawHp.showTrendingStrip : Boolean(curHp.showTrendingStrip),
    showLatestStrip: typeof rawHp.showLatestStrip === 'boolean' ? rawHp.showLatestStrip : Boolean(curHp.showLatestStrip),
    showPopularCategories: typeof rawHp.showPopularCategories === 'boolean' ? rawHp.showPopularCategories : Boolean(curHp.showPopularCategories),
    promoBannerEnabled: typeof rawHp.promoBannerEnabled === 'boolean' ? rawHp.promoBannerEnabled : Boolean(curHp.promoBannerEnabled),
    promoBannerText: str(rawHp.promoBannerText, curHp.promoBannerText || '', 180),
    promoBannerCta: str(rawHp.promoBannerCta, curHp.promoBannerCta || 'Explore', 40),
    promoBannerUrl: rawHp.promoBannerUrl !== undefined ? sanitizeHref(rawHp.promoBannerUrl) : curHp.promoBannerUrl || '',
    showAdPlacements: typeof rawHp.showAdPlacements === 'boolean' ? rawHp.showAdPlacements : curHp.showAdPlacements !== false,
    sectionOrder,
  };

  const updated: SiteSettings = {
    ...current,
    donationPageEnabled:
      typeof body.donationPageEnabled === 'boolean'
        ? body.donationPageEnabled
        : current.donationPageEnabled !== false,
    siteName: str(body.siteName, current.siteName || 'AllSiteHub', 60) || 'AllSiteHub',
    siteTagline: str(body.siteTagline, current.siteTagline || '', 140),
    logoUrl: body.logoUrl !== undefined ? sanitizeHref(body.logoUrl) || DEFAULT_SITE_SETTINGS.logoUrl : current.logoUrl,
    faviconUrl: body.faviconUrl !== undefined ? sanitizeHref(body.faviconUrl) || DEFAULT_SITE_SETTINGS.faviconUrl : current.faviconUrl,
    homepageTitle: str(body.homepageTitle, current.homepageTitle || '', 120),
    homepageDescription: str(body.homepageDescription, current.homepageDescription || '', 300),
    seoTitle: str(body.seoTitle, current.seoTitle || '', 120),
    seoDescription: str(body.seoDescription, current.seoDescription || '', 300),
    contactEmail: str(body.contactEmail, current.contactEmail || '', 120),
    footerText: str(body.footerText, current.footerText || '', 260),
    announcementEnabled:
      typeof body.announcementEnabled === 'boolean'
        ? body.announcementEnabled
        : Boolean(current.announcementEnabled),
    announcementText: str(body.announcementText, current.announcementText || '', 200),
    announcementUrl: body.announcementUrl !== undefined ? sanitizeHref(body.announcementUrl) : current.announcementUrl || '',
    announcementTone:
      body.announcementTone === 'info' ||
      body.announcementTone === 'warning' ||
      body.announcementTone === 'success' ||
      body.announcementTone === 'accent'
        ? body.announcementTone
        : current.announcementTone || 'accent',
    maintenanceMode:
      typeof body.maintenanceMode === 'boolean' ? body.maintenanceMode : Boolean(current.maintenanceMode),
    maintenanceMessage: str(body.maintenanceMessage, current.maintenanceMessage || DEFAULT_SITE_SETTINGS.maintenanceMessage!, 260),
    submissionsEnabled:
      typeof body.submissionsEnabled === 'boolean'
        ? body.submissionsEnabled
        : current.submissionsEnabled !== false,
    favoritesEnabled:
      typeof body.favoritesEnabled === 'boolean' ? body.favoritesEnabled : current.favoritesEnabled !== false,
    publicDirectoryEnabled:
      typeof body.publicDirectoryEnabled === 'boolean'
        ? body.publicDirectoryEnabled
        : current.publicDirectoryEnabled !== false,
    defaultListingStatus:
      body.defaultListingStatus === 'hidden' || body.defaultListingStatus === 'live'
        ? body.defaultListingStatus
        : current.defaultListingStatus || 'live',
    defaultCategory: str(body.defaultCategory, current.defaultCategory || 'Movies & Shows', 60),
    aiProvider:
      body.aiProvider === 'gemini' || body.aiProvider === 'openai' || body.aiProvider === 'none'
        ? body.aiProvider
        : current.aiProvider || 'none',
    aiModel: str(body.aiModel, current.aiModel || '', 60),
    homepage: updatedHomepage,
  };

  db.settings = updated;
  await writeDB(db);

  try {
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/support');
    revalidatePath('/donate');
    revalidatePath('/benefits');
    revalidatePath('/about');
    revalidatePath('/request');
    revalidatePath('/recent');
  } catch {}

  return NextResponse.json({ success: true, settings: updated, aiEnv: getAiEnvStatus() });
}
