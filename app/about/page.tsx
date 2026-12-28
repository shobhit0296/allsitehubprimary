import type { Metadata } from 'next';
import Link from 'next/link';
import { CATEGORIES, REGIONS } from '@/lib/data';
import { readDB } from '@/lib/db';
import PageHeader from '../components/PageHeader';
import PageFooter from '../components/PageFooter';
import { COLLECTIONS } from '@/lib/collections';
import { siteConfig } from '@/lib/siteConfig';

export const dynamic = 'force-static';
export const revalidate = 86400; // 24-hour baseline + On-Demand Revalidation via writeDB

export const metadata: Metadata = {
  title: 'About AllSiteHub — Curated Web Directory, Collections & Standards',
  description:
    'Learn about AllSiteHub, our curation standards, editorial collections, safety verification pipeline, and mission to deliver a clean web directory.',
  alternates: {
    canonical: `${siteConfig.url}/about`,
  },
  openGraph: {
    title: 'About AllSiteHub — Curated Web Directory & Guides',
    description:
      'Discover the story, mission, governance, and verification standards behind AllSiteHub.',
    url: `${siteConfig.url}/about`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About AllSiteHub — Web Discovery Directory & Standards',
    description:
      'Learn about AllSiteHub, our curation standards, and curated collections.',
  },
};

const VALUES = [
  {
    icon: '🔍',
    title: 'Curated, Never Scraped',
    desc: 'Every site is manually tested by humans in real desktop and mobile environments. We never populate our directory with automated, unchecked link dumps.',
  },
  {
    icon: '🛡️',
    title: 'Safety & Ad Audits',
    desc: 'We strictly reject sites that bundle aggressive malware, cryptominers, forced app installers, or deceptive phishing buttons.',
  },
  {
    icon: '⚡',
    title: 'Continuous Mirror Health',
    desc: 'When streaming domains change or encounter regional blocks, our curation team verifies and updates live mirror URLs within 24 hours.',
  },
  {
    icon: '🌏',
    title: 'Multi-Region Transparency',
    desc: 'We track domain availability across 16 global regions so international users can immediately find mirrors that work in their location.',
  },
  {
    icon: '⚖️',
    title: '100% Independent & Unbiased',
    desc: 'No pay-to-win placements. Site rankings are strictly earned through uptime, video responsiveness, file security, and user feedback.',
  },
  {
    icon: '🚫',
    title: 'Zero Content Hosting',
    desc: 'AllSiteHub is strictly a discovery index and search aggregator. We do not store, host, or broadcast media files on our own infrastructure.',
  },
];

const FAQS = [
  {
    q: 'What is AllSiteHub and how does it work?',
    a: 'AllSiteHub is a human-curated web directory and search platform. We hand-test and organize the best websites across movies, anime, manga, sports, direct downloads, gaming, open-source apps, and everyday web tools into clean, searchable collections.',
  },
  {
    q: 'Is AllSiteHub completely free to use?',
    a: 'Yes, 100% free forever. There is no account creation required, no credit card requests, and no subscription tier. You can search, browse collections, and launch verified sites instantly.',
  },
  {
    q: 'How does AllSiteHub verify the sites listed?',
    a: 'Every platform undergoes a 4-tier evaluation: 1) Domain SSL & malware scanning; 2) Link health and server uptime check; 3) Ad density and intrusive popup screening; and 4) Mobile and desktop responsive usability testing.',
  },
  {
    q: 'What are Collections on AllSiteHub?',
    a: 'Collections are editorial guides focused on specific use cases (e.g., Best Free Movie Streaming, Ultimate Anime Hubs, High-Speed Direct Downloads). Each collection includes hand-picked sites, feature highlights, and curator tips for safe browsing.',
  },
  {
    q: 'Does AllSiteHub host any movies, files, or streams?',
    a: 'No. AllSiteHub does not host, upload, or control any media content. We operate purely as an informational index and navigation hub pointing to publicly available third-party platforms on the web.',
  },
  {
    q: 'How can I submit a new website or report a dead mirror?',
    a: 'You can submit recommendations or report broken links directly through our Request page. Our editorial team reviews every user submission within 48 hours.',
  },
];

