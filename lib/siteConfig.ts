/**
 * lib/siteConfig.ts — Centralized Canonical Identity and SEO Configuration
 */
import type { Site } from './data';

export const siteConfig = {
  name: 'AllSiteHub',
  title: 'AllSiteHub (allsitehub / allsite) — Discover Best Websites & Search Smarter',
  tagline: 'Discover the Best Websites, Tools & Online Resources',
  description:
    'AllSiteHub (allsitehub / allsite) is the premier directory to discover verified websites, free software, online tools, and web platforms. Search smarter across allsitehub.site.',
  url: 'https://www.allsitehub.site',
  canonicalUrl: 'https://www.allsitehub.site',
  ogImage: 'https://www.allsitehub.site/icon.png',
  founder: {
    name: 'AllSiteHub Editorial Team',
    role: 'Lead Curators & Architects',
  },
  contact: {
    email: 'allsitehubsupport@gmail.com',
  },
  social: {
    discord: 'https://discord.gg/XCdUpWyxG',
    telegram: 'https://t.me/+gWOCVAqtcXxkZDk9',
    reddit: 'https://www.reddit.com/user/allsitehub/',
    discordHelp: 'https://discord.com/users/1489691541126774857',
  },
  donation: {
    buyMeACoffee: 'https://buymeacoffee.com/freewebstuff',
    koFi: 'https://ko-fi.com/freewebstuff',
    paypal: 'https://www.paypal.com/ncp/payment/733NEQWGDQH4J',
  },
} as const;

export interface SocialLinks {
  telegram: string;
  discord: string;
  reddit: string;
  discordHelp?: string;
}

export const DEFAULT_SOCIAL_LINKS: SocialLinks = {
  discord: 'https://discord.gg/XCdUpWyxG',
  telegram: 'https://t.me/+gWOCVAqtcXxkZDk9',
  reddit: 'https://www.reddit.com/user/allsitehub/',
  discordHelp: 'https://discord.com/users/1489691541126774857',
};

export type IconStatus = 'fetched' | 'missing' | 'failed' | 'default' | 'manual';

export function classifySiteIcon(site: Partial<Site>): {
  status: IconStatus;
  label: string;
  source: string;
} {
  if (site.manualLogo) {
    return { status: 'manual', label: 'Manual', source: site.iconSource || 'manual' };
  }
  const fav = (site.faviconUrl || '').trim();
  if (site.iconStatus === 'failed') {
    return { status: 'failed', label: 'Failed', source: site.iconSource || 'failed' };
  }
  if (!fav) {
    return { status: 'missing', label: 'Missing', source: 'none' };
  }
  if (
    fav.includes('google.com/s2/favicons') ||
    fav.includes('icons.duckduckgo.com') ||
    fav.includes('icon.horse') ||
    site.iconStatus === 'default'
  ) {
    return { status: 'default', label: 'Default', source: site.iconSource || 'fallback-cdn' };
  }
  if (fav.startsWith('/logos/')) {
    return { status: 'fetched', label: 'Fetched', source: site.iconSource || 'local-cache' };
  }
  return { status: 'fetched', label: 'Fetched', source: site.iconSource || 'external' };
}

/**
 * Generates URL-friendly, deterministic slugs
 */
export function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Normalizes domain strings to canonical form for deduplication
 */
export function normalizeDomain(domainOrUrl: string): string {
  if (!domainOrUrl) return '';
  return domainOrUrl
    .toLowerCase()
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '')
    .replace(/[?#].*$/, '');
}

/**
 * SEO Quality Gate Threshold (Section 9 Compliance)
 * Only sites with sufficient unique content are flagged as indexable in search engines and sitemaps.
 */
export function shouldIndexWebsitePage(site: Partial<Site>): boolean {
  if (!site.name || !site.url || !site.category) {
    return false;
  }

  // Must have a non-empty description, tags, multiple regions, or custom metadata
  const hasDescription = Boolean(site.description && site.description.trim().length >= 10);
  const hasTags = Boolean(site.tags && site.tags.length > 0);
  const hasRegions = Boolean(site.regions && site.regions.length > 0);

  return hasDescription || hasTags || hasRegions;
}
