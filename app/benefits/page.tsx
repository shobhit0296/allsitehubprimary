import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '../components/PageHeader';
import PageFooter from '../components/PageFooter';
import JsonLd from '../components/JsonLd';
import { siteConfig } from '@/lib/siteConfig';
import { readDB, DEFAULT_SOCIAL_LINKS } from '@/lib/db';

export const dynamic = 'force-static';
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Supporter Benefits & Website Listing Privileges — AllSiteHub',
  description:
    'Discover all exclusive supporter benefits: Guaranteed website listing, fast-track 24h editorial review, exposure to 50,000+ daily visitors, broken link monitoring, and Wall of Fame recognition.',
  alternates: {
    canonical: `${siteConfig.url}/benefits`,
  },
  openGraph: {
    title: 'AllSiteHub Supporter Benefits & Website Listing',
    description:
      'Guaranteed website listing, fast-track 24h editorial review, exposure to 50,000+ daily visitors, and recognition for AllSiteHub contributors.',
    url: `${siteConfig.url}/benefits`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AllSiteHub Supporter Benefits & Website Listing',
    description:
      'Guaranteed website listing, fast-track 24h review, and exposure for webmasters and supporters.',
  },
};

const BENEFITS_LIST = [
  {
    icon: '🚀',
    title: 'Guaranteed Website Listing & Placement',
    highlight: 'Guaranteed Live',
    desc: 'Get your website, blog, streaming platform, or web utility permanently listed and verified in the AllSiteHub directory under the most relevant high-traffic category.',
    actionText: 'Submit Your Website →',
    actionHref: '/request',
    isExternal: false,
  },
  {
    icon: '📈',
    title: 'Direct Exposure to 50,000+ Daily Visitors',
    highlight: 'Organic Reach',
    desc: 'Tap directly into our growing, high-intent global audience actively searching for streaming, tools, anime, manga, and utilities every single day.',
    actionText: 'Explore Categories →',
    actionHref: '/#categories',
    isExternal: false,
  },
  {
    icon: '⚡',
    title: 'Fast-Track 24-Hour Editorial Review',
    highlight: 'Skip the Queue',
    desc: 'Standard public submission queues take up to 7-14 days. Supporter and patron websites bypass the queue and get tested, approved, and indexed within 24 hours.',
    actionText: 'Fast-Track Intake →',
    actionHref: '/request',
    isExternal: false,
  },
  {
    icon: '🔗',
    title: 'Dofollow Backlink & SEO Credibility',
    highlight: 'SEO Authority',
    desc: 'Benefit from high-authority indexation on a trusted, clean directory. Clean metadata, favicon caching, and detailed profile page boost your organic search presence.',
    actionText: 'View Directory →',
    actionHref: '/#directory',
    isExternal: false,
  },
  {
    icon: '🛡️',
    title: 'Automated Mirror & Broken Link Protection',
    highlight: 'Zero Dead Links',
    desc: 'If your domain shifts, encounters regional ISP blocks, or needs a mirror update, ping our priority desk anytime. We update your listing immediately to maintain 100% traffic flow.',
    actionText: 'Discord Help Desk →',
    actionHref: 'https://discord.com/users/1489691541126774857',
    isExternal: true,
  },
  {
    icon: '🌟',
    title: 'Permanent Wall of Fame & Contributor Honor',
    highlight: 'Public Credit',
    desc: 'Get permanently honored on our Community Wall of Fame with your brand or creator name prominently featured. Total privacy option also available.',
    actionText: 'View Wall of Fame →',
    actionHref: '/support#wall-of-fame',
    isExternal: false,
  },
];

