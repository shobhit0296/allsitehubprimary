'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import type { SocialLinks } from '@/lib/siteConfig';
import { DEFAULT_SOCIAL_LINKS } from '@/lib/siteConfig';
import type { HomepageConfig } from '@/lib/db';

interface HeroProps {
  totalSites: number;
  totalCategories: number;
  totalRegions?: number;
  regionFlag?: string;
  activeRegion?: string;
  filteredCount?: number;
  totalUsers?: number;
  socialLinks?: SocialLinks;
  homepageConfig?: HomepageConfig;
}

const subscribeDesktopFloat = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  const mqlPointer = window.matchMedia?.('(pointer: coarse)');
  const mqlMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  window.addEventListener('resize', callback, { passive: true });
  mqlPointer?.addEventListener?.('change', callback);
  mqlMotion?.addEventListener?.('change', callback);
  return () => {
    window.removeEventListener('resize', callback);
    mqlPointer?.removeEventListener?.('change', callback);
    mqlMotion?.removeEventListener?.('change', callback);
  };
};

const getDesktopFloatSnapshot = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth >= 768 &&
    !window.matchMedia?.('(pointer: coarse)').matches &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
};

const getDesktopFloatServerSnapshot = (): boolean => false;

const Hero = React.memo(function Hero({
  totalSites,
  totalUsers = 1400000,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  homepageConfig,
}: HeroProps) {
  // Enable continuous floating card animations only on non-coarse desktop viewports
  // to avoid 5 simultaneous backdrop-filter compositor animations on mobile.
  const enableFloat = useSyncExternalStore(
    subscribeDesktopFloat,
    getDesktopFloatSnapshot,
    getDesktopFloatServerSnapshot,
  );

  return (
    <section className="relative overflow-hidden w-full">
      {/* Background decor */}
      <div
        className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
        }}
      >
        <div
          className="absolute -top-[25%] -left-[12%] w-[85%] sm:w-[80%] h-[75%] blur-none sm:blur-[140px] rounded-full transition-colors duration-500"
          style={{ background: 'radial-gradient(circle, var(--primary) 0%, transparent 75%)', opacity: 0.14 }}
        />
        <div
          className="absolute top-[20%] -right-[12%] w-[80%] sm:w-[75%] h-[65%] blur-none sm:blur-[140px] rounded-full transition-colors duration-500"
          style={{ background: 'radial-gradient(circle, var(--secondary) 0%, transparent 75%)', opacity: 0.12 }}
        />
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[95%] sm:w-[90%] h-[40%] blur-none sm:blur-[130px] rounded-full transition-colors duration-500"
          style={{ background: 'radial-gradient(circle, var(--glow) 0%, transparent 75%)', opacity: 0.10 }}
        />
        <div className="absolute inset-0 bg-grid-lux opacity-[0.12] sm:opacity-[0.15]" />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 lg:gap-14 items-center page-offset pb-8 sm:pb-12 lg:pb-16">
        {/* Left — headline */}
        <div className="w-full min-w-0">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full glass-lux mb-4 sm:mb-6 border border-white/10 max-w-full">
            <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-[var(--primary)] shrink-0" />
            <span className="text-[10px] sm:text-[11.5px] font-bold tracking-[0.08em] sm:tracking-[0.1em] uppercase text-[var(--text-accent)] truncate">
              {homepageConfig?.heroBadge || 'Website Discovery Platform'}
            </span>
          </div>

          <h1 className="hero-title">
            {homepageConfig?.heroTitleLine1 || 'Discover Websites.'}
            <br />
            <span className="gradient-text">{homepageConfig?.heroTitleLine2 || 'Search Smarter.'}</span>
          </h1>

          <p className="hero-subtitle">
            {homepageConfig?.heroSubtitle || "AllSiteHub helps you discover useful websites across the internet. Search, explore and refine websites by category to quickly find the tools, resources and online platforms you're looking for."}
          </p>

          {/* ── Matte Community & Support Dock (Merged background finish) ── */}
          <div className="matte-community-dock" role="navigation" aria-label="Community and support channels">
            {/* Discord */}
            <a
              href={socialLinks?.discord || DEFAULT_SOCIAL_LINKS.discord}
              target="_blank"
              rel="noopener noreferrer"
              className="matte-comm-item matte-comm-item--discord group"
              aria-label="Join Discord Community"
              title="Join Discord Community"
            >
              <span className="matte-comm-icon-box">
                <DiscordIcon />
              </span>
              <span className="matte-comm-text">
                <span className="matte-comm-sub">Join</span>
                <span className="matte-comm-name">Discord</span>
              </span>
            </a>

            {/* Telegram */}
            <a
              href={socialLinks?.telegram || DEFAULT_SOCIAL_LINKS.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="matte-comm-item matte-comm-item--telegram group"
              aria-label="Telegram Updates Channel"
              title="Telegram Updates Channel"
            >
              <span className="matte-comm-icon-box">
                <TelegramIcon />
              </span>
              <span className="matte-comm-text">
                <span className="matte-comm-sub">Channel</span>
                <span className="matte-comm-name">Telegram</span>
              </span>
            </a>

            {/* Reddit */}
            <a
              href={socialLinks?.reddit || DEFAULT_SOCIAL_LINKS.reddit}
              target="_blank"
              rel="noopener noreferrer"
              className="matte-comm-item matte-comm-item--reddit group"
              aria-label="Reddit Discussions"
              title="Follow us on Reddit"
            >
              <span className="matte-comm-icon-box">
                <RedditIcon />
              </span>
              <span className="matte-comm-text">
                <span className="matte-comm-sub">Follow</span>
                <span className="matte-comm-name">Reddit</span>
              </span>
            </a>

            {/* Donate / Support */}
            <Link
              href="/support#donate"
              prefetch={false}
              data-no-ad="true"
              className="matte-comm-item matte-comm-item--donate group"
              aria-label="Support & Donate to AllSiteHub"
              title="Support & Donate to AllSiteHub"
            >
              <span className="matte-comm-icon-box">
                <HeartIcon />
              </span>
              <span className="matte-comm-text">
                <span className="matte-comm-sub">Support</span>
                <span className="matte-comm-name">Donate</span>
              </span>
            </Link>
          </div>
        </div>

        {/* Right — floating stat cards */}
        {homepageConfig?.showHeroStats !== false && (
        <div className="relative w-full max-w-[400px] sm:max-w-[560px] md:max-w-2xl lg:max-w-none mx-auto mt-1 lg:mt-0">
          <div className="relative flex items-center justify-center p-0.5 sm:p-1">
            <div className={`grid grid-cols-2 auto-rows-fr items-stretch gap-2.5 sm:gap-3.5 w-full max-w-[344px] sm:max-w-[388px] lg:max-w-[408px]${enableFloat ? ' animate-float-lux' : ''}`}>
              {/* Card 1 — Total Sites */}
              <div className={`glass-lux aspect-square w-full p-3 sm:p-3.5 lg:p-4 rounded-2xl sm:rounded-3xl border border-white/15 card-hover-lux${enableFloat ? ' float-card-1' : ''} flex flex-col justify-between min-w-0`}>
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-blue-400 text-[18px] sm:text-[20px] w-[20px] h-[20px] leading-[20px] text-center overflow-hidden select-none">trending_up</span>
                  </div>
                  <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.06em] uppercase px-1.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300/90">
                    Index
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="font-headline text-xl sm:text-2xl lg:text-[34px] font-extrabold mb-0.5 text-white tracking-tight leading-none">
                    {totalSites}+
                  </div>
                  <div className="text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.05em] sm:tracking-[0.08em] uppercase text-white/60 truncate">
                    Total Sites
                  </div>
                </div>
              </div>

              {/* Card 2 — MoviesNet (Featured Search & Stream Platform) */}
              <a
                href="https://moviesnet.site/"
                target="_blank"
                rel="noopener noreferrer"
                data-no-ad="true"
                aria-label="Visit MoviesNet - Search Any Movie & Stream Directly"
                className={`glass-lux-bright aspect-square w-full p-3 sm:p-3.5 lg:p-4 rounded-2xl sm:rounded-3xl border border-amber-500/35 translate-y-2 lg:translate-y-3 card-hover-lux${enableFloat ? ' float-card-2' : ''} flex flex-col justify-between group cursor-pointer relative overflow-hidden transition-all duration-300 hover:border-amber-400/75 hover:shadow-[0_10px_36px_rgba(232,184,109,0.28)] select-none min-w-0`}
              >
                {/* Ambient gold glow */}
                <div className="hidden sm:block absolute -top-8 -right-8 w-24 h-24 rounded-full bg-amber-400/20 blur-xl pointer-events-none group-hover:scale-150 transition-transform duration-500" />
                <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />

                <div className="relative z-10 flex items-center justify-between gap-1.5 mb-2">
                  <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200 shadow-[0_0_14px_rgba(232,184,109,0.2)]">
                    <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <linearGradient id="hero-mn-gold" x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#f2cc8a" />
                          <stop offset="0.5" stopColor="#e8b86d" />
                          <stop offset="1" stopColor="#c49a4a" />
                        </linearGradient>
                      </defs>
                      <circle cx="19.5" cy="19.5" r="11.25" stroke="url(#hero-mn-gold)" strokeWidth="3.2" fill="rgba(232, 184, 109, 0.14)" />
                      <path d="M13.8 25.2V14.8h2.65l3.05 4.75 3.05-4.75h2.65v10.4h-2.35v-6.1l-2.75 4.2h-1.6l-2.75-4.2v6.1H13.8Z" fill="#f8f4ec" />
                      <path d="M27.8 27.8L36.2 36.2" stroke="url(#hero-mn-gold)" strokeWidth="3.4" strokeLinecap="round" />
                    </svg>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-[8px] sm:text-[9px] font-bold tracking-[0.05em] uppercase px-1.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200 group-hover:bg-amber-400/25 transition-colors">
                    <span>Open</span>
                    <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                  </span>
                </div>

                <div className="relative z-10 min-w-0">
                  <div className="font-headline text-[15px] sm:text-[18px] lg:text-[23px] font-extrabold mb-0.5 tracking-tight leading-none whitespace-nowrap">
                    <span className="text-white">Movies</span>
                    <span className="text-[#e8b86d]">Net</span>
                  </div>
                  <div className="text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.03em] sm:tracking-[0.06em] uppercase text-amber-200/85 truncate">
                    Search &amp; Stream
                  </div>
                </div>
              </a>

              {/* Card 3 — FreeWebStuff (Featured Curated Directory of 20,000+ Free Tools) */}
              <a
                href="https://freewebstuff.site/"
                target="_blank"
                rel="noopener noreferrer"
                data-no-ad="true"
                aria-label="Visit FreeWebStuff - Curated 20,000+ Free Tools & Software"
                className={`glass-lux-bright aspect-square w-full p-3 sm:p-3.5 lg:p-4 rounded-2xl sm:rounded-3xl border border-cyan-500/35 -translate-y-1 card-hover-lux${enableFloat ? ' float-card-3' : ''} flex flex-col justify-between group cursor-pointer relative overflow-hidden transition-all duration-300 hover:border-cyan-400/75 hover:shadow-[0_10px_36px_rgba(56,189,248,0.28)] select-none min-w-0`}
              >
                {/* Ambient cyan glow */}
                <div className="hidden sm:block absolute -top-8 -right-8 w-24 h-24 rounded-full bg-cyan-400/20 blur-xl pointer-events-none group-hover:scale-150 transition-transform duration-500" />
                <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />

                <div className="relative z-10 flex items-center justify-between gap-1.5 mb-2">
                  <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200 shadow-[0_0_14px_rgba(56,189,248,0.2)]">
                    <svg viewBox="0 0 100 100" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <radialGradient id="cardThemePlanetGrad" cx="35%" cy="28%" r="70%">
                          <stop offset="0%" stopColor="#2a374a" />
                          <stop offset="25%" stopColor="#1e2838" />
                          <stop offset="55%" stopColor="#131a26" />
                          <stop offset="85%" stopColor="#0b0f17" />
                          <stop offset="100%" stopColor="#070a10" />
                        </radialGradient>
                        <linearGradient id="cardThemeOrbitCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#38bdf8" />
                          <stop offset="50%" stopColor="#0284c7" />
                          <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.4" />
                        </linearGradient>
                        <linearGradient id="cardThemeOrbitSlate" x1="0%" y1="100%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#0284c7" />
                          <stop offset="50%" stopColor="#cbd5e1" stopOpacity="0.7" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.3" />
                        </linearGradient>
                        <radialGradient id="cardThemeGlint" cx="35%" cy="28%" r="45%">
                          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
                          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.1" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                        </radialGradient>
                        <clipPath id="cardThemeFrontClip">
                          <rect x="0" y="49" width="100" height="51" />
                        </clipPath>
                      </defs>
                      <ellipse cx="50" cy="50" rx="44" ry="15" transform="rotate(-24 50 50)" stroke="url(#cardThemeOrbitSlate)" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
                      <ellipse cx="50" cy="50" rx="48" ry="17" transform="rotate(14 50 50)" stroke="url(#cardThemeOrbitCyan)" strokeWidth="3.4" strokeLinecap="round" />
                      <circle cx="50" cy="50" r="24" fill="url(#cardThemePlanetGrad)" />
                      <circle cx="50" cy="50" r="24" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1.2" />
                      <circle cx="50" cy="50" r="24" fill="url(#cardThemeGlint)" />
                      <g clipPath="url(#cardThemeFrontClip)">
                        <ellipse cx="50" cy="50" rx="44" ry="15" transform="rotate(-24 50 50)" stroke="url(#cardThemeOrbitSlate)" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
                        <ellipse cx="50" cy="50" rx="48" ry="17" transform="rotate(14 50 50)" stroke="url(#cardThemeOrbitCyan)" strokeWidth="3.6" strokeLinecap="round" />
                      </g>
                      <circle cx="85" cy="38" r="3.2" fill="#38bdf8" />
                      <circle cx="16" cy="62" r="2.8" fill="#cbd5e1" />
                    </svg>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-[8px] sm:text-[9px] font-bold tracking-[0.05em] uppercase px-1.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 group-hover:bg-cyan-400/25 transition-colors">
                    <span>Open</span>
                    <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                  </span>
                </div>

                <div className="relative z-10 min-w-0">
                  <div className="font-headline text-[15px] sm:text-[18px] lg:text-[23px] font-extrabold mb-0.5 tracking-tight leading-none whitespace-nowrap">
                    <span className="text-white">FreeWeb</span>
                    <span className="text-[#38bdf8]">Stuff</span>
                  </div>
                  <div className="text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.03em] sm:tracking-[0.06em] uppercase text-cyan-200/85 truncate">
                    20,000+ Free Tools
                  </div>
                </div>
              </a>

              {/* Card 4 — Active Users Till Now */}
              <div className={`glass-lux aspect-square w-full p-3 sm:p-3.5 lg:p-4 rounded-2xl sm:rounded-3xl border border-white/15 translate-y-1 lg:translate-y-2 card-hover-lux${enableFloat ? ' float-card-4' : ''} flex flex-col justify-between min-w-0`}>
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-emerald-400 text-[18px] sm:text-[20px] w-[20px] h-[20px] leading-[20px] text-center overflow-hidden select-none">groups</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[8px] sm:text-[9px] font-bold tracking-[0.06em] uppercase px-1.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live</span>
                  </span>
                </div>
                <div className="min-w-0">
                  <div
                    className="font-headline text-xl sm:text-2xl lg:text-[34px] font-extrabold mb-0.5 text-white tracking-tight leading-none"
                    suppressHydrationWarning
                    title={`${totalUsers.toLocaleString()} all-time active users`}
                  >
                    {totalUsers >= 1_000_000
                      ? `${(totalUsers / 1_000_000).toFixed(1)}M+`
                      : totalUsers >= 1_000
                      ? `${(totalUsers / 1_000).toFixed(1)}K+`
                      : `${totalUsers.toLocaleString()}+`}
                  </div>
                  <div className="text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.05em] sm:tracking-[0.08em] uppercase text-white/60 truncate">
                    Active Users
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </section>
  );
});

