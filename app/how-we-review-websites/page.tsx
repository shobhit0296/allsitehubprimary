import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '../components/PageHeader';
import PageFooter from '../components/PageFooter';
import { siteConfig } from '@/lib/siteConfig';

export const dynamic = 'force-static';
export const revalidate = 86400; // 24-hour baseline

export const metadata: Metadata = {
  title: 'How We Review & Verify Websites — AllSiteHub Quality & Audit Standards',
  description:
    'Explore the 5-stage verification pipeline used by AllSiteHub. We inspect cryptographic SSL integrity, block malware adware, monitor 24h uptime, test stream quality, and verify mobile UX.',
  alternates: {
    canonical: `${siteConfig.url}/how-we-review-websites`,
  },
  openGraph: {
    title: 'How We Review & Verify Websites — AllSiteHub Quality Standards',
    description:
      'Our transparent 5-stage methodology for evaluating, auditing, and ranking websites listed on AllSiteHub.',
    url: `${siteConfig.url}/how-we-review-websites`,
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How We Review & Verify Websites — AllSiteHub Audit Standards',
    description:
      'The 5-stage verification protocol behind AllSiteHub: SSL safety, zero adware traps, 24h mirror uptime, and real utility.',
  },
};

interface CompactStage {
  step: string;
  num: string;
  icon: string;
  name: string;
  oneLiner: string;
  metric: string;
  allowed: string;
  blocked: string;
}

const STAGES: CompactStage[] = [
  {
    step: 'STAGE 01',
    num: '01',
    icon: '🔒',
    name: 'SSL & Security Integrity',
    oneLiner: 'Comprehensive domain inspection verifying 256-bit encryption, certificate validity, and zero malware or phishing flags.',
    metric: 'TLS 1.3 · Clean DNS',
    allowed: 'Valid 256-bit HTTPS · Safe Browsing Pass',
    blocked: 'Phishing Clones · Expired/Self-Signed SSL',
  },
  {
    step: 'STAGE 02',
    num: '02',
    icon: '🛡️',
    name: 'Zero Malicious Adware',
    oneLiner: 'Strictly blocks predatory fake download buttons, background APK/EXE auto-downloads, and back-button navigation hijacking.',
    metric: 'Max 1 Ad Tab · Clean UX',
    allowed: 'Standard Banner Ads · Clear Real Links',
    blocked: 'Fake "Virus" Popups · Background APK Drops',
  },
  {
    step: 'STAGE 03',
    num: '03',
    icon: '⚡',
    name: '24/7 Mirror Health & Uptime',
    oneLiner: 'Continuous heartbeat pings across 16 global regions guarantee active mirrors. Broken domains are replaced within 24 hours.',
    metric: '99%+ Uptime · 16 Regions',
    allowed: 'Working Direct Mirrors · Fast Edge CDN',
    blocked: 'Dead 404/502 Outages · Abandoned Domains',
  },
  {
    step: 'STAGE 04',
    num: '04',
    icon: '🎬',
    name: 'Real Content & Playback',
    oneLiner: 'Verifies buffer-free high-bitrate video servers, multi-language subtitle sync, and eliminates hollow doorway search traps.',
    metric: '1080p Streams · Working Players',
    allowed: 'Multi-Source Fallback · Clean Audio Sync',
    blocked: 'Broken Video Players · Empty Doorway Farms',
  },
  {
    step: 'STAGE 05',
    num: '05',
    icon: '📱',
    name: 'Phone, Smart TV & PC Tested',
    oneLiner: 'Sandbox testing across iOS, Android Chrome, and TV browsers ensuring fluid touch navigation and native fullscreen casting.',
    metric: 'iOS · Android · Smart TV Ready',
    allowed: 'Touch-Friendly Controls · Fullscreen Cast',
    blocked: 'Broken Mobile Layouts · Accidental Ad Traps',
  },
];

const BADGES = [
  {
    label: 'TRUSTED',
    meaning: '6+ months flawless uptime with consistently minimal ad interference.',
  },
  {
    label: 'FEATURED',
    meaning: 'Top editorial pick with fast video buffers and rich content libraries.',
  },
  {
    label: 'NEW',
    meaning: 'Freshly audited in the past 30 days and currently under active monitoring.',
  },
  {
    label: 'BANNED',
    meaning: 'Immediate permanent delist for malware, fake phone alerts, or predatory scams.',
  },
];

