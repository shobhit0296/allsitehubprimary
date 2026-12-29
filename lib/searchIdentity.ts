import type { Metadata } from 'next';
import type { SiteSettings } from './db';
import { siteConfig, type SocialLinks } from './siteConfig';

// Existing installations have the old defaults persisted in Redis.
function preferred(primary: string | undefined, secondary: string | undefined, legacy: string, fallback: string) {
  return [primary, secondary].map(value => value?.trim()).find(value => value && value !== legacy) || fallback;
}

export function searchIdentity(settings?: Partial<SiteSettings>, social?: SocialLinks) {
  const name = settings?.siteName?.trim() || siteConfig.name;
  const title = preferred(settings?.homepageTitle, settings?.seoTitle, siteConfig.title,
    `${name} — Official Website Directory & Online Tools`);
  const description = preferred(settings?.homepageDescription, settings?.seoDescription, siteConfig.description,
    `Explore ${name} at allsitehub.site. Browse curated websites for movies, anime, live sports, games and software, or search by category to find online tools.`);
  const url = siteConfig.url;
  const websiteId = `${url}/#website`;
  const organization = {
    '@type': 'Organization',
    '@id': `${url}/#organization`,
    name,
    url,
    logo: { '@type': 'ImageObject', url: `${url}/icon.png`, width: 512, height: 512 },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: settings?.contactEmail?.trim() || siteConfig.contact.email,
    },
    sameAs: [social?.reddit, social?.telegram, social?.discord]
      .filter((link): link is string => !!link && /^https:\/\/(?:www\.)?(?:reddit\.com|t\.me|discord\.gg|discord\.com)\//i.test(link)),
  };
  const website = {
    '@type': 'WebSite',
    '@id': websiteId,
    name,
    alternateName: ['All Site Hub', 'allsitehub.site'],
    url,
    description,
    inLanguage: 'en',
    publisher: { '@id': organization['@id'] },
  };
  return { name, title, description, organization, website };
}

export function directoryMetadata(
  path: string,
  title: string,
  description: string,
  type: 'website' | 'article' = 'website',
): Metadata {
  const url = new URL(path, siteConfig.url).href;
  const preview = { title, description, images: [siteConfig.ogImage] };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...preview, url, type, siteName: siteConfig.name },
    twitter: { ...preview, card: 'summary' },
  };
}
