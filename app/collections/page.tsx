import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '../components/PageHeader';
import PageFooter from '../components/PageFooter';
import { COLLECTIONS, type Collection } from '@/lib/collections';
import { readDB } from '@/lib/db';
import type { Site } from '@/lib/data';
import { siteConfig } from '@/lib/siteConfig';

export const dynamic = 'force-static';
export const revalidate = 86400; // 24-hour baseline + on-demand revalidation

export const metadata: Metadata = {
  title: 'Curated Website Collections & Guides — AllSiteHub',
  description:
    'Explore hand-curated website collections on AllSiteHub. Discover the best free movie streaming, top anime hubs, high-speed download portals, sports feeds, and web utilities.',
  alternates: {
    canonical: `${siteConfig.url}/collections`,
  },
  openGraph: {
    title: 'Curated Website Collections & Guides — AllSiteHub',
    description:
      'Hand-picked, editorial collections of top streaming platforms, gaming portals, APK apps, and useful web tools.',
    url: `${siteConfig.url}/collections`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Curated Website Collections & Guides — AllSiteHub',
    description:
      'Hand-picked collections of top streaming sites, game repacks, and web utilities in sleek matte black 3D.',
  },
};

function getCollectionSitesCount(col: Collection, allSites: Site[]): number {
  if (col.filterType === 'category' && col.category) {
    return allSites.filter(s => s.category === col.category).length;
  }
  if (col.filterType === 'categories' && col.categories) {
    return allSites.filter(s => col.categories!.includes(s.category)).length;
  }
  if (col.filterType === 'trusted') {
    return allSites.filter(s => s.isTrusted || s.isFeatured).length;
  }
  return allSites.length;
}

