'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/data';
import PageHeader from '../components/PageHeader';
import PageFooter from '../components/PageFooter';
import { siteConfig } from '@/lib/siteConfig';
import { checkNsfwContent } from '@/lib/nsfw-filter';
import { usePublicConfig } from '../components/PublicConfigProvider';

interface Target {
  region: string;
  category: string;
}

interface SocialLinksState {
  discord: string;
  telegram: string;
  reddit: string;
  discordHelp: string;
}

export default function RequestClient() {
  const [siteUrl, setSiteUrl] = useState('');
  const [siteName, setSiteName] = useState('');
  const [reason, setReason] = useState('');
  const [hpField, setHpField] = useState(''); // Honeypot bot trap
  const [targets, setTargets] = useState<Target[]>([
    { region: 'Global', category: CATEGORIES[0]?.name ?? 'Movies & Shows' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // 18+ Adult Content Rejection State
  const [nsfwBlocked, setNsfwBlocked] = useState(false);
  const [nsfwTriggerTerm, setNsfwTriggerTerm] = useState('');

  // Dynamic social links from SSR-seeded PublicConfigProvider (0 visitor API fetches)
  const { socialLinks: ctxSocial } = usePublicConfig();
  const social: SocialLinksState = {
    discord: ctxSocial.discord || siteConfig.social.discord,
    telegram: ctxSocial.telegram || siteConfig.social.telegram,
    reddit: ctxSocial.reddit || siteConfig.social.reddit,
    discordHelp: ctxSocial.discordHelp || siteConfig.social.discordHelp || 'https://discord.com/users/1489691541126774857',
  };

  const addTarget = () =>
    setTargets(prev => [
      ...prev,
      { region: 'Global', category: CATEGORIES[0]?.name ?? 'Movies & Shows' },
    ]);

  const removeTarget = (i: number) =>
    setTargets(prev => prev.filter((_, idx) => idx !== i));

  const updateTarget = (i: number, key: keyof Target, val: string) =>
    setTargets(prev =>
      prev.map((t, idx) => (idx === i ? { ...t, [key]: val } : t))
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUrl = siteUrl.trim();
    const cleanName = siteName.trim();
    const cleanReason = reason.trim();

    if (!cleanUrl || !cleanName) {
      setError('Please provide both the website URL and site name.');
      return;
    }

    // ── 18+ / Adult / NSFW Filter Check ──
    const nsfwCheck = checkNsfwContent({
      url: cleanUrl,
      name: cleanName,
      reason: cleanReason,
      tags: targets.map(t => t.category),
    });

    if (nsfwCheck.isNsfw) {
      setNsfwTriggerTerm(nsfwCheck.matchedTerm || '18+ adult indicator');
      setNsfwBlocked(true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteUrl: cleanUrl,
          siteName: cleanName,
          targets,
          reason: cleanReason,
          hp_field: hpField,
        }),
      });

      if (res.ok) {
        setDone(true);
      } else {
        const err = await res.json();
        if (err.isNsfw) {
          setNsfwTriggerTerm(err.matchedTerm || '18+ content indicator');
          setNsfwBlocked(true);
        } else {
          setError(err.error ?? 'Something went wrong. Please check your submission and try again.');
        }
      }
    } catch {
      setError('Network communication error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setDone(false);
    setNsfwBlocked(false);
    setNsfwTriggerTerm('');
    setSiteUrl('');
    setSiteName('');
    setReason('');
    setError('');
    setTargets([{ region: 'Global', category: CATEGORIES[0]?.name ?? 'Movies & Shows' }]);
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
        name: 'Request a Site',
        item: `${siteConfig.url}/request`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col relative page-offset bg-[#060709] text-white">
      <div className="noise-overlay" />
      <PageHeader active="Request" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      {/* ── Hero Section (3D Matte Stealth) ──────────── */}
      <section className="relative overflow-hidden text-center px-4 pt-14 pb-8 sm:pt-20 sm:pb-12">
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[450px] perspective-grid opacity-25" />
          <div className="absolute -top-[25%] left-1/2 -translate-x-1/2 w-[750px] h-[300px] bg-white/[0.03] blur-[120px] rounded-full" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="font-headline text-3xl sm:text-5xl lg:text-[52px] font-black tracking-[-0.035em] leading-[1.12] mb-3.5 text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-400">
            Suggest or Request a Website
          </h1>

          <p className="text-zinc-300/90 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-normal">
            Help us expand our curated directory. We personally test and verify every link before publication. Non-adult, high-speed, and safe websites only.
          </p>
        </div>
      </section>

      {/* ── Main Ergonomic Content Area ─────────────── */}
      <main className="max-w-[1040px] mx-auto px-4 sm:px-6 pb-28 w-full">
        {/* ═══════════════════════════════════════════════ */}
        {/* 1. REJECTION SCREEN: 18+ / ADULT FILTER TRIGGERED */}
        {/* ═══════════════════════════════════════════════ */}
        {nsfwBlocked ? (
          <div className="matte-card-3d rounded-[24px] p-7 sm:p-11 border-l-4 border-l-rose-500/80 relative overflow-hidden text-center max-w-2xl mx-auto">
            {/* Header Icon */}
            <div className="w-16 h-16 rounded-2xl matte-icon-3d mx-auto flex items-center justify-center text-3xl mb-4 select-none shadow-lg border border-rose-500/30 bg-rose-500/10">
              🔞
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full matte-pill-3d border border-rose-500/30 text-rose-400 text-xs font-mono font-bold uppercase mb-3.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
              Submission Rejected
            </div>

            <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-tight mb-3">
              18+ / Adult Content Filter Triggered
            </h2>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-5 max-w-lg mx-auto">
              AllSiteHub strictly enforces a <strong className="text-white font-semibold">family-safe, non-adult web directory</strong> policy. Websites hosting pornography, sexually explicit media, erotic webcams, or 18+ content are strictly prohibited from our index.
            </p>

            {nsfwTriggerTerm && (
              <div className="mb-6 inline-block bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2 text-xs font-mono text-zinc-400">
                Flagged Term / Pattern: <span className="text-rose-400 font-bold">&ldquo;{nsfwTriggerTerm}&rdquo;</span>
              </div>
            )}

            {/* ── False Positive Appeal Card ── */}
            <div className="matte-card-3d rounded-2xl p-6 mb-7 text-left border border-white/10 bg-[#0b0c10]">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-base">🛡️</span>
                <h3 className="font-headline text-sm sm:text-base font-bold text-white">
                  False Positive Appeal (Agar Galti Se Filter Hua Hai)
                </h3>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Agar aapki website completely safe, legal aur clean hai aur yeh automated filter kisi naam ya similarity ki wajah se galti se trigger ho gaya hai, toh aap direct humari editorial desk se contact kar sakte hain manual verification ke liye:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Discord Appeal Button */}
                <a
                  href={social.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="matte-btn-3d px-3 py-2.5 rounded-xl font-bold text-xs text-white bg-[#5865F2]/20 border border-[#5865F2]/40 hover:bg-[#5865F2]/30 flex items-center justify-center gap-2 transition-all"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                  </svg>
                  <span>Discord Server ↗</span>
                </a>

                {/* Direct Discord Help */}
                <a
                  href={social.discordHelp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="matte-btn-3d px-3 py-2.5 rounded-xl font-bold text-xs text-white bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 flex items-center justify-center gap-2 transition-all"
                >
                  <span className="text-emerald-400">💬</span>
                  <span>Discord Help ↗</span>
                </a>

                {/* Telegram Appeal Button */}
                <a
                  href={social.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="matte-btn-3d px-3 py-2.5 rounded-xl font-bold text-xs text-white bg-[#229ED9]/20 border border-[#229ED9]/40 hover:bg-[#229ED9]/30 flex items-center justify-center gap-2 transition-all"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                  </svg>
                  <span>Appeal on Telegram ↗</span>
                </a>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => setNsfwBlocked(false)}
                className="matte-btn-3d px-6 py-2.5 rounded-xl text-white font-bold text-xs"
              >
                ✏️ Edit &amp; Change Submission
              </button>
              <Link
                href="/"
                prefetch={false}
                className="matte-btn-3d px-5 py-2.5 rounded-xl text-zinc-400 font-bold text-xs"
              >
                ← Return to Directory
              </Link>
            </div>
          </div>
        ) : done ? (
          /* ═══════════════════════════════════════════════ */
          /* 2. SUCCESS CONFIRMATION SCREEN                */
          /* ═══════════════════════════════════════════════ */
          <div className="matte-card-3d rounded-[24px] p-7 sm:p-10 text-center max-w-2xl mx-auto border-l-4 border-l-emerald-500/80">
            <div className="w-16 h-16 rounded-2xl matte-icon-3d mx-auto flex items-center justify-center text-3xl mb-4 select-none shadow-lg border border-emerald-500/30 bg-emerald-500/10">
              ✓
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full matte-pill-3d border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase mb-3">
              Request Received
            </div>

            <h2 className="font-headline text-2xl font-black text-white tracking-tight mb-2">
              Website Queued for Review!
            </h2>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-6 max-w-md mx-auto">
              Thank you for suggesting <strong className="text-white">{siteName}</strong>. Our editorial desk will test domain SSL, server response, and ad intrusion limits.
            </p>

            {/* Expedite / Fast-Track Box */}
            <div className="matte-card-3d rounded-2xl p-6 mb-7 text-left border border-white/10 bg-[#0b0c10]">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono font-bold uppercase text-zinc-300">
                  Priority Webmaster Fast-Track
                </span>
              </div>
              <h3 className="font-headline text-sm sm:text-base font-bold text-white mb-1.5">
                ⚡ Inform Us Directly on Discord &amp; Telegram
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Want immediate priority review? Send your website name and mirror details directly on our Discord or Telegram channels so we can test and publish faster:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <a
                  href={social.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="matte-btn-3d px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-[#5865F2]/20 border border-[#5865F2]/40 hover:bg-[#5865F2]/30 flex items-center justify-center gap-2 transition-all"
                >
                  <span>👾 Inform on Discord ↗</span>
                </a>
                <a
                  href={social.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="matte-btn-3d px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-[#229ED9]/20 border border-[#229ED9]/40 hover:bg-[#229ED9]/30 flex items-center justify-center gap-2 transition-all"
                >
                  <span>✈️ Inform on Telegram ↗</span>
                </a>
              </div>

              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs text-zinc-400">
                <span className="truncate pr-2">
                  Tip: Mention &ldquo;<strong>{siteName}</strong>&rdquo; when pinging us
                </span>
                <span className="text-emerald-400 font-mono font-bold text-[11px] shrink-0">
                  ⚡ 24h Review
                </span>
              </div>
            </div>

            <div className="flex gap-3 justify-center flex-wrap">
              <button
                onClick={resetForm}
                className="matte-btn-3d px-6 py-2.5 rounded-xl text-white font-bold text-xs"
              >
                + Submit Another Website
              </button>
              <Link
                href="/"
                prefetch={false}
                className="matte-btn-3d px-6 py-2.5 rounded-xl text-zinc-400 font-bold text-xs"
              >
                ← Back to Directory
              </Link>
            </div>
          </div>
        ) : (
          /* ═══════════════════════════════════════════════ */
          /* 3. ERGONOMIC SUBMISSION FORM & RULES SPLIT    */
          /* ═══════════════════════════════════════════════ */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* ── LEFT: Ergonomic Form (7 cols) ── */}
            <div className="lg:col-span-7 matte-card-3d rounded-[24px] p-6 sm:p-9 border border-white/10 relative overflow-hidden">
              <div className="flex items-center justify-between gap-3 mb-7 pb-4.5 border-b border-white/[0.08]">
                <div>
                  <h2 className="font-headline text-xl sm:text-2xl font-black text-white tracking-[-0.02em]">
                    Submit Website Request
                  </h2>
                  <p className="text-xs sm:text-[13px] text-zinc-400 mt-1 font-normal">
                    Fill in verified domain details for human editorial verification
                  </p>
                </div>
                <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full matte-pill-3d border border-white/10 text-zinc-300 uppercase tracking-wider">
                  Direct Queue
                </span>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5.5">
                {/* Honeypot Bot Trap */}
                <input
                  type="text"
                  name="hp_field"
                  value={hpField}
                  onChange={e => setHpField(e.target.value)}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                {/* Field 1: Website URL */}
                <div>
                  <label className="flex items-center justify-between font-headline text-[13px] font-bold text-zinc-200 mb-2">
                    <span className="flex items-center gap-2">
                      <span className="text-sm">🌐</span>
                      <span>Website URL <strong className="text-rose-400 font-bold">*</strong></span>
                    </span>
                    <span className="text-[11px] font-mono font-normal text-zinc-500">
                      https:// required
                    </span>
                  </label>
                  <input
                    type="url"
                    required
                    value={siteUrl}
                    onChange={e => setSiteUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full bg-[#08090d] border border-white/[0.12] hover:border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/10 rounded-xl px-4 py-3.5 text-sm text-zinc-100 outline-none transition-all placeholder:text-zinc-600 font-mono shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]"
                  />
                </div>

                {/* Field 2: Website Name */}
                <div>
                  <label className="flex items-center justify-between font-headline text-[13px] font-bold text-zinc-200 mb-2">
                    <span className="flex items-center gap-2">
                      <span className="text-sm">✦</span>
                      <span>Website Title / Brand <strong className="text-rose-400 font-bold">*</strong></span>
                    </span>
                    <span className="text-[11px] font-sans font-normal text-zinc-500">
                      Clean display name
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    value={siteName}
                    onChange={e => setSiteName(e.target.value)}
                    placeholder="e.g. FreeFlix Online, FileRepack Hub"
                    className="w-full bg-[#08090d] border border-white/[0.12] hover:border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/10 rounded-xl px-4 py-3.5 text-sm text-zinc-100 outline-none transition-all placeholder:text-zinc-600 font-sans shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]"
                  />
                </div>

                {/* Field 3: Target Categories */}
                <div>
                  <label className="flex items-center justify-between font-headline text-[13px] font-bold text-zinc-200 mb-2">
                    <span className="flex items-center gap-2">
                      <span className="text-sm">🗂️</span>
                      <span>Target Directory Category <strong className="text-rose-400 font-bold">*</strong></span>
                    </span>
                    <span className="text-[11px] font-sans font-normal text-zinc-500">
                      Select primary placement
                    </span>
                  </label>

                  <div className="flex flex-col gap-2.5">
                    {targets.map((t, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <select
                          value={t.category}
                          onChange={e => updateTarget(i, 'category', e.target.value)}
                          className="flex-1 bg-[#08090d] border border-white/[0.12] hover:border-white/20 focus:border-white/40 rounded-xl px-4 py-3 text-xs sm:text-sm text-zinc-100 outline-none transition-all cursor-pointer font-sans shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]"
                        >
                          {CATEGORIES.map(c => (
                            <option
                              key={c.name}
                              value={c.name}
                              style={{ background: '#090a0f', color: '#fff' }}
                            >
                              {c.icon} {c.name}
                            </option>
                          ))}
                        </select>
                        {targets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeTarget(i)}
                            className="w-10 h-10 rounded-xl matte-icon-3d flex items-center justify-center text-zinc-400 hover:text-rose-400 transition-colors text-base font-bold shrink-0"
                            title="Remove category"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}

                    {targets.length < 3 && (
                      <button
                        type="button"
                        onClick={addTarget}
                        className="self-start text-[11px] font-headline font-semibold text-zinc-300 hover:text-white px-3.5 py-1.5 rounded-lg matte-pill-3d border border-white/10 transition-colors flex items-center gap-1.5"
                      >
                        + Add secondary category
                      </button>
                    )}
                  </div>
                </div>

                {/* Field 4: Why should we add it? */}
                <div>
                  <label className="flex items-center justify-between font-headline text-[13px] font-bold text-zinc-200 mb-2">
                    <span className="flex items-center gap-2">
                      <span className="text-sm">💬</span>
                      <span>Highlights &amp; Why Add It?</span>
                    </span>
                    <span className="text-[11px] font-sans font-normal text-zinc-500">
                      Optional editorial notes
                    </span>
                  </label>
                  <textarea
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    rows={3}
                    placeholder="Tell us what makes this site special (e.g. fast 1080p video player, no aggressive redirects, working mirrors, rich archives)..."
                    className="w-full bg-[#08090d] border border-white/[0.12] hover:border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/10 rounded-xl px-4 py-3.5 text-xs sm:text-sm text-zinc-100 outline-none transition-all placeholder:text-zinc-600 resize-y min-h-[90px] leading-relaxed font-sans shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]"
                  />
                </div>

                {/* Real-time Safety Assurance Indicator */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs text-zinc-300 font-sans">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Non-Adult &amp; Family-Safe Filter Active</span>
                  </span>
                  <span className="text-zinc-500 text-[11px] font-mono">Instant Protection</span>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3 text-rose-300 text-xs leading-relaxed font-sans">
                    ⚠️ {error}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className={`matte-btn-3d w-full py-4 rounded-xl text-white font-headline font-extrabold text-sm sm:text-[15px] tracking-wide flex items-center justify-center gap-2.5 border border-white/20 shadow-[0_10px_30px_rgba(0,0,0,0.8)] ${
                    submitting ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-white/35'
                  }`}
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying &amp; Queuing...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-base">✦</span>
                      <span>Submit Website for Review</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* ── RIGHT: Updated Guidelines & Fast-Track (5 cols) ── */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Guidelines Box */}
              <div className="matte-card-3d rounded-[24px] p-6 sm:p-7 border border-white/10">
                <div className="flex items-center gap-2.5 mb-5 pb-3.5 border-b border-white/[0.07]">
                  <span className="text-lg">📋</span>
                  <h3 className="font-headline text-base sm:text-lg font-bold text-white tracking-tight">
                    Submission Quality Standards
                  </h3>
                </div>

                {/* What We Look For */}
                <div className="mb-6">
                  <div className="text-[11px] font-mono font-bold text-zinc-200 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Required Quality Benchmarks:
                  </div>
                  <ul className="space-y-2.5 text-xs text-zinc-300">
                    <li className="flex items-start gap-2.5 leading-relaxed">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] shrink-0 mt-0.5 font-mono">PASS</span>
                      <span><strong className="text-white font-semibold">Active HTTPS:</strong> Valid SSL encryption active on domain.</span>
                    </li>
                    <li className="flex items-start gap-2.5 leading-relaxed">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] shrink-0 mt-0.5 font-mono">PASS</span>
                      <span><strong className="text-white font-semibold">Working Media Servers:</strong> Active playback or direct links.</span>
                    </li>
                    <li className="flex items-start gap-2.5 leading-relaxed">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] shrink-0 mt-0.5 font-mono">PASS</span>
                      <span><strong className="text-white font-semibold">Ad Frequency Cap:</strong> Max 1 ad popup, zero back-button traps.</span>
                    </li>
                    <li className="flex items-start gap-2.5 leading-relaxed">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] shrink-0 mt-0.5 font-mono">PASS</span>
                      <span><strong className="text-white font-semibold">Multi-Device UX:</strong> Operates smoothly on phones and TVs.</span>
                    </li>
                  </ul>
                </div>

                <div className="h-px bg-white/[0.06] mb-6" />

                {/* Strictly Disallowed */}
                <div>
                  <div className="text-[11px] font-mono font-bold text-rose-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    Instantly Disqualified &amp; Banned:
                  </div>
                  <ul className="space-y-2.5 text-xs text-zinc-400">
                    <li className="flex items-start gap-2.5 leading-relaxed">
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400 font-bold text-[10px] shrink-0 mt-0.5 font-mono">BAN</span>
                      <span><strong className="text-zinc-200 font-semibold">18+ / Porn Media:</strong> Zero tolerance for explicit adult content.</span>
                    </li>
                    <li className="flex items-start gap-2.5 leading-relaxed">
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400 font-bold text-[10px] shrink-0 mt-0.5 font-mono">BAN</span>
                      <span><strong className="text-zinc-200 font-semibold">Malware &amp; Auto-APKs:</strong> Stealth background download traps.</span>
                    </li>
                    <li className="flex items-start gap-2.5 leading-relaxed">
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400 font-bold text-[10px] shrink-0 mt-0.5 font-mono">BAN</span>
                      <span><strong className="text-zinc-200 font-semibold">Scam Popups:</strong> Fake virus alert scareware warnings.</span>
                    </li>
                    <li className="flex items-start gap-2.5 leading-relaxed">
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400 font-bold text-[10px] shrink-0 mt-0.5 font-mono">BAN</span>
                      <span><strong className="text-zinc-200 font-semibold">Dead Doorways:</strong> Empty doorway SEO spam domains.</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Webmaster Fast-Track Card */}
              <div className="matte-card-3d rounded-[24px] p-6 border border-white/10 bg-[#0a0b10]">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-base">⚡</span>
                  <h4 className="font-headline text-sm sm:text-base font-bold text-white tracking-tight">
                    Webmaster Fast-Track Review
                  </h4>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed mb-4 font-normal">
                  Webmasters, site creators &amp; curators: Ping us directly on Discord or Telegram to expedite listing verification within 24 hours.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <a
                    href={social.discord}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="matte-btn-3d py-2.5 px-3 rounded-xl text-xs font-headline font-bold text-white flex items-center justify-center gap-1.5 transition-colors border border-white/10"
                  >
                    <span>👾 Discord</span>
                  </a>
                  <a
                    href={social.discordHelp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="matte-btn-3d py-2.5 px-3 rounded-xl text-xs font-headline font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 flex items-center justify-center gap-1.5 transition-colors border border-emerald-500/30"
                  >
                    <span>💬 Discord Help</span>
                  </a>
                  <a
                    href={social.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="matte-btn-3d py-2.5 px-3 rounded-xl text-xs font-headline font-bold text-white flex items-center justify-center gap-1.5 transition-colors border border-white/10"
                  >
                    <span>✈️ Telegram</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <PageFooter />
    </div>
  );
}