export default async function AboutPage() {
  const db = await readDB();
  const sitesCount = db.sites.filter(s => !s.isHidden).length;

  const featuredCollections = COLLECTIONS.filter(
    c => !['best-ai-websites', 'best-developer-websites', 'best-productivity-websites'].includes(c.slug)
  ).slice(0, 4);

  const stats = [
    { value: `${sitesCount}+`,   label: 'VERIFIED SITES',  icon: '📡' },
    { value: CATEGORIES.length, label: 'CATEGORIES',      icon: '🗂️' },
    { value: REGIONS.length,    label: 'GLOBAL REGIONS',  icon: '🌍' },
    { value: '100%',            label: 'FREE ACCESS',     icon: '✨' },
  ];

  const aboutPageLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About AllSiteHub — Web Discovery Directory & Collections',
    url: `${siteConfig.url}/about`,
    description:
      'AllSiteHub is a free, human-curated directory of verified streaming platforms, download archives, gaming hubs, and useful web tools.',
    mainEntity: {
      '@type': 'Organization',
      name: siteConfig.name,
      alternateName: ['All Site Hub', 'AllSite Hub'],
      url: siteConfig.url,
      logo: `${siteConfig.url}/icon.png`,
      founder: {
        '@type': 'Person',
        name: siteConfig.founder.name,
        jobTitle: siteConfig.founder.role,
        email: siteConfig.contact.email,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        email: siteConfig.contact.email,
        contactType: 'customer support',
      },
      sameAs: [
        siteConfig.social.discord,
        siteConfig.social.telegram,
        siteConfig.social.reddit,
      ],
    },
  };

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
        name: 'About',
        item: `${siteConfig.url}/about`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col relative page-offset bg-[#060709] text-white">
      <div className="noise-overlay" />
      <PageHeader active="About" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      {/* ── Polished Matte Monochrome Hero ───────────── */}
      <section className="relative overflow-hidden text-center px-4 pt-16 pb-12 sm:pt-24 sm:pb-18">
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] perspective-grid opacity-25" />
          <div className="absolute -top-[25%] left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-white/[0.03] blur-[140px] rounded-full" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Eyebrow Monochromatic Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full matte-pill-3d mb-6 border border-white/15">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span className="text-[11px] font-mono tracking-widest uppercase text-zinc-300">
              AllSiteHub Architecture & Manifesto
            </span>
          </div>

          <h1 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black mb-5 leading-tight tracking-tight text-white">
            The Web Directory Built for Clean Discovery
          </h1>

          <p className="text-zinc-400 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto mb-9">
            AllSiteHub is a human-curated directory and guide to the internet’s best websites — covering movies, anime, live TV, gaming repacks, direct downloads, media apps, and everyday online utilities with zero spam.
          </p>

          <div className="flex gap-3.5 justify-center flex-wrap">
            <Link
              href="/collections"
              prefetch={false}
              className="matte-btn-3d px-7 py-3 rounded-xl text-white font-headline font-bold text-xs inline-flex items-center gap-2 border border-white/25"
            >
              Explore Collections →
            </Link>
            <Link
              href="/how-we-review-websites"
              prefetch={false}
              className="matte-btn-3d px-6 py-3 rounded-xl text-zinc-300 font-headline font-bold text-xs border border-white/10"
            >
              Review Methodology
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 pb-28 flex flex-col gap-16 w-full">
        {/* ── 3D Matte Stats Bar (Monochrome) ─────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map(s => (
            <div
              key={s.label}
              className="matte-card-3d rounded-[20px] p-5.5 text-center relative overflow-hidden"
            >
              <div className="text-2xl mb-1.5 select-none">{s.icon}</div>
              <div className="font-headline text-2xl sm:text-3xl font-black text-white tracking-tight">
                {s.value}
              </div>
              <div className="text-[10px] font-mono font-bold text-zinc-400 tracking-wider mt-1">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* ── Mission & The Problem (Split Comparison) ─── */}
        <div>
          <div className="flex items-center gap-2.5 mb-5">
            <span className="text-xl">🎯</span>
            <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
              Our Mission & Philosophy
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
            <div className="matte-card-3d rounded-[22px] p-6 sm:p-7 border-l-2 border-l-white/20">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base font-mono font-bold text-zinc-400">01 //</span>
                <h3 className="font-headline text-base font-bold text-white">
                  The Problem With Modern Search
                </h3>
              </div>
              <p className="text-xs sm:text-[13.5px] text-zinc-400 leading-relaxed">
                Searching for streaming links, download portals, or online tools today is frustrating. Commercial search engines are polluted with SEO keyword-stuffing farms, fake download buttons, malware redirectors, and expired domains.
              </p>
            </div>

            <div className="matte-card-3d rounded-[22px] p-6 sm:p-7 border-l-2 border-l-white/60">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base font-mono font-bold text-white">02 //</span>
                <h3 className="font-headline text-base font-bold text-white">
                  The AllSiteHub Solution
                </h3>
              </div>
              <p className="text-xs sm:text-[13.5px] text-zinc-300 leading-relaxed">
                Every website on AllSiteHub is verified by human curators. We test player buffers, verify working mirrors across 16 countries, and permanently reject sites with deceptive traps or intrusive adware.
              </p>
            </div>
          </div>
        </div>

        {/* ── Featured Editorial Collections ──────────── */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">📚</span>
              <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
                Curated Editorial Collections
              </h2>
            </div>
            <Link
              href="/collections"
              prefetch={false}
              className="text-xs font-mono font-bold text-zinc-300 hover:text-white transition-colors flex items-center gap-1"
            >
              View All Collections →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
            {featuredCollections.map(col => (
              <Link
                key={col.slug}
                href={`/collections/${col.slug}`}
                prefetch={false}
                className="matte-card-3d rounded-[22px] p-6 flex flex-col justify-between group hover:-translate-y-1 transition-transform"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="w-11 h-11 rounded-xl matte-icon-3d flex items-center justify-center text-2xl select-none">
                      {col.icon}
                    </div>
                    {col.badge && (
                      <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full matte-pill-3d border border-white/15 text-zinc-300">
                        {col.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-headline text-base sm:text-lg font-bold text-white group-hover:text-zinc-200 transition-colors mb-1.5">
                    {col.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4 line-clamp-2">
                    {col.description}
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-zinc-300 group-hover:text-white flex items-center gap-1.5 transition-colors">
                  Explore Collection ➔
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── 4-Tier Verification Standards ───────────── */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">🔬</span>
              <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
                Our 4-Step Verification Process
              </h2>
            </div>
            <Link
              href="/how-we-review-websites"
              prefetch={false}
              className="text-xs font-mono font-bold text-zinc-300 hover:text-white transition-colors"
            >
              Full Protocol Details →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
            <div className="matte-card-3d rounded-[22px] p-6 border-l-2 border-l-white/40">
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="w-7 h-7 rounded-lg matte-icon-3d flex items-center justify-center text-xs font-mono font-bold text-white">
                  01
                </span>
                <h3 className="font-headline text-sm font-bold text-white">
                  Domain & Security Scan
                </h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                We verify 256-bit SSL encryption validity and scan domains for known phishing traps, coin miners, or malicious APK triggers.
              </p>
            </div>

            <div className="matte-card-3d rounded-[22px] p-6 border-l-2 border-l-white/40">
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="w-7 h-7 rounded-lg matte-icon-3d flex items-center justify-center text-xs font-mono font-bold text-white">
                  02
                </span>
                <h3 className="font-headline text-sm font-bold text-white">
                  Link Health & Mirror Verification
                </h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Automated edge heartbeat pings test host servers, cloud mirrors, and direct playback links to guarantee listed URLs remain active.
              </p>
            </div>

            <div className="matte-card-3d rounded-[22px] p-6 border-l-2 border-l-white/40">
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="w-7 h-7 rounded-lg matte-icon-3d flex items-center justify-center text-xs font-mono font-bold text-white">
                  03
                </span>
                <h3 className="font-headline text-sm font-bold text-white">
                  Ad-Intrusion Thresholds
                </h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                While third-party sites use ads to cover hosting costs, we reject platforms with inescapable back-button hijacks or deceptive popups.
              </p>
            </div>

            <div className="matte-card-3d rounded-[22px] p-6 border-l-2 border-l-white/40">
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="w-7 h-7 rounded-lg matte-icon-3d flex items-center justify-center text-xs font-mono font-bold text-white">
                  04
                </span>
                <h3 className="font-headline text-sm font-bold text-white">
                  Editorial Tagging & Regions
                </h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Platforms are tagged as Trusted, Featured, or New, with regional compatibility labels so users never open an inaccessible site.
              </p>
            </div>
          </div>
        </div>

        {/* ── Governance & Editorial Leadership ─────────── */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
              Platform Governance & Ownership
            </h2>
            <span className="text-[10.5px] font-mono font-bold tracking-wider uppercase text-zinc-300 matte-pill-3d px-3 py-1 rounded-full border border-white/15">
              Verified Governance
            </span>
          </div>

          <div className="matte-card-3d rounded-[22px] p-7 sm:p-9 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 relative z-10">
              <div className="relative shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl matte-icon-3d flex items-center justify-center text-3xl sm:text-4xl select-none">
                  🏛️
                </div>
                <div className="absolute -bottom-1 -right-1 bg-white/[0.08] text-[10px] font-mono font-bold text-zinc-200 px-2 py-0.5 rounded-full border border-white/20 flex items-center gap-1 shadow-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Core Team
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  <h3 className="font-headline text-xl sm:text-2xl font-bold text-white">
                    AllSiteHub Editorial & Engineering Core
                  </h3>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full matte-pill-3d border border-white/15 text-zinc-300">
                    Independent Curators & Architects
                  </span>
                </div>
                <p className="text-[13.5px] text-zinc-300 leading-relaxed mb-4">
                  AllSiteHub is governed and maintained by an independent editorial team and technical architects dedicated to building an open, honest, and clutter-free web discovery ecosystem. The team actively oversees platform curation, link verification standards, user feature requests, and edge infrastructure.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="mailto:allsitehubsupport@gmail.com"
                    className="matte-btn-3d px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium text-zinc-200 inline-flex items-center gap-2 border border-white/15"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                    allsitehubsupport@gmail.com
                  </a>
                  <span className="text-xs font-mono text-zinc-400 flex items-center gap-1.5">
                    📍 Independent Web Project · Global Operations
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-zinc-300">
              <div className="flex items-start gap-2.5">
                <span className="text-white text-sm select-none">⚖️</span>
                <span>
                  <strong className="text-white block mb-0.5">
                    Ownership & Independence
                  </strong>
                  AllSiteHub is 100% independently owned, self-funded, and managed without third-party influence or sponsored rankings.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-white text-sm select-none">🛡️</span>
                <span>
                  <strong className="text-white block mb-0.5">
                    Editorial Integrity
                  </strong>
                  Every directory inclusion adheres to strict safety, uptime, and minimal ad-intrusion evaluation benchmarks.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Values Grid ─────────────────────────────── */}
        <div>
          <div className="flex items-center gap-2.5 mb-5">
            <span className="text-xl">🌟</span>
            <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
              What Sets AllSiteHub Apart
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VALUES.map(v => (
              <div
                key={v.title}
                className="matte-card-3d rounded-[20px] p-5.5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-2xl mb-3 select-none">{v.icon}</div>
                  <div className="text-sm font-bold text-white mb-1.5">{v.title}</div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── FAQ ─────────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-2.5 mb-5">
            <span className="text-xl">❓</span>
            <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="matte-card-3d rounded-[22px] overflow-hidden divide-y divide-white/5">
            {FAQS.map(faq => (
              <div
                key={faq.q}
                className="p-5.5 sm:p-6 hover:bg-white/[0.015] transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-lg matte-icon-3d flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs font-mono font-bold text-zinc-300">Q</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white mb-1.5">
                      {faq.q}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Contact CTA Terminal ────────────────────── */}
        <div className="matte-card-3d rounded-[22px] p-8 sm:p-11 text-center relative overflow-hidden">
          <div className="max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl matte-icon-3d mx-auto flex items-center justify-center text-2xl mb-3.5 select-none">
              💬
            </div>
            <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
              Have Questions or Feedback?
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm mb-7 max-w-md mx-auto leading-relaxed">
              Whether you want to suggest a new website, report a broken mirror, or partner with us, our curation team is here to help.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <a
                href="mailto:allsitehubsupport@gmail.com"
                className="matte-btn-3d px-6 py-2.5 rounded-xl text-white font-bold text-xs inline-flex items-center gap-2 border border-white/25"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                allsitehubsupport@gmail.com
              </a>
              <Link
                href="/request"
                prefetch={false}
                className="matte-btn-3d px-6 py-2.5 rounded-xl text-zinc-300 font-bold text-xs border border-white/10"
              >
                Suggest a Site
              </Link>
            </div>
          </div>
        </div>
      </div>

      <PageFooter />
    </div>
  );
}
