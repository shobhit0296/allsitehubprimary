import { publicDonations } from '@/lib/db';
import Image from 'next/image';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '../components/PageHeader';
import PageFooter from '../components/PageFooter';
import JsonLd from '../components/JsonLd';
import DonationCards from '../components/DonationCards';
import TopDonorsSection from '../components/TopDonorsSection';
import SupportEmailButton from './SupportEmailButton';
import { siteConfig } from '@/lib/siteConfig';
import { readDB, DEFAULT_SOCIAL_LINKS } from '@/lib/db';

export const dynamic = 'force-static';
export const revalidate = 86400; // 24-hour baseline + On-Demand Revalidation via writeDB

export const metadata: Metadata = {
  title: 'Support AllSiteHub — Keep Free Knowledge & Tools Alive',
  description:
    'AllSiteHub is a 100% free community platform. Your voluntary support keeps our servers running, maintains fast reliable mirrors, and keeps the directory independent without paywalls.',
  alternates: {
    canonical: `${siteConfig.url}/support`,
  },
  openGraph: {
    title: 'Support AllSiteHub — Hey! We’re Glad You’re Here',
    description:
      'Support AllSiteHub with a coffee tip, UPI, card, or crypto. Help keep streaming guides and tools free for everyone.',
    url: `${siteConfig.url}/support`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Support AllSiteHub — Hey! We’re Glad You’re Here',
    description:
      'Help keep AllSiteHub independent, ad-free, and fast for everyone.',
  },
};

const FAQ_COL_LEFT = [
  {
    icon: 'lock',
    q: 'Is my payment secure?',
    a: 'Yes, absolutely. All payments (UPI, Card, Stripe, PayPal) are processed through bank-grade 256-bit SSL encrypted payment gateways. We never store or handle your payment credentials.',
  },
  {
    icon: 'settings',
    q: 'How will my donation be used?',
    a: '100% of voluntary contributions go toward server hosting, global DNS infrastructure, automated uptime probe monitors, and expanding our verified directory without intrusive popups.',
  },
  {
    icon: 'credit_card',
    q: 'Can I donate a custom amount?',
    a: 'Yes! Select the "Custom Amount" tile on the support card and enter any amount you wish to contribute via UPI, card, or crypto.',
  },
];

const FAQ_COL_RIGHT = [
  {
    icon: 'featured_seasonal_and_gifts',
    q: 'Do I get any special benefits?',
    a: 'Supporters receive our eternal gratitude, an optional permanent badge on our Community Wall of Fame, priority website listing in our directory, and fast-track 24h editorial review.',
  },
  {
    icon: 'receipt_long',
    q: 'Can I get a receipt?',
    a: 'Yes, every gateway (UPI, Buy Me a Coffee, Ko-fi, Stripe) automatically generates an official digital transaction receipt delivered to your screen and email.',
  },
  {
    icon: 'chat_bubble',
    q: 'Other questions?',
    a: 'We are always active! Ping us on our Discord community, message our Telegram channel, or email allsitehubsupport@gmail.com anytime.',
  },
];

