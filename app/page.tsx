import { readDB, DEFAULT_SOCIAL_LINKS, DEFAULT_SITE_SETTINGS, DEFAULT_HOMEPAGE_CONFIG } from '@/lib/db';
import { CATEGORIES, REGIONS, type Category } from '@/lib/data';
import AllsitehubApp from './components/TBCPLApp';

export const revalidate = 60; // 1-min ISR + On-Demand Revalidation via writeDB

export default async function Home() {
  const db = await readDB({ bypassCache: true });
  const categoryMap = new Map(CATEGORIES.map(c => [c.name.toLowerCase(), c]));
  const categories: Category[] = (db.categories || []).map(name => {
    const existing = categoryMap.get(name.toLowerCase());
    if (existing) return existing;
    return { name, icon: '🌐', description: `Explore curated ${name} websites on AllSiteHub.` };
  });

  const visibleSites = db.sites.filter(s => !s.isHidden);
  const settings = {
    ...DEFAULT_SITE_SETTINGS,
    ...(db.settings || {}),
    homepage: { ...DEFAULT_HOMEPAGE_CONFIG, ...(db.settings?.homepage || {}) },
  };

  return (
    <AllsitehubApp
      sites={visibleSites}
      categories={categories.length > 0 ? categories : CATEGORIES}
      regions={REGIONS}
      socialLinks={db.socialLinks || DEFAULT_SOCIAL_LINKS}
      donationPageEnabled={settings.donationPageEnabled !== false}
      siteSettings={settings}
    />
  );
}