const COMMUNITY_PRINCIPLES = [
  {
    icon: '🛡️',
    title: 'No Packages, Plans, or Paywalls',
    highlight: '100% Voluntary',
    description:
      'AllSiteHub is an open public directory. We do not sell commercial packages or lock features behind plans. Any contribution is purely a voluntary gift to cover server hosting and CDN bandwidth.',
    points: [
      'Zero recurring fees or mandatory pricing plans',
      'Contribute any voluntary amount (₹50, ₹100, custom)',
      '100% free open discovery for 50,000+ daily visitors',
    ],
  },
  {
    icon: '⚡',
    title: 'Fast-Track Editorial Review & Publishing',
    highlight: 'Mutual Gratitude',
    description:
      'When you voluntarily sponsor directory server compute, our editorial desk prioritizes testing and publishing your submitted website or mirror link without normal queue delays.',
    points: [
      'Guaranteed editorial testing & safety check within 24h',
      'Direct indexation in relevant high-traffic category',
      'Dedicated profile page with cached favicon and tags',
    ],
  },
  {
    icon: '🌟',
    title: 'Transparent Honor on Wall of Fame',
    highlight: 'Public Credit',
    description:
      'Every contributor who helps keep independent web discovery alive is permanently memorialized on our Community Wall of Fame and platform ledger.',
    points: [
      'Permanent listing on the Community Wall of Fame',
      'Optional anonymous masking if you prefer privacy',
      'Downloadable institutional signed PDF receipt',
    ],
  },
];

const FAQS = [
  {
    q: 'How do I get my website listed after contributing?',
    a: 'After making a voluntary contribution on our Support page, enter your website details in the confirmation form, submit via our Request Page (/request), or reach our direct Discord Help Desk. Our team will fast-track review and publish your listing within 24 hours.',
  },
  {
    q: 'Are there any commercial packages or mandatory fees?',
    a: 'No. AllSiteHub has zero commercial packages, locked paywalls, or mandatory listing fees. All contributions are 100% voluntary community support towards server and bandwidth upkeep. In mutual gratitude, our editorial desk provides priority review, directory listing, and visibility to our supporters.',
  },
  {
    q: 'What types of websites can be listed?',
    a: 'We welcome streaming portals, anime and manga platforms, open-source utilities, developer tools, gaming hubs, and tech discovery sites. Submissions must be functional and safe for visitors.',
  },
  {
    q: 'How long does website review and publishing take?',
    a: 'Standard public requests take 7 to 14 days, but verified supporters and sustainers receive fast-track editorial verification within 24 hours.',
  },
  {
    q: 'Can I update my domain or mirrors after listing?',
    a: 'Yes, absolutely. If your website shifts domains, introduces new mirrors, or experiences ISP blocking, simply message our Discord Help Desk and we update the directory record same-day.',
  },
  {
    q: 'Can I choose to remain completely anonymous?',
    a: 'Yes, absolutely. If you are supporting as an individual patron rather than listing a website, enter "Anonymous" or "Patron" in the supporter name field, and your public acknowledgment will be discreetly masked.',
  },
];