export default Hero;

function DiscordIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.249a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.249.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.076.076 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.419 0 1.333-.955 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.419 0 1.333-.946 2.419-2.157 2.419z" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18.894-1.232 5.344-1.782 7.74-.233 1.014-.607 1.353-.969 1.386-.787.072-1.385-.52-2.148-1.02-.194-.128-1.89-1.225-2.073-1.378-.507-.423-.083-.655.124-.87.054-.057 2.47-2.395 2.518-2.6.006-.026.012-.123-.047-.176s-.138-.035-.198-.021c-.084.02-1.428.908-4.032 2.668-.381.263-.727.391-1.036.384-.34-.007-.996-.192-1.484-.351-.598-.194-1.074-.297-1.033-.626.022-.172.26-.348.716-.53 2.798-1.218 4.664-2.022 5.597-2.411 2.662-1.109 3.216-1.301 3.577-1.307.079-.001.257.018.372.112.097.079.124.186.134.263.01.078.02.257.01.37z" />
    </svg>
  );
}

function RedditIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.82 14.15c.036.244.055.492.055.744 0 3.019-3.517 5.47-7.856 5.47-4.34 0-7.857-2.451-7.857-5.47 0-.252.02-.5.055-.744-.542-.246-.92-.79-.92-1.424 0-.86.698-1.558 1.558-1.558.42 0 .8.166 1.08.437 1.062-.766 2.53-1.253 4.16-1.31l.848-3.99a.32.32 0 0 1 .38-.246l2.813.598a1.076 1.076 0 1 1-.086.512l-2.518-.535-.756 3.556c1.61.065 3.056.552 4.11 1.31.28-.27.66-.437 1.08-.437.86 0 1.558.698 1.558 1.558 0 .636-.38 1.183-.926 1.428zM8.16 14.06c-.68 0-1.24-.55-1.24-1.235 0-.686.56-1.246 1.24-1.246.686 0 1.245.56 1.245 1.246 0 .686-.56 1.235-1.245 1.235zm7.68 0c-.68 0-1.24-.55-1.24-1.235 0-.686.56-1.246 1.24-1.246.686 0 1.245.56 1.245 1.246 0 .686-.56 1.235-1.245 1.235zm-6.1 2.02c-.15-.15-.15-.393 0-.543a.386.386 0 0 1 .543 0c.686.686 2.033.75 2.42.75.386 0 1.75-.064 2.42-.75a.386.386 0 0 1 .543 0c.15.15.15.393 0 .543-.75.75-2.11.943-2.963.943-.85 0-2.21-.193-2.963-.943z" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0" aria-hidden="true">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}