export default async function SupportPage() {
  const db = await readDB();
  const social = db.socialLinks || DEFAULT_SOCIAL_LINKS;
  const approvedDonations = publicDonations(db.donations);

  const supportChannels = [
    {
      title: 'Discord Community',
      badge: 'Live Chat',
      icon: (
        <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 24 24">
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
        </svg>
      ),
      desc: 'Get direct 1-on-1 help for payments, verification, or questions on Discord.',
      actionLabel: 'Chat on Discord Help',
      actionHref: social.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp,
      isExternal: true,
    },
    {
      title: 'Telegram Channel',
      badge: 'Broadcasts',
      icon: (
        <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 24 24">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
        </svg>
      ),
      desc: 'Real-time mirror uptime broadcasts, newly verified platforms, and domain shifts.',
      actionLabel: 'Subscribe Channel',
      actionHref: social.telegram || DEFAULT_SOCIAL_LINKS.telegram,
      isExternal: true,
    },
    {
      title: 'Reddit Community',
      badge: 'Discussions',
      icon: (
        <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 24 24">
          <path d="M12 15.5c-1.5 0-2.5-.7-2.6-.8-.2-.2-.2-.5 0-.7.2-.2.5-.2.7 0 .1.1.9.6 1.9.6s1.8-.5 1.9-.6c.2-.2.5-.2.7 0 .2.2.2.5 0 .7-.1.1-1.1.8-2.6.8zm-2.8-3.2c-.7 0-1.2-.5-1.2-1.2s.5-1.2 1.2-1.2 1.2.5 1.2 1.2-.5 1.2-1.2 1.2zm5.6 0c-.7 0-1.2-.5-1.2-1.2s.5-1.2 1.2-1.2 1.2.5 1.2 1.2-.5 1.2-1.2 1.2zm6.2-1.8c-.6 0-1.1.3-1.4.7-1.2-.8-2.8-1.3-4.6-1.4l.8-3.7 2.6.6c.1.7.7 1.2 1.4 1.2.8 0 1.5-.7 1.5-1.5s-.7-1.5-1.5-1.5c-.6 0-1.1.4-1.4.9l-2.9-.6c-.2 0-.4.1-.4.3l-.9 4.3c-1.8.1-3.4.6-4.6 1.4-.3-.4-.8-.7-1.4-.7-.9 0-1.6.7-1.6 1.6 0 .6.3 1.1.8 1.4-.1.4-.1.7-.1 1.1 0 3 3.4 5.5 7.6 5.5s7.6-2.5 7.6-5.5c0-.4 0-.7-.1-1.1.5-.3.8-.8.8-1.4 0-.9-.7-1.6-1.6-1.6z"/>
        </svg>
      ),
      desc: 'Community recommendations, feedback threads, and suggestions on Reddit.',
      actionLabel: 'Join Subreddit',
      actionHref: social.reddit || DEFAULT_SOCIAL_LINKS.reddit,
      isExternal: true,
    },
    {
      title: 'Email Dispatch Desk',
      badge: '< 24h Response',
      icon: (
        <span className="material-symbols-outlined text-[20px] text-white">mail</span>
      ),
      desc: 'Direct email support for partnerships, copyright inquiries, and webmaster verification.',
      actionLabel: siteConfig.contact.email,
      actionHref: `mailto:${siteConfig.contact.email}?subject=AllSiteHub%20Support%20Inquiry`,
      isExternal: false,
      email: siteConfig.contact.email,
    },
    {
      title: 'Website Submission',
      badge: 'Intake Queue',
      icon: (
        <span className="material-symbols-outlined text-[20px] text-white">add_link</span>
      ),
      desc: 'Want your streaming website, tool, or utility featured in our verified directory?',
      actionLabel: 'Go to Request Form',
      actionHref: '/request',
      isExternal: false,
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'AllSiteHub Help & Support Center',
    url: `${siteConfig.url}/support`,
    description:
      'Support AllSiteHub — Hey! We’re Glad You’re Here. Keep the free platform running.',
    mainEntity: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
      contactPoint: {
        '@type': 'ContactPoint',
        email: siteConfig.contact.email,
        contactType: 'customer support',
        availableLanguage: ['English'],
      },
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050608] text-[#e2e2ec] relative selection:bg-white/20 selection:text-white">
      <JsonLd schema={jsonLd} />
      <PageHeader active="Donate" />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-6 pb-10 sm:pb-16">
        {/* ── 1. HERO SECTION (Matching User Mockup with Pure Dark Transparent Glass) ── */}
        <section className="relative mb-6 sm:mb-8 pb-2 sm:pb-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            
            {/* Left Column: Heading, Subtext, Feature Pills */}
            <div className="lg:col-span-7">
              {/* Big Headline */}
              <h1 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] mb-3 sm:mb-5">
                Hey! We&apos;re Glad<br />
                <span className="text-white drop-shadow-[0_2px_15px_rgba(255,255,255,0.2)]">You&apos;re Here</span>
              </h1>

              {/* Subtitle */}
              <p className="text-xs sm:text-base text-slate-300 leading-relaxed max-w-xl mb-5 sm:mb-8">
                AllSiteHub is a free platform built for everyone. Your support helps us keep the website running, improve our services, add new content and stay independent.
              </p>

              {/* 3 Feature Pills with Transparent Black Glass (Horizontal on mobile, full row on desktop) */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-xl">
                {/* Pill 1 */}
                <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-black/45 border border-white/10 shadow-sm backdrop-blur-xl">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white shrink-0">
                    <span className="text-sm sm:text-base">⚡</span>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-slate-400 leading-tight">Keep</div>
                    <div className="text-[11px] sm:text-xs font-bold text-white leading-tight mt-0.5">All Free</div>
                  </div>
                </div>

                {/* Pill 2 */}
                <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-black/45 border border-white/10 shadow-sm backdrop-blur-xl">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white shrink-0">
                    <span className="text-sm sm:text-base">🗄️</span>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-slate-400 leading-tight">Better</div>
                    <div className="text-[11px] sm:text-xs font-bold text-white leading-tight mt-0.5">Servers</div>
                  </div>
                </div>

                {/* Pill 3 */}
                <div className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-black/45 border border-white/10 shadow-sm backdrop-blur-xl">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white shrink-0">
                    <span className="text-sm sm:text-base">👥</span>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-slate-400 leading-tight">Community</div>
                    <div className="text-[11px] sm:text-xs font-bold text-white leading-tight mt-0.5">Driven</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Top Donors Hall of Fame Card (Replacing Laptop Workspace Image) */}
            <div className="lg:col-span-5 relative w-full">
              <TopDonorsSection
                dbDonations={approvedDonations}
                discordHelp={social.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp}
              />
            </div>

          </div>
        </section>

        {/* ── 2. "CHOOSE YOUR SUPPORT" BOX (Interactive Component with Transparent Glass) ── */}
        <section id="support-options" className="mb-14 scroll-mt-24">
          {db.settings?.donationPageEnabled !== false ? (
            <DonationCards
              initialDonations={approvedDonations}
              discordHelp={social.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp}
            />
          ) : (
            <div className="rounded-3xl bg-black/45 border border-white/10 backdrop-blur-xl p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-2xl">
              <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-white/[0.05] border border-white/15 flex items-center justify-center text-3xl">
                ⏸️
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/[0.08] text-white/90 border border-white/15 mb-3">
                Temporarily Paused
              </span>
              <h2 className="font-headline text-2xl sm:text-3xl font-black text-white tracking-tight mb-3">
                Contributions &amp; Payment Gateway Paused
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-6 max-w-lg mx-auto">
                Voluntary community contributions &amp; payment checkouts are currently turned off for maintenance. All existing platform services, mirrors, and directories remain 100% free and active.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={social.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-slate-200 transition-all active:scale-95 shadow-md"
                >
                  <span>Chat on Discord Help</span>
                  <span className="text-xs">↗</span>
                </a>
                <Link
                  href="/"
                  prefetch={false}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/15 text-white font-bold text-xs border border-white/10 transition-all active:scale-95"
                >
                  <span>Browse Directory</span>
                  <span className="text-xs">→</span>
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* ── 3. DIRECT CONTACT CHANNELS (Shifted Directly Below Payment Interface) ── */}
        <section id="channels" className="mb-14 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-white text-lg">💬</span>
                <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
                  Direct Contact Channels
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Route directly to lead curators, mirror testers, and official community broadcasts.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
            {supportChannels.map((ch) => (
              <div
                key={ch.title}
                className="flex flex-col justify-between p-5 rounded-2xl bg-black/45 border border-white/10 hover:border-white/25 backdrop-blur-xl transition-all group shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                      {ch.icon}
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-slate-300 bg-white/[0.04] border border-white/10">
                      {ch.badge}
                    </span>
                  </div>

                  <h3 className="font-headline text-sm font-bold text-white mb-1.5">
                    {ch.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed mb-5">
                    {ch.desc}
                  </p>
                </div>

                {ch.email ? (
                  <SupportEmailButton email={ch.email} />
                ) : (
                  <a
                    href={ch.actionHref}
                    target={ch.isExternal ? '_blank' : undefined}
                    rel={ch.isExternal ? 'noopener noreferrer' : undefined}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-bold text-center bg-white/[0.06] hover:bg-white hover:text-black text-slate-200 border border-white/10 transition-all duration-150 active:scale-95 flex items-center justify-center gap-1.5 select-none"
                  >
                    <span>{ch.actionLabel}</span>
                    {ch.isExternal && <span className="text-[10px] opacity-75">↗</span>}
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── 4. "WHY SUPPORT ALLSITEHUB?" SECTION ── */}
        <section className="mb-14">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-white text-lg">🤍</span>
              <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
                Why Support AllSiteHub?
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Your support directly helps us to:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1 */}
            <div className="p-5 rounded-2xl bg-black/45 border border-white/10 hover:border-white/25 backdrop-blur-xl transition-all">
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white mb-3.5">
                <span className="text-lg">🗄️</span>
              </div>
              <h3 className="font-headline text-sm font-bold text-white mb-1.5">
                Keep Servers Running
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Maintain fast and reliable access for everyone.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-5 rounded-2xl bg-black/45 border border-white/10 hover:border-white/25 backdrop-blur-xl transition-all">
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white mb-3.5">
                <span className="text-lg">📄</span>
              </div>
              <h3 className="font-headline text-sm font-bold text-white mb-1.5">
                Add More Content
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Bring more websites, tools and resources.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-5 rounded-2xl bg-black/45 border border-white/10 hover:border-white/25 backdrop-blur-xl transition-all">
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white mb-3.5">
                <span className="text-lg">🛡️</span>
              </div>
              <h3 className="font-headline text-sm font-bold text-white mb-1.5">
                Stay Independent
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                No forced ads or annoying popups.
              </p>
            </div>

            {/* Card 4 */}
            <div className="p-5 rounded-2xl bg-black/45 border border-white/10 hover:border-white/25 backdrop-blur-xl transition-all">
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white mb-3.5">
                <span className="text-lg">👥</span>
              </div>
              <h3 className="font-headline text-sm font-bold text-white mb-1.5">
                Support Our Small Team
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Helps us continue this work.
              </p>
            </div>
          </div>
        </section>

        {/* ── 5. "YOUR SUPPORT CREATES REAL IMPACT" BANNER ── */}
        <section className="mb-14">
          <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-black/45 p-6 sm:p-8 md:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
            
            {/* Background image on the right */}
            <div className="absolute inset-0 z-0">
              <Image fill
                src="/images/support-impact-mountain.jpg"
                alt="Mountain silhouette"
                className="w-full h-full object-cover object-right opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-transparent" />
            </div>

            <div className="relative z-10 max-w-4xl">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-white text-lg">🛡️</span>
                <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
                  Your Support Creates Real Impact
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-7">
                You are not just donating, you are helping a growing community.
              </p>

              {/* 4 Impact Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
                {/* Stat 1 */}
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-black/65 border border-white/10 backdrop-blur-xl">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white shrink-0">
                    👥
                  </div>
                  <div>
                    <div className="font-headline text-base sm:text-lg font-black text-white leading-tight">
                      15K+
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight">Daily Visitors</div>
                  </div>
                </div>

                {/* Stat 2 */}
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-black/65 border border-white/10 backdrop-blur-xl">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white shrink-0">
                    📁
                  </div>
                  <div>
                    <div className="font-headline text-base sm:text-lg font-black text-white leading-tight">
                      100+
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight">Useful Resources</div>
                  </div>
                </div>

                {/* Stat 3 */}
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-black/65 border border-white/10 backdrop-blur-xl">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white shrink-0">
                    ❤️
                  </div>
                  <div>
                    <div className="font-headline text-xs sm:text-sm font-black text-white leading-tight">
                      A Growing
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight">Community</div>
                  </div>
                </div>

                {/* Stat 4 */}
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-black/65 border border-white/10 backdrop-blur-xl">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white shrink-0">
                    ⭐
                  </div>
                  <div>
                    <div className="font-headline text-base sm:text-lg font-black text-white leading-tight">
                      100%
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight">User Focused</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Handwritten doodle overlay on top-right */}
            <div className="hidden lg:block absolute bottom-8 right-12 text-center pointer-events-none z-10">
              <div className="font-serif italic text-sm text-slate-200">
                Small Support<br />Big Impact
              </div>
              <div className="text-xl text-slate-400 leading-none mt-1">⤷</div>
            </div>

          </div>
        </section>

        {/* ── 6. EMERGENCY BROKEN MIRROR DISPATCH DESK ── */}
        <section id="report" className="mb-14 scroll-mt-24">
          <div className="rounded-2xl sm:rounded-3xl bg-black/45 border border-white/10 backdrop-blur-xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/15 text-slate-200 text-xs font-bold uppercase tracking-wider mb-3">
                <span>🚨 Priority Dispatch Desk</span>
              </div>
              <h3 className="font-headline text-lg sm:text-xl font-black text-white tracking-tight mb-2">
                Spotted a Dead Mirror or Broken Link?
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Streaming and tool domains rotate frequently. If you detect an unreachable platform, bad link, or broken player, dispatch the report directly. Our crawler and manual curators address issues within 24 hours.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={social.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white hover:text-black text-white border border-white/15 text-xs font-bold transition-all duration-150 active:scale-95"
              >
                <span>Help on Discord</span>
                <span className="text-xs">↗</span>
              </a>

              <a
                href={social.telegram || DEFAULT_SOCIAL_LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white hover:text-black text-white border border-white/15 text-xs font-bold transition-all duration-150 active:scale-95"
              >
                <span>Ping Telegram</span>
                <span className="text-xs">↗</span>
              </a>

              <Link
                href="/request"
                prefetch={false}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black hover:bg-slate-200 text-xs font-bold transition-all duration-150 active:scale-95"
              >
                <span>Submit Intake Form</span>
                <span className="text-xs">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── 7. "FREQUENTLY ASKED QUESTIONS" (Exact 2-Col Grid from Mockup) ── */}
        <section id="faq" className="mb-14 scroll-mt-24">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-white text-lg">❓</span>
            <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Left Column */}
            <div className="space-y-3.5">
              {FAQ_COL_LEFT.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl bg-black/45 border border-white/10 hover:border-white/20 p-4 sm:p-5 open:bg-black/60 open:border-white/25 backdrop-blur-xl transition-all duration-150"
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none font-bold text-xs sm:text-sm text-slate-200 hover:text-white transition-colors">
                    <div className="flex items-center gap-3 pr-4">
                      <span className="material-symbols-outlined text-[20px] text-slate-400 shrink-0">
                        {faq.icon}
                      </span>
                      <span>{faq.q}</span>
                    </div>
                    <span className="w-5 h-5 rounded bg-white/[0.04] border border-white/10 flex items-center justify-center text-[10px] text-slate-400 group-open:rotate-180 transition-transform duration-150 shrink-0">
                      ▼
                    </span>
                  </summary>
                  <p className="mt-3 text-xs text-slate-400 leading-relaxed pl-8 pt-2.5 border-t border-white/[0.05]">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>

            {/* Right Column */}
            <div className="space-y-3.5">
              {FAQ_COL_RIGHT.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl bg-black/45 border border-white/10 hover:border-white/20 p-4 sm:p-5 open:bg-black/60 open:border-white/25 backdrop-blur-xl transition-all duration-150"
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none font-bold text-xs sm:text-sm text-slate-200 hover:text-white transition-colors">
                    <div className="flex items-center gap-3 pr-4">
                      <span className="material-symbols-outlined text-[20px] text-slate-400 shrink-0">
                        {faq.icon}
                      </span>
                      <span>{faq.q}</span>
                    </div>
                    <span className="w-5 h-5 rounded bg-white/[0.04] border border-white/10 flex items-center justify-center text-[10px] text-slate-400 group-open:rotate-180 transition-transform duration-150 shrink-0">
                      ▼
                    </span>
                  </summary>
                  <p className="mt-3 text-xs text-slate-400 leading-relaxed pl-8 pt-2.5 border-t border-white/[0.05]">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

      </main>

      <PageFooter />
    </div>
  );
}