export default async function BenefitsPage() {
  const db = await readDB();
  const discordHelp = db.socialLinks?.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'AllSiteHub Supporter Benefits & Website Listing',
    url: `${siteConfig.url}/benefits`,
    description:
      'Discover supporter benefits: Guaranteed website listing, 24h fast-track review, and directory exposure for AllSiteHub contributors.',
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050608] text-[#e2e2ec] relative selection:bg-white/20 selection:text-white">
      <JsonLd schema={jsonLd} />
      <PageHeader active="Benefits" />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        
        {/* ── 1. HERO SECTION ── */}
        <section className="relative mb-14 text-center max-w-3xl mx-auto pt-4 sm:pt-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-mono font-bold uppercase tracking-wider mb-4 shadow-sm">
            <span>🚀 Supporter Benefits &amp; Website Listing</span>
          </div>

          <h1 className="font-headline text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.12] mb-4">
            Get Your Website Listed &amp;<br />
            <span className="text-zinc-300">Exclusive Directory Perks</span>
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mb-6">
            When you support AllSiteHub, you power independent open web discovery. In return, creators and webmasters receive guaranteed website listings, fast-track 24h editorial review, high-authority exposure to 50,000+ daily visitors, and real-time mirror link monitoring.
          </p>

          {/* Quick Dual Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/support#support-options"
              prefetch={false}
              className="px-6 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-headline font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 flex items-center gap-2"
            >
              <span>💖</span>
              <span>Support &amp; List Your Website</span>
            </Link>

            <Link
              href="/request"
              prefetch={false}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-headline font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 flex items-center gap-2"
            >
              <span>🚀</span>
              <span>Submit Website Fast-Track</span>
            </Link>

            <a
              href={discordHelp}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-headline font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 flex items-center gap-2"
            >
              <span className="text-emerald-400">💬</span>
              <span>Discord Help Desk ↗</span>
            </a>
          </div>
        </section>

        {/* ── 2. CORE BENEFITS GRID ── */}
        <section className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-xl">⭐</span>
            <h2 className="font-headline text-2xl font-black text-white tracking-tight">
              What You Receive as a Contributor
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BENEFITS_LIST.map((b) => (
              <div
                key={b.title}
                className="p-5 rounded-2xl bg-[#0e0f14] border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-2xl">{b.icon}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-zinc-300 bg-zinc-900 border border-zinc-800">
                      {b.highlight}
                    </span>
                  </div>

                  <h3 className="font-headline text-base font-bold text-white mb-2">
                    {b.title}
                  </h3>

                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                    {b.desc}
                  </p>
                </div>

                {b.isExternal ? (
                  <a
                    href={b.actionHref.includes('discord.com') ? discordHelp : b.actionHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-zinc-300 hover:text-white transition-colors flex items-center gap-1"
                  >
                    <span>{b.actionText}</span>
                    <span className="text-[10px]">↗</span>
                  </a>
                ) : (
                  <Link
                    href={b.actionHref}
                    prefetch={false}
                    className="text-xs font-semibold text-zinc-300 hover:text-white transition-colors flex items-center gap-1"
                  >
                    <span>{b.actionText}</span>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── 3. VOLUNTARY SUPPORT & MUTUAL BENEFITS ── */}
        <section className="mb-16">
          <div className="text-center mb-8 max-w-xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold uppercase tracking-wider mb-3">
              <span>🤝 No Commercial Packages — 100% Voluntary</span>
            </div>
            <h2 className="font-headline text-2xl sm:text-3xl font-black text-white tracking-tight mb-2">
              How Supporter Recognition Works
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              We never sell commercial packages or lock features. Any voluntary contribution directly powers open-web infrastructure, and in return we give your website full priority review and directory exposure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto mb-6">
            {COMMUNITY_PRINCIPLES.map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-[#0e0f14] border border-zinc-800 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                      {item.highlight}
                    </span>
                  </div>

                  <h3 className="font-headline text-base font-bold text-white mb-2">
                    {item.title}
                  </h3>

                  <p className="text-xs text-zinc-400 leading-relaxed mb-5">
                    {item.description}
                  </p>

                  <ul className="space-y-2 mb-6">
                    {item.points.map((pt) => (
                      <li key={pt} className="text-xs text-zinc-300 flex items-start gap-2">
                        <span className="text-emerald-400 font-bold shrink-0">✓</span>
                        <span className="leading-tight">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/support#support-options"
                  prefetch={false}
                  className="w-full py-2.5 rounded-xl font-headline font-bold text-xs text-center transition-all block bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white"
                >
                  Make a Voluntary Contribution →
                </Link>
              </div>
            ))}
          </div>

          {/* Micro Assurance Callout */}
          <div className="max-w-5xl mx-auto p-4 sm:p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
            <div className="flex items-start gap-3">
              <span className="text-xl shrink-0 mt-0.5">💡</span>
              <div>
                <div className="text-xs font-bold text-white mb-0.5">
                  Flexible Voluntary Support — Contribute Any Amount
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Whether ₹50, ₹100, or server bandwidth sponsorship, our operations desk handles every supporter with equal dedication and transparency.
                </p>
              </div>
            </div>
            <Link
              href="/support#support-options"
              prefetch={false}
              className="px-5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black font-headline font-bold text-xs shrink-0 transition-all shadow-md active:scale-95"
            >
              Open Support Desk →
            </Link>
          </div>
        </section>

        {/* ── 4. HOW TO GET YOUR WEBSITE LISTED (4-STEP WORKFLOW) ── */}
        <section className="p-6 sm:p-8 rounded-3xl bg-[#0e0f14] border border-zinc-800 mb-16 text-left">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6 pb-6 border-b border-zinc-800">
            <div>
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                DIRECTORY LISTING &amp; VERIFICATION GUIDE
              </span>
              <h2 className="font-headline text-xl sm:text-2xl font-black text-white">
                How to Get Your Website Listed &amp; Verified on AllSiteHub
              </h2>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
              <Link
                href="/request"
                prefetch={false}
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-headline font-bold text-xs sm:text-sm transition-all shadow-md flex items-center gap-2 active:scale-95"
              >
                <span>Submit Website ↗</span>
              </Link>
              <a
                href={discordHelp}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-headline font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
              >
                <span className="text-emerald-400">●</span>
                <span>Discord Help</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
              <span className="w-6 h-6 rounded-full bg-zinc-800 text-white font-mono text-xs font-bold flex items-center justify-center mb-2">1</span>
              <div className="text-xs font-bold text-white mb-1">Make a Voluntary Contribution</div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Contribute any voluntary amount via UPI, Card, or Crypto to sponsor directory compute &amp; review queues.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
              <span className="w-6 h-6 rounded-full bg-zinc-800 text-white font-mono text-xs font-bold flex items-center justify-center mb-2">2</span>
              <div className="text-xs font-bold text-white mb-1">Submit Website Details</div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Provide your website URL, name, and contact handle (Discord / Email) in the payment screen or on the <Link href="/request" prefetch={false} className="text-zinc-200 underline">Request page</Link>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
              <span className="w-6 h-6 rounded-full bg-zinc-800 text-white font-mono text-xs font-bold flex items-center justify-center mb-2">3</span>
              <div className="text-xs font-bold text-white mb-1">Fast-Track 24h Review</div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Our editorial desk immediately tests your site for uptime, safety, and proper category placement without queue delays.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center mb-2">4</span>
              <div className="text-xs font-bold text-emerald-300 mb-1">Live Directory Listing</div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Your website is indexed, published, and featured live for 50,000+ daily visitors across our directory!
              </p>
            </div>
          </div>
        </section>

        {/* ── 5. FREQUENTLY ASKED QUESTIONS (FAQ) ── */}
        <section className="mb-16">
          <div className="text-center mb-8 max-w-xl mx-auto">
            <h2 className="font-headline text-2xl font-black text-white tracking-tight mb-2">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Common questions about contributions, perk verification, and privacy.
            </p>
          </div>

          <div className="space-y-3 max-w-3xl mx-auto">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="p-4 sm:p-5 rounded-2xl bg-[#0e0f14] border border-zinc-800 text-left"
              >
                <h3 className="font-headline text-sm font-bold text-white mb-1.5 flex items-start gap-2">
                  <span className="text-zinc-400 font-mono text-xs">Q.</span>
                  <span>{faq.q}</span>
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed pl-5">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 6. INSTITUTIONAL ASSURANCE CALLOUT ── */}
        <section className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider">
              AllSiteHub Operations Desk &amp; Platform Treasury
            </span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-xl mx-auto mb-4">
            AllSiteHub is a community-driven digital initiative dedicated to open web discovery. We never sell personal data and we do not host third-party files. Every rupee and dollar contributed preserves open access for everyone.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link
              href="/support"
              prefetch={false}
              className="px-5 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black font-headline font-bold text-xs transition-all shadow"
            >
              Go to Support Desk →
            </Link>
            <a
              href={discordHelp}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 rounded-lg bg-[#5865F2]/20 hover:bg-[#5865F2]/30 border border-[#5865F2]/40 text-[#c8cdfa] font-headline font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <span className="text-[#5865F2]">💬</span>
              <span>Discord Help Desk ↗</span>
            </a>
            <Link
              href="/"
              prefetch={false}
              className="px-5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 font-headline font-bold text-xs transition-all"
            >
              Back to Directory
            </Link>
          </div>
        </section>

      </main>

      <PageFooter />
    </div>
  );
}