export default async function CollectionsIndexPage() {
  const db = await readDB();
  const allSites = db.sites.filter(s => !s.isHidden);

  // Filter out backwards-compatibility duplicates for the main listing
  const mainCollections = COLLECTIONS.filter(
    c => !['best-ai-websites', 'best-developer-websites', 'best-productivity-websites'].includes(c.slug)
  );

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteConfig.url,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Collections',
        item: `${siteConfig.url}/collections`,
      },
    ],
  };

  const collectionListLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Curated Website Collections & Guides | AllSiteHub',
    description:
      'Explore hand-curated collections of streaming sites, anime hubs, download portals, and daily web tools.',
    url: `${siteConfig.url}/collections`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: mainCollections.map((col, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: col.title,
        url: `${siteConfig.url}/collections/${col.slug}`,
        description: col.description,
      })),
    },
  };

  return (
    <div className="min-h-screen flex flex-col relative page-offset bg-[#07080a] text-white">
      <div className="noise-overlay" />
      <PageHeader active="Collections" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionListLd) }}
      />

      {/* ── 3D Matte Hero Section ──────────────────────── */}
      <section className="relative overflow-hidden text-center px-4 pt-16 pb-12 sm:pt-22 sm:pb-18">
        {/* 3D Horizon & Ambient Lights */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[550px] perspective-grid opacity-35" />
          <div className="absolute -top-[25%] left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-b from-blue-600/12 via-indigo-600/6 to-transparent blur-[140px] rounded-full" />
          <div className="absolute top-[35%] left-[8%] w-[280px] h-[280px] bg-sky-500/8 blur-[100px] rounded-full" />
          <div className="absolute top-[40%] right-[8%] w-[320px] h-[320px] bg-violet-600/8 blur-[110px] rounded-full" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* 3D Breadcrumbs Pill */}
          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full matte-pill-3d mb-7 text-xs text-slate-300"
          >
            <Link href="/" prefetch={false} className="hover:text-white transition-colors">
              Home
            </Link>
            <span className="opacity-30">/</span>
            <span className="text-blue-400 font-semibold tracking-wide">Collections</span>
          </nav>

          {/* Eyebrow 3D pill */}
          <div className="flex justify-center mb-5">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full matte-pill-3d border border-blue-500/30 text-blue-400 text-xs font-semibold tracking-wider uppercase shadow-[0_0_20px_rgba(59,130,246,0.15)]">
              <span className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa] animate-pulse" />
              Matte 3D Editorial Hub · Verified Links
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black mb-5 tracking-tight text-white leading-[1.1] drop-shadow-md">
            Curated Website <span className="bg-gradient-to-r from-white via-slate-200 to-blue-400 bg-clip-text text-transparent">Collections</span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto mb-10">
            Hand-tested, tactile guides to the premier web destinations. Every collection is verified for link health, stream responsiveness, safety, and zero intrusive popups.
          </p>

          {/* 3D Matte Stats Blocks */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 max-w-3xl mx-auto">
            <div className="matte-card-3d rounded-2xl p-4 text-center">
              <div className="font-headline text-2xl sm:text-3xl font-black text-blue-400 tracking-tight">
                {mainCollections.length}
              </div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
                Curated Collections
              </div>
            </div>
            <div className="matte-card-3d rounded-2xl p-4 text-center">
              <div className="font-headline text-2xl sm:text-3xl font-black text-indigo-400 tracking-tight">
                {allSites.length}+
              </div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
                Verified Sites
              </div>
            </div>
            <div className="matte-card-3d rounded-2xl p-4 text-center">
              <div className="font-headline text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">
                100%
              </div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
                Free Forever
              </div>
            </div>
            <div className="matte-card-3d rounded-2xl p-4 text-center">
              <div className="font-headline text-2xl sm:text-3xl font-black text-amber-400 tracking-tight">
                24h
              </div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
                Health Audits
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Collections 3D Matte Grid ────────────── */}
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-24 w-full">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 pb-4 border-b border-white/[0.07]">
          <div>
            <h2 className="font-headline text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Explore Featured Collections
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Select an editorial collection to open verified mirrors, features, and safe browsing tips.
            </p>
          </div>
          <Link
            href="/about"
            prefetch={false}
            className="self-start sm:self-auto matte-btn-3d px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
          >
            How we review websites →
          </Link>
        </div>

        {/* 3D Matte Collection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
          {mainCollections.map(col => {
            const count = getCollectionSitesCount(col, allSites);
            return (
              <Link
                key={col.slug}
                href={`/collections/${col.slug}`}
                prefetch={false}
                className="group matte-card-3d rounded-2xl p-6 sm:p-7 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Top Bar with 3D Icon, Badge & Count */}
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="w-14 h-14 rounded-2xl matte-icon-3d flex items-center justify-center text-3xl shadow-inner select-none">
                      <span>{col.icon}</span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      {col.badge && (
                        <span className="text-[11px] font-semibold px-3 py-1 rounded-full matte-pill-3d border border-blue-500/25 text-blue-400 shadow-sm">
                          {col.badge}
                        </span>
                      )}
                      <span className="text-[11px] font-bold px-3 py-1 rounded-full matte-pill-3d text-slate-300">
                        {count} Sites
                      </span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <h3 className="font-headline text-xl sm:text-2xl font-bold text-white group-hover:text-blue-400 transition-colors mb-1.5 tracking-tight">
                    {col.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-blue-300/80 mb-3">
                    {col.tagline}
                  </p>
                  <p className="text-xs sm:text-[13.5px] text-slate-400 leading-relaxed mb-6 line-clamp-3">
                    {col.description}
                  </p>

                  {/* 3D Highlights Tiles */}
                  {col.highlights && col.highlights.length > 0 && (
                    <div className="space-y-2 mb-6 pt-4 border-t border-white/[0.06]">
                      {col.highlights.slice(0, 3).map((hl, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl matte-pill-3d text-xs text-slate-300"
                        >
                          <span className="text-emerald-400 text-xs font-bold shrink-0">✓</span>
                          <span className="truncate">{hl}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom 3D Action Row */}
                <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-400 group-hover:text-blue-300 transition-colors flex items-center gap-1.5">
                    Explore Collection
                    <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    Live Mirrors Active
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* ── 3D Matte Standards Showcase ─────────────── */}
        <section className="mt-16 matte-card-3d rounded-2xl p-8 sm:p-11 relative overflow-hidden">
          <div className="relative z-10">
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Editorial Transparency
              </span>
              <h3 className="font-headline text-2xl sm:text-3xl font-black text-white mt-1 mb-3">
                How We Curate & Protect Our Directory
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Unlike automated link scrapers that populate directories with broken domains and deceptive ad-traps, AllSiteHub enforces a rigorous manual inspection pipeline.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="matte-card-3d p-4 rounded-xl">
                <div className="text-2xl mb-2.5">🔍</div>
                <h4 className="font-bold text-white mb-1.5 text-sm">1. Manual Testing</h4>
                <p className="text-slate-400 leading-relaxed">
                  Every link is personally checked by our curators in both desktop and mobile environments.
                </p>
              </div>

              <div className="matte-card-3d p-4 rounded-xl">
                <div className="text-2xl mb-2.5">🛡️</div>
                <h4 className="font-bold text-white mb-1.5 text-sm">2. Safety & Ad Audit</h4>
                <p className="text-slate-400 leading-relaxed">
                  We reject sites with aggressive malware scripts, forced downloads, or predatory adware.
                </p>
              </div>

              <div className="matte-card-3d p-4 rounded-xl">
                <div className="text-2xl mb-2.5">⚡</div>
                <h4 className="font-bold text-white mb-1.5 text-sm">3. Mirror Redundancy</h4>
                <p className="text-slate-400 leading-relaxed">
                  When domain names change or get blocked, our team updates canonical links within 24 hours.
                </p>
              </div>

              <div className="matte-card-3d p-4 rounded-xl">
                <div className="text-2xl mb-2.5">⚖️</div>
                <h4 className="font-bold text-white mb-1.5 text-sm">4. Zero Pay-To-Rank</h4>
                <p className="text-slate-400 leading-relaxed">
                  No site can buy top spots. Rankings are based solely on reliability, speed, and library depth.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3D Suggestion Box ───────────────────────── */}
        <section className="mt-12 matte-card-3d rounded-2xl p-9 sm:p-12 text-center relative overflow-hidden">
          <div className="max-w-xl mx-auto">
            <span className="text-4xl mb-3 inline-block select-none">💡</span>
            <h3 className="font-headline text-2xl font-black text-white mb-2">
              Know an awesome website that should be in a collection?
            </h3>
            <p className="text-sm text-slate-400 mb-7">
              Suggest new platforms, report broken mirrors, or request an entirely new collection topic.
            </p>
            <div className="flex items-center justify-center gap-3.5 flex-wrap">
              <Link
                href="/request"
                prefetch={false}
                className="matte-btn-primary-3d px-7 py-3 rounded-xl text-white font-headline font-bold text-xs inline-flex items-center gap-2"
              >
                Submit Website Suggestion →
              </Link>
              <Link
                href="/about"
                prefetch={false}
                className="matte-btn-3d px-6 py-3 rounded-xl text-slate-200 font-headline font-bold text-xs"
              >
                Learn About Our Mission
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PageFooter />
    </div>
  );
}
