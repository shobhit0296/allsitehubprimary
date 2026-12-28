import type { Metadata } from 'next';
import PageHeader from '../components/PageHeader';
import PageFooter from '../components/PageFooter';
import DmcaEmailBox from './DmcaEmailBox';
import { siteConfig } from '@/lib/siteConfig';

export const dynamic = 'force-static';
export const revalidate = 604800; // 7 days

export const metadata: Metadata = {
  title: 'DMCA & Copyright Compliance Policy | AllSiteHub',
  description:
    'AllSiteHub DMCA & Copyright Policy. AllSiteHub does not host or store any copyrighted files or streams; it operates solely as an information location tool and link directory.',
  alternates: {
    canonical: `${siteConfig.url}/dmca`,
  },
  openGraph: {
    title: 'DMCA & Copyright Compliance Policy | AllSiteHub',
    description:
      'Official copyright disclaimer, non-hosting declaration, and link takedown procedures for AllSiteHub.',
    url: `${siteConfig.url}/dmca`,
  },
};

const STATS_PILLS = [
  { label: 'Platform Type', value: 'Search & Link Directory', icon: '🔍' },
  { label: 'Hosting Status', value: 'Zero Files Hosted', icon: '🚫' },
  { label: 'Legal Framework', value: '17 U.S.C. § 512(d)', icon: '⚖️' },
  { label: 'Review Turnaround', value: 'Within 24–48 Hours', icon: '⚡' },
];

const TAKEDOWN_STEPS = [
  {
    step: '01',
    title: 'Locate Index Entry',
    desc: 'Identify the exact webpage URL on allsitehub.site where the hyperlink is indexed.',
  },
  {
    step: '02',
    title: 'Verify Ownership',
    desc: 'Confirm you are the legal copyright owner or an officially authorized agent.',
  },
  {
    step: '03',
    title: 'Submit Notice',
    desc: 'Send an email containing all statutory requirements to our designated support desk.',
  },
  {
    step: '04',
    title: 'Prompt Delisting',
    desc: 'Upon verification, the external link is permanently removed from our public index.',
  },
];

const NOTICE_REQUIREMENTS = [
  {
    title: 'Identification of Copyrighted Work',
    desc: 'Clear title, description, or official link showing the original copyrighted work claimed to have been infringed.',
  },
  {
    title: 'Specific URL on AllSiteHub',
    desc: 'The exact URL(s) on allsitehub.site where the directory card or hyperlink appears (e.g., https://www.allsitehub.site/site/example).',
  },
  {
    title: 'Contact Information of Rightsholder',
    desc: 'Your full legal name, company or organization, mailing address, direct phone number, and official corporate email address.',
  },
  {
    title: 'Good Faith Statement',
    desc: '"I have a good faith belief that the use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law."',
    isQuote: true,
  },
  {
    title: 'Perjury Statement & Accuracy Certification',
    desc: '"The information in this notification is accurate, and under penalty of perjury, I am the owner or authorized to act on behalf of the owner of an exclusive right that is allegedly infringed."',
    isQuote: true,
  },
  {
    title: 'Physical or Electronic Signature',
    desc: 'A physical or electronic signature (typing your full legal name is accepted) of the authorized copyright owner.',
  },
];