export default function ReviewMethodologyPage() {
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
        name: 'How We Review Websites',
        item: `${siteConfig.url}/how-we-review-websites`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col relative page-offset bg-[#060709] text-white">
      <div className="noise-overlay" />
      <PageHeader active="Methodology" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      {/* ── Polished Matte Monochrome Hero ───────────── */}
      <section className="relative overflow-hidden text-center px-4 pt-14 pb-10 sm:pt-20 sm:pb-14">
        {/* Subtle Matte Floor Grid & Monochromatic Glow */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[450px] perspective-grid opacity-25" />
          <div className="absolute -top-[25%] left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-white/[0.03] blur-[120px] rounded-full" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full matte-pill-3d mb-5 text-xs text-zinc-400"
          >
            <Link href="/" prefetch={false} className="hover:text-white transition-colors">
              Home
            </Link>
            <span className="opacity-30">/</span>
            <span className="text-zinc-200 font-medium">Methodology</span>
          </nav>

          {/* Technical Monochromatic Pill */}
          <div className="flex justify-center mb-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full matte-pill-3d border border-white/15 text-zinc-300 text-xs font-mono tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              5-Stage Verification Protocol
            </span>
          </div>

          <h1 className="font-headline text-3xl sm:text-5xl font-extrabold mb-3 tracking-tight text-white leading-tight">
            How We Test & Verify Websites
          </h1>

          <p className="text-zinc-400 text-xs sm:text-sm max-w-xl mx-auto mb-7 leading-relaxed">
            Every site listed on AllSiteHub passes 5 checkpoints. Follow the diagonal path below — each stage connects from the 70% level into the next checkpoint.
          </p>

          {/* Quick Metrics Bar (Monochrome Matte) */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap text-xs">
            <div className="matte-pill-3d px-3.5 py-1.5 rounded-xl text-zinc-300 flex items-center gap-1.5">
              <span className="text-white font-bold">✓</span>
              <span>100% Manually Audited</span>
            </div>
            <div className="matte-pill-3d px-3.5 py-1.5 rounded-xl text-zinc-300 flex items-center gap-1.5">
              <span className="text-white font-bold">⚡</span>
              <span>24h Mirror Replacement</span>
            </div>
            <div className="matte-pill-3d px-3.5 py-1.5 rounded-xl text-zinc-300 flex items-center gap-1.5">
              <span className="text-white font-bold">✕</span>
              <span>Zero Paid Rankings</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5-Stage Diagonal Cascading 70% Pipeline (Roomy & Clean) ── */}
      <main className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pb-28 w-full">
        <div className="relative flex flex-col">

          {/* ════ STAGE 01 (Left Side — Roomy Matte Card) ════ */}
          <div className="relative w-full md:w-[49%] md:mr-auto">
            <div className="matte-card-3d rounded-[22px] p-6 sm:p-7 sm:py-8 border-l-2 border-l-white/40 relative overflow-hidden card-diagonal-accent hover:-translate-y-1 transition-transform">
              {/* Subtle Step Watermark */}
              <div className="absolute right-4 -bottom-1 text-7xl font-mono font-black text-white/[0.03] select-none pointer-events-none">
                01
              </div>

              {/* Header */}
              <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl matte-icon-3d flex items-center justify-center text-2xl shrink-0 select-none">
                    {STAGES[0].icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold tracking-wider text-zinc-200">
                        {STAGES[0].step}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded matte-pill-3d text-zinc-400 border border-white/10">
                        {STAGES[0].metric}
                      </span>
                    </div>
                    <h3 className="font-headline text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
                      {STAGES[0].name}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed mb-5 relative z-10">
                {STAGES[0].oneLiner}
              </p>

              {/* Passes vs Blocked */}
              <div className="grid grid-cols-2 gap-2.5 text-xs pt-4 border-t border-white/[0.07] relative z-10">
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="font-bold text-zinc-200 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span className="text-white">✓</span> PASSES
                  </div>
                  <div className="text-zinc-400 leading-snug text-[11.5px]">
                    {STAGES[0].allowed}
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <div className="font-bold text-zinc-400 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span>✕</span> BLOCKED
                  </div>
                  <div className="text-zinc-500 leading-snug text-[11.5px]">
                    {STAGES[0].blocked}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Diagonal Connector: From Stage 1 (70% down) across to Stage 2 ── */}
          <div className="hidden md:flex items-center justify-center -my-3 z-20 pointer-events-none">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full matte-pill-3d border border-white/20 text-zinc-300 text-[10.5px] font-mono font-bold tracking-wider shadow-md pipeline-arrow-pulse">
              <span>STAGE 01 PASSED</span>
              <span className="text-sm font-bold text-white">↘</span>
              <span>ADVANCING TO AD AUDIT</span>
            </div>
          </div>

          {/* Mobile Down Arrow 1 */}
          <div className="md:hidden flex flex-col items-center my-3.5">
            <div className="w-0.5 h-3 bg-white/20" />
            <div className="px-3 py-1 rounded-full matte-pill-3d border border-white/15 text-zinc-300 text-[10px] font-mono font-bold flex items-center gap-1">
              <span>STAGE 01 PASSED</span>
              <span>↓</span>
            </div>
            <div className="w-0.5 h-3 bg-white/20" />
          </div>

          {/* ════ STAGE 02 (Right Side — Starts at 70% level of Stage 1) ════ */}
          <div className="relative w-full md:w-[49%] md:ml-auto md:-mt-8 lg:-mt-10">
            <div className="matte-card-3d rounded-[22px] p-6 sm:p-7 sm:py-8 border-l-2 border-l-white/40 relative overflow-hidden card-diagonal-accent hover:-translate-y-1 transition-transform">
              <div className="absolute right-4 -bottom-1 text-7xl font-mono font-black text-white/[0.03] select-none pointer-events-none">
                02
              </div>

              <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl matte-icon-3d flex items-center justify-center text-2xl shrink-0 select-none">
                    {STAGES[1].icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold tracking-wider text-zinc-200">
                        {STAGES[1].step}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded matte-pill-3d text-zinc-400 border border-white/10">
                        {STAGES[1].metric}
                      </span>
                    </div>
                    <h3 className="font-headline text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
                      {STAGES[1].name}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed mb-5 relative z-10">
                {STAGES[1].oneLiner}
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-4 border-t border-white/[0.07] relative z-10">
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="font-bold text-zinc-200 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span className="text-white">✓</span> PASSES
                  </div>
                  <div className="text-zinc-400 leading-snug text-[11.5px]">
                    {STAGES[1].allowed}
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <div className="font-bold text-zinc-400 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span>✕</span> BLOCKED
                  </div>
                  <div className="text-zinc-500 leading-snug text-[11.5px]">
                    {STAGES[1].blocked}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Diagonal Connector: From Stage 2 (70% down) across to Stage 3 ── */}
          <div className="hidden md:flex items-center justify-center -my-3 z-20 pointer-events-none">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full matte-pill-3d border border-white/20 text-zinc-300 text-[10.5px] font-mono font-bold tracking-wider shadow-md pipeline-arrow-pulse">
              <span>STAGE 02 AUDITED</span>
              <span className="text-sm font-bold text-white">↙</span>
              <span>ROUTING TO UPTIME PING</span>
            </div>
          </div>

          {/* Mobile Down Arrow 2 */}
          <div className="md:hidden flex flex-col items-center my-3.5">
            <div className="w-0.5 h-3 bg-white/20" />
            <div className="px-3 py-1 rounded-full matte-pill-3d border border-white/15 text-zinc-300 text-[10px] font-mono font-bold flex items-center gap-1">
              <span>STAGE 02 AUDITED</span>
              <span>↓</span>
            </div>
            <div className="w-0.5 h-3 bg-white/20" />
          </div>

          {/* ════ STAGE 03 (Left Side — Starts at 70% level of Stage 2) ════ */}
          <div className="relative w-full md:w-[49%] md:mr-auto md:-mt-8 lg:-mt-10">
            <div className="matte-card-3d rounded-[22px] p-6 sm:p-7 sm:py-8 border-l-2 border-l-white/40 relative overflow-hidden card-diagonal-accent hover:-translate-y-1 transition-transform">
              <div className="absolute right-4 -bottom-1 text-7xl font-mono font-black text-white/[0.03] select-none pointer-events-none">
                03
              </div>

              <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl matte-icon-3d flex items-center justify-center text-2xl shrink-0 select-none">
                    {STAGES[2].icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold tracking-wider text-zinc-200">
                        {STAGES[2].step}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded matte-pill-3d text-zinc-400 border border-white/10">
                        {STAGES[2].metric}
                      </span>
                    </div>
                    <h3 className="font-headline text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
                      {STAGES[2].name}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed mb-5 relative z-10">
                {STAGES[2].oneLiner}
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-4 border-t border-white/[0.07] relative z-10">
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="font-bold text-zinc-200 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span className="text-white">✓</span> PASSES
                  </div>
                  <div className="text-zinc-400 leading-snug text-[11.5px]">
                    {STAGES[2].allowed}
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <div className="font-bold text-zinc-400 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span>✕</span> BLOCKED
                  </div>
                  <div className="text-zinc-500 leading-snug text-[11.5px]">
                    {STAGES[2].blocked}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Diagonal Connector: From Stage 3 (70% down) across to Stage 4 ── */}
          <div className="hidden md:flex items-center justify-center -my-3 z-20 pointer-events-none">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full matte-pill-3d border border-white/20 text-zinc-300 text-[10.5px] font-mono font-bold tracking-wider shadow-md pipeline-arrow-pulse">
              <span>STAGE 03 MONITORED</span>
              <span className="text-sm font-bold text-white">↘</span>
              <span>QUALITY GATE</span>
            </div>
          </div>

          {/* Mobile Down Arrow 3 */}
          <div className="md:hidden flex flex-col items-center my-3.5">
            <div className="w-0.5 h-3 bg-white/20" />
            <div className="px-3 py-1 rounded-full matte-pill-3d border border-white/15 text-zinc-300 text-[10px] font-mono font-bold flex items-center gap-1">
              <span>STAGE 03 MONITORED</span>
              <span>↓</span>
            </div>
            <div className="w-0.5 h-3 bg-white/20" />
          </div>

          {/* ════ STAGE 04 (Right Side — Starts at 70% level of Stage 3) ════ */}
          <div className="relative w-full md:w-[49%] md:ml-auto md:-mt-8 lg:-mt-10">
            <div className="matte-card-3d rounded-[22px] p-6 sm:p-7 sm:py-8 border-l-2 border-l-white/40 relative overflow-hidden card-diagonal-accent hover:-translate-y-1 transition-transform">
              <div className="absolute right-4 -bottom-1 text-7xl font-mono font-black text-white/[0.03] select-none pointer-events-none">
                04
              </div>

              <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl matte-icon-3d flex items-center justify-center text-2xl shrink-0 select-none">
                    {STAGES[3].icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold tracking-wider text-zinc-200">
                        {STAGES[3].step}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded matte-pill-3d text-zinc-400 border border-white/10">
                        {STAGES[3].metric}
                      </span>
                    </div>
                    <h3 className="font-headline text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
                      {STAGES[3].name}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed mb-5 relative z-10">
                {STAGES[3].oneLiner}
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-4 border-t border-white/[0.07] relative z-10">
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="font-bold text-zinc-200 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span className="text-white">✓</span> PASSES
                  </div>
                  <div className="text-zinc-400 leading-snug text-[11.5px]">
                    {STAGES[3].allowed}
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <div className="font-bold text-zinc-400 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span>✕</span> BLOCKED
                  </div>
                  <div className="text-zinc-500 leading-snug text-[11.5px]">
                    {STAGES[3].blocked}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Transition Connector: Into Stage 5 (Centered with generous room, NO GOCHPOCH) ── */}
          <div className="flex flex-col items-center my-6 sm:my-8 z-20">
            <div className="w-0.5 h-5 bg-gradient-to-b from-white/30 to-white/10" />
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full matte-pill-3d border border-white/20 text-zinc-300 text-[10.5px] font-mono font-bold tracking-wider shadow-md pipeline-arrow-pulse">
              <span>STAGE 04 VERIFIED</span>
              <span className="text-sm font-bold text-white">↓</span>
              <span>FINAL MULTI-DEVICE UX AUDIT</span>
            </div>
            <div className="w-0.5 h-5 bg-gradient-to-t from-white/30 to-white/10" />
          </div>

          {/* ════ STAGE 05 (Centered Grand Finale — Spacious, Clear & Uncluttered) ════ */}
          <div className="relative w-full max-w-[620px] mx-auto">
            <div className="matte-card-3d rounded-[22px] p-6 sm:p-8 border-l-2 border-l-white/60 relative overflow-hidden card-diagonal-accent hover:-translate-y-1 transition-transform">
              <div className="absolute right-4 -bottom-1 text-7xl font-mono font-black text-white/[0.03] select-none pointer-events-none">
                05
              </div>

              <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl matte-icon-3d flex items-center justify-center text-2xl shrink-0 select-none">
                    {STAGES[4].icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold tracking-wider text-zinc-200">
                        {STAGES[4].step}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded matte-pill-3d text-zinc-400 border border-white/10">
                        {STAGES[4].metric}
                      </span>
                    </div>
                    <h3 className="font-headline text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
                      {STAGES[4].name}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed mb-5 relative z-10">
                {STAGES[4].oneLiner}
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs pt-4 border-t border-white/[0.07] relative z-10">
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="font-bold text-zinc-200 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span className="text-white">✓</span> PASSES
                  </div>
                  <div className="text-zinc-400 leading-snug text-[11.5px]">
                    {STAGES[4].allowed}
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <div className="font-bold text-zinc-400 flex items-center gap-1.5 mb-1 text-[11px] font-mono">
                    <span>✕</span> BLOCKED
                  </div>
                  <div className="text-zinc-500 leading-snug text-[11.5px]">
                    {STAGES[4].blocked}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Final Certification Seal (Clean Spacing Below Card 5) ── */}
            <div className="mt-8 flex flex-col items-center">
              <div className="w-0.5 h-5 bg-white/20" />
              <div className="px-5 py-2.5 rounded-2xl matte-pill-3d border border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.06)] flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-white/[0.08] border border-white/20 flex items-center justify-center text-white font-bold text-xs">
                  ✓
                </div>
                <div className="text-left">
                  <div className="text-xs font-mono font-bold text-zinc-200">
                    ALL 5 AUDIT CHECKPOINTS CLEARED
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    Site granted official directory listing with 24/7 link monitoring
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Quick Badge Reference (Matte Monochrome) ──── */}
        <section className="matte-card-3d rounded-2xl p-6 sm:p-7 mt-16 mb-10">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-headline text-base sm:text-lg font-bold text-white">
              Trust Badges Reference
            </h3>
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
              Directory Labels
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {BADGES.map(b => (
              <div key={b.label} className="p-3 rounded-xl matte-pill-3d border border-white/10 flex flex-col justify-between">
                <span className="inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-white/20 bg-white/[0.04] text-zinc-200 self-start mb-2">
                  {b.label}
                </span>
                <p className="text-[11px] text-zinc-400 leading-snug">
                  {b.meaning}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Quick Report Box (Matte Monochrome) ──────── */}
        <section className="matte-card-3d rounded-2xl p-6 sm:p-8 text-center">
          <span className="text-2xl mb-1.5 inline-block select-none opacity-80">🚨</span>
          <h3 className="font-headline text-lg font-bold text-white mb-1.5">
            Spotted a dead link or unsafe pop-up?
          </h3>
          <p className="text-xs text-zinc-400 mb-5 max-w-md mx-auto">
            Our team removes dead mirrors and dangerous sites within 24 hours of reporting.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link
              href="/request"
              prefetch={false}
              className="matte-btn-3d px-5 py-2.5 rounded-xl text-white font-bold text-xs inline-flex items-center gap-1.5 border border-white/20"
            >
              Report Broken Link →
            </Link>
            <a
              href="mailto:allsitehubsupport@gmail.com"
              className="matte-btn-3d px-5 py-2.5 rounded-xl text-zinc-300 font-bold text-xs"
            >
              Contact Curators
            </a>
          </div>
        </section>
      </main>

      <PageFooter />
    </div>
  );
}
