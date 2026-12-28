import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { readDB } from '@/lib/db';
import PageHeader from '../../components/PageHeader';
import PageFooter from '../../components/PageFooter';
import SiteCard from '../../components/SiteCard';
import { COLLECTIONS, type Collection } from '@/lib/collections';
import type { Site } from '@/lib/data';
import { siteConfig, slugify } from '@/lib/siteConfig';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-static';
export const dynamicParams = false;
export const revalidate = 86400; // 24-hour baseline + on-demand revalidation

export async function generateStaticParams() {
  return COLLECTIONS.map(c => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const col = COLLECTIONS.find(c => c.slug === slug);
  if (!col) return { title: 'Collection Not Found' };

  const title = `${col.title} — Verified Web Guide | AllSiteHub`;
  const description = `${col.description} Explore verified mirrors, features, and expert tips on AllSiteHub.`;
  const canonicalUrl = `${siteConfig.url}/collections/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: 'article',
      siteName: siteConfig.name,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

function getSitesForCollection(col: Collection, allSites: Site[]): Site[] {
  let matched: Site[] = [];
  if (col.filterType === 'category' && col.category) {
    matched = allSites.filter(s => s.category === col.category);
  } else if (col.filterType === 'categories' && col.categories) {
    matched = allSites.filter(s => col.categories!.includes(s.category));
  } else if (col.filterType === 'trusted') {
    matched = allSites.filter(s => s.isTrusted || s.isFeatured);
  } else {
    matched = allSites;
  }

  if (matched.length === 0) {
    matched = allSites.filter(s => s.isTrusted || s.isFeatured);
  }

  return matched.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export default async function CollectionDetailPage({ params }: Props) {
  const { slug } = await params;
  const col = COLLECTIONS.find(c => c.slug === slug);
  if (!col) notFound();

  const db = await readDB();
  const sites = getSitesForCollection(col, db.sites.filter(s => !s.isHidden));

  const otherCollections = COLLECTIONS.filter(
    c =>
      c.slug !== slug &&
      !['best-ai-websites', 'best-developer-websites', 'best-productivity-websites'].includes(c.slug)
  ).slice(0, 4);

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
      {
        '@type': 'ListItem',
        position: 3,
        name: col.title,
        item: `${siteConfig.url}/collections/${slug}`,
      },
    ],
  };

  const collectionPageLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${col.title} | AllSiteHub`,
    description: col.description,
    url: `${siteConfig.url}/collections/${slug}`,
    isPartOf: {
      '@type': 'WebSite',
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntity: {
      '@type': 'ItemList',
      name: col.title,
      description: col.description,
      numberOfItems: sites.length,
      itemListElement: sites.map((site, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: site.name,
        url: `${siteConfig.url}/site/${slugify(site.name)}`,
        ...(site.description ? { description: site.description } : {}),
      })),
    },
  };

  return (
    <div className="min-h-screen flex flex-col relative page-offset bg-[#07080a] text-white">
      <div className="noise-overlay" />
      <PageHeader active="Collections" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      {/* ── 3D Matte Hero Header ──────────────────────── */}
      <section className="relative overflow-hidden text-center px-4 pt-14 pb-12 sm:pt-20 sm:pb-16">
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[550px] perspective-grid opacity-35" />
          <div className="absolute -top-[25%] left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-b from-blue-600/12 via-indigo-600/6 to-transparent blur-[140px] rounded-full" />
          <div className="absolute top-[30%] right-[10%] w-[320px] h-[320px] bg-purple-600/8 blur-[120px] rounded-full" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full matte-pill-3d mb-7 text-xs text-slate-300"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span className="opacity-30">/</span>
            <Link href="/collections" className="hover:text-white transition-colors">
              Collections
            </Link>
            <span className="opacity-30">/</span>
            <span className="text-blue-400 font-semibold truncate max-w-[200px] sm:max-w-none">
              {col.title}
            </span>
          </nav>

          {/* 3D Icon Squircle */}
          <div className="flex justify-center mb-5">
            <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-3xl matte-icon-3d flex items-center justify-center text-4xl sm:text-5xl shadow-2xl select-none">
              {col.icon}
            </div>
          </div>

          {/* 3D Badge */}
          {col.badge && (
            <div className="flex justify-center mb-3.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full matte-pill-3d border border-blue-500/30 text-blue-400 text-xs font-semibold shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                {col.badge}
              </span>
            </div>
          )}

          {/* Title */}
          <h1 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black mb-3 tracking-tight text-white leading-tight drop-shadow-md">
            {col.title}
          </h1>

          {/* Tagline */}
          <p className="text-sm sm:text-base font-semibold text-blue-300/90 mb-4 max-w-2xl mx-auto">
            {col.tagline}
          </p>

          {/* Long Editorial Description */}
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto mb-9">
            {col.longDescription || col.description}
          </p>

          {/* 3D Stat Pills */}
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <div className="matte-pill-3d px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 flex items-center gap-2">
              <span className="text-blue-400 font-bold">⚡</span>
              <span>{sites.length} Curated Sites</span>
            </div>
            <div className="matte-pill-3d px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 flex items-center gap-2">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>100% Free Access</span>
            </div>
            <div className="matte-pill-3d px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 flex items-center gap-2">
              <span className="text-purple-400 font-bold">🛡️</span>
              <span>Tested & Verified</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3D Highlights & Curator Notes ─────────────── */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mb-14 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Highlights Box */}
          <div className="lg:col-span-2 matte-card-3d rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-5">
              <span className="text-xl">✨</span>
              <h2 className="font-headline text-lg sm:text-xl font-bold text-white tracking-tight">
                Key Highlights of this Collection
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-[13px] text-slate-300">
              {col.highlights.map((hl, i) => (
                <div
                  key={i}
                  className="matte-pill-3d p-3 rounded-xl flex items-start gap-2.5 text-slate-300"
                >
                  <span className="text-blue-400 font-bold text-sm leading-none mt-0.5">✓</span>
                  <span className="leading-snug">{hl}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Curator Advice Box */}
          <div className="matte-card-3d rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-3.5">
                <span className="text-xl">💡</span>
                <h2 className="font-headline text-lg sm:text-xl font-bold text-white tracking-tight">
                  Curator Advice
                </h2>
              </div>
              <p className="text-xs sm:text-[13.5px] text-slate-400 leading-relaxed mb-5">
                {col.curatorTips}
              </p>
            </div>
            <div className="pt-4 border-t border-white/[0.06] text-[11px] text-slate-400 flex items-center justify-between">
              <span>AllSiteHub Editorial</span>
              <span className="text-emerald-400 font-semibold">● Active Mirror Health</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Sites Grid ────────────────────────────────── */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 w-full mb-18">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/[0.07] flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <h2 className="font-headline text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Curated Directory
            </h2>
            <span className="text-xs font-bold px-3 py-1 rounded-full matte-pill-3d text-blue-400">
              {sites.length} Sites
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Ordered by reliability and community reputation
          </p>
        </div>

        <div className="sites-grid">
          {sites.map(site => (
            <SiteCard key={site.id} site={site} />
          ))}
        </div>
      </main>

      {/* ── Collection Specific FAQs ──────────────────── */}
      {col.faq && col.faq.length > 0 && (
        <section className="max-w-[980px] mx-auto px-4 sm:px-6 mb-18 w-full">
          <div className="text-center mb-8">
            <span className="text-xs font-bold tracking-wider uppercase text-blue-400">
              Help & Information
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl font-black text-white mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="matte-card-3d rounded-2xl overflow-hidden divide-y divide-white/5">
            {col.faq.map((item, idx) => (
              <div key={idx} className="p-5 sm:p-6 hover:bg-white/[0.015] transition-colors">
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-lg matte-icon-3d flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-blue-400">Q</span>
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white mb-1.5">
                      {item.q}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Related 3D Collections ────────────────────── */}
      {otherCollections.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mb-24 w-full pt-12 border-t border-white/[0.07]">
          <div className="flex items-center justify-between mb-7">
            <h2 className="font-headline text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Explore More Collections
            </h2>
            <Link
              href="/collections"
              prefetch={false}
              className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
            >
              View All Collections →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4.5">
            {otherCollections.map(other => (
              <Link
                key={other.slug}
                href={`/collections/${other.slug}`}
                prefetch={false}
                className="matte-card-3d rounded-xl p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="text-3xl mb-3 select-none">{other.icon}</div>
                  <h3 className="font-headline text-sm font-bold text-white group-hover:text-blue-400 transition-colors mb-1 line-clamp-1">
                    {other.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                    {other.description}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-blue-400 flex items-center gap-1">
                  Browse {other.title.split(' ')[0]} →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <PageFooter />
    </div>
  );
}