export default function DmcaPage() {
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
        name: 'DMCA & Copyright Policy',
        item: `${siteConfig.url}/dmca`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col relative page-offset bg-[#060709] text-white">
      <div className="noise-overlay" />
      <PageHeader active="DMCA" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      {/* ── Hero Section (Monochrome Stealth) ──────────── */}
      <section className="relative overflow-hidden text-center px-4 pt-14 pb-8 sm:pt-20 sm:pb-12">
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[450px] perspective-grid opacity-25" />
          <div className="absolute -top-[25%] left-1/2 -translate-x-1/2 w-[750px] h-[300px] bg-white/[0.03] blur-[120px] rounded-full" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full matte-pill-3d border border-white/15 text-zinc-300 text-xs font-mono tracking-wider uppercase mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            17 U.S.C. § 512(d) Compliance Notice
          </div>

          <h1 className="font-headline text-3xl sm:text-5xl lg:text-[52px] font-black tracking-[-0.035em] leading-[1.12] mb-3.5 text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-400">
            DMCA &amp; Copyright Policy
          </h1>

          <p className="text-zinc-300/90 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-normal">
            Non-hosting declaration, information location tool disclosures, and official link takedown procedures for copyright holders.
          </p>
        </div>
      </section>

      {/* ── Main Ergonomic Content Area ─────────────── */}
      <main className="max-w-[1040px] mx-auto px-4 sm:px-6 pb-28 w-full flex flex-col gap-8">
        {/* ── 1. STATS / KEY POLICIES STRIP ─────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {STATS_PILLS.map((pill) => (
            <div
              key={pill.label}
              className="matte-card-3d rounded-2xl p-4 border border-white/10 text-center flex flex-col items-center justify-center gap-1"
            >
              <span className="text-xl mb-0.5">{pill.icon}</span>
              <span className="font-headline font-bold text-xs sm:text-[13px] text-white tracking-tight">
                {pill.value}
              </span>
              <span className="text-[10px] sm:text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
                {pill.label}
              </span>
            </div>
          ))}
        </div>

        {/* ── 2. CORE STATEMENT: ABSOLUTE NON-HOSTING DISCLAIMER ── */}
        <div className="matte-card-3d rounded-[24px] p-6 sm:p-9 border border-white/15 relative overflow-hidden bg-gradient-to-br from-[#0c0d13] to-[#07080b]">
          <div className="flex items-start gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-xl matte-icon-3d flex items-center justify-center text-xl shrink-0 border border-white/15">
              🛡️
            </div>
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                Primary Legal Disclosure
              </span>
              <h2 className="font-headline text-lg sm:text-2xl font-black text-white tracking-tight">
                Non-Hosting &amp; Pure Information Location Tool Notice
              </h2>
            </div>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans">
            <p>
              <strong className="text-white font-semibold">AllSiteHub (www.allsitehub.site)</strong> is an independent, human-curated web directory and search index. <strong className="text-white underline underline-offset-4">We do NOT host, store, stream, upload, broadcast, cache, or maintain any video files, media archives, copyrighted software binaries, or media streams on any server owned or controlled by AllSiteHub.</strong>
            </p>
            <p>
              Every entry displayed on AllSiteHub consists exclusively of a public platform name, an editorial review, and a standard clickable hyperlink (URL) redirecting users to third-party, publicly accessible destinations on the World Wide Web. Our functionality is strictly equivalent to that of an internet search engine, web catalog, or social bookmarking registry.
            </p>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-zinc-300 leading-relaxed">
              <span className="font-headline font-bold text-white block mb-1 text-sm">
                ⚖️ Safe Harbor Under 17 U.S.C. § 512(d) (Information Location Tools)
              </span>
              Under Title II of the Digital Millennium Copyright Act (17 U.S.C. § 512(d)), providers of online information location tools (including directories, search indices, and hypertext links) are protected by statutory safe harbor provisions. AllSiteHub does not possess actual knowledge of infringing activities occurring on independent third-party servers, nor does it receive any direct financial benefit attributable to specific infringing activities on external websites.
            </div>
          </div>
        </div>

        {/* ── 3. INDEPENDENT THIRD-PARTY LIABILITY DISCLAIMER ── */}
        <div className="matte-card-3d rounded-[24px] p-6 sm:p-8 border border-white/10">
          <h2 className="font-headline text-base sm:text-lg font-bold text-white tracking-tight mb-3 flex items-center gap-2">
            <span>🌐</span> Third-Party Content &amp; External Hyperlinks
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-4">
            AllSiteHub has no control over, and assumes no responsibility for, the content, privacy policies, practices, or availability of any third-party websites or services linked to from our directory. External websites operate under their own independent terms of service and are hosted by autonomous web infrastructure providers.
          </p>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            If you are a copyright holder with concerns regarding material hosted on an external website, we encourage you to contact the web host, server provider, or domain registrar directly hosting the files in question to ensure prompt origin removal.
          </p>
        </div>

        {/* ── 4. EXPEDITED DIRECTORY TAKEDOWN PROCEDURE ── */}
        <div className="matte-card-3d rounded-[24px] p-6 sm:p-8 border border-white/10">
          <div className="mb-6">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-400">
              Expedited Delisting Pipeline
            </span>
            <h2 className="font-headline text-lg sm:text-xl font-black text-white tracking-tight mt-1">
              How We Process Copyright Notices &amp; Delist Hyperlinks
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Although AllSiteHub does not host any media files, we respect intellectual property rights and voluntarily maintain an expedited protocol to remove external links from our directory upon receiving a formal, verified notice.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-8">
            {TAKEDOWN_STEPS.map((s) => (
              <div
                key={s.step}
                className="matte-card-3d rounded-xl p-4.5 border border-white/10 relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-mono font-bold text-zinc-500 block mb-2">
                    STEP {s.step}
                  </span>
                  <h3 className="font-headline text-sm font-bold text-white mb-1.5">
                    {s.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Requirements Checklist */}
          <div className="mb-6">
            <h3 className="font-headline text-sm sm:text-base font-bold text-white mb-3">
              Mandatory Notification Requirements (17 U.S.C. § 512(c)(3))
            </h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              To ensure prompt processing and avoid delays, your written communication must contain all statutory elements listed below:
            </p>

            <div className="space-y-3">
              {NOTICE_REQUIREMENTS.map((req, idx) => (
                <div
                  key={req.title}
                  className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-3.5"
                >
                  <span className="w-5 h-5 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-[10px] font-mono font-bold text-white shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="space-y-1">
                    <strong className="text-xs sm:text-[13px] font-headline font-bold text-zinc-100 block">
                      {req.title}
                    </strong>
                    <p
                      className={`text-xs text-zinc-400 leading-relaxed ${
                        req.isQuote ? 'italic text-zinc-300 font-mono text-[11px] bg-black/40 p-2 rounded border border-white/5' : ''
                      }`}
                    >
                      {req.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── 5. COPYABLE TAKEDOWN TEMPLATE ─────────── */}
        <div className="matte-card-3d rounded-[24px] p-6 sm:p-8 border border-white/10 bg-[#090a0f]">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-base">📝</span>
              <h3 className="font-headline text-sm sm:text-base font-bold text-white">
                Pre-Formatted Notice Template
              </h3>
            </div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase">
              Copy &amp; Email
            </span>
          </div>

          <p className="text-xs text-zinc-400 mb-3.5 leading-relaxed">
            You may copy and paste the following template directly into your email to ensure all required fields are included:
          </p>

          <pre className="p-4 rounded-xl bg-black/60 border border-white/10 text-[11px] sm:text-xs font-mono text-zinc-300 leading-relaxed overflow-x-auto whitespace-pre-wrap select-all">
{`To: ${siteConfig.contact.email}
Subject: DMCA Hyperlink Takedown Request — [Name of Copyrighted Work]

Dear AllSiteHub Support Team,

I am writing to formally notify you of copyrighted material indexed on your website in accordance with 17 U.S.C. § 512(d).

1. Copyrighted Work: [Title / Description of original copyrighted work]
2. Exclusive Rights Holder: [Legal Name of Owner or Client]
3. Specific URL(s) on AllSiteHub to be removed:
   - https://www.allsitehub.site/site/[example-slug]
4. My Contact Information:
   - Full Legal Name: [Your Name]
   - Title / Relationship: [e.g., Authorized Counsel / Copyright Agent]
   - Company: [Your Company / Studio]
   - Email: [Your Email]
   - Phone / Address: [Your Telephone and Address]

STATEMENTS:
- I have a good faith belief that the use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.
- The information in this notification is accurate, and under penalty of perjury, I am the owner or authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.

Electronic Signature:
[Type Your Full Legal Name]
Date: [MM/DD/YYYY]`}
          </pre>
        </div>

        {/* ── 6. DESIGNATED CONTACT / AGENT ACTION BOX ── */}
        <div className="matte-card-3d rounded-[24px] p-8 sm:p-10 border border-white/15 text-center relative overflow-hidden bg-gradient-to-b from-[#0e0f16] to-[#07080b]">
          <div className="w-14 h-14 rounded-2xl matte-icon-3d mx-auto flex items-center justify-center text-2xl mb-4 border border-white/15">
            📧
          </div>
          <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
            Designated Copyright Agent
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto mb-6 leading-relaxed">
            Please transmit all DMCA notifications and link delisting requests directly to our designated support inbox:
          </p>

          <DmcaEmailBox email={siteConfig.contact.email} />

          <div className="flex items-center justify-center gap-2 mt-5 text-xs text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Operational Turnaround: External links reviewed and delisted within 24–48 hours</span>
          </div>
        </div>

        {/* ── 7. REPEAT-INFRINGER POLICY (17 U.S.C. § 512(i)) ── */}
        <div className="matte-card-3d rounded-2xl p-5 border border-white/10 text-xs text-zinc-400 leading-relaxed">
          <strong className="text-zinc-200 font-headline font-bold block mb-1">
            🚫 Repeat-Infringer &amp; Permanent Delisting Policy (17 U.S.C. § 512(i))
          </strong>
          In compliance with 17 U.S.C. § 512(i), AllSiteHub enforces a strict repeat-infringer policy. Any third-party domain or submission subject to verified copyright takedown notices is permanently delisted and blocked from re-submission or re-indexing across our directory.
        </div>

        {/* ── 8. SECTION 512(f) PENALTIES FOR MISREPRESENTATION ── */}
        <div className="matte-card-3d rounded-2xl p-5 border border-white/10 text-xs text-zinc-400 leading-relaxed">
          <strong className="text-zinc-200 font-headline font-bold block mb-1">
            ⚠️ 17 U.S.C. § 512(f) Warning Regarding Misrepresentation
          </strong>
          Please be advised that under Section 512(f) of the DMCA, any person who knowingly and materially misrepresents that online material or activity is infringing may be held subject to civil liability and financial damages, including court costs and attorneys&apos; fees incurred by the alleged infringer or service provider. Ensure complete ownership and accuracy before submitting a takedown notice.
        </div>

        {/* Footer Note */}
        <div className="text-center text-zinc-500 text-[11px] leading-relaxed pt-2">
          This Copyright &amp; DMCA Compliance Policy is effective as of January 2026. AllSiteHub reserves the right to amend this policy at any time to reflect statutory or regulatory updates.
        </div>
      </main>

      <PageFooter />
    </div>
  );
}
