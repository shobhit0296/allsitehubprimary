'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ThemeNavOption from './ThemeNavOption';
import TopSupportBanner from './TopSupportBanner';
import NavGlyph from './NavGlyph';
import { DEFAULT_SOCIAL_LINKS } from '@/lib/siteConfig';
import { usePublicConfig } from './PublicConfigProvider';

const NAV_LINKS = [
  ['Home', '/'],
  ['Benefits', '/benefits'],
  ['Methodology', '/how-we-review-websites'],
  ['About', '/about'],
  ['Request', '/request'],
  ['DMCA', '/dmca'],
] as const;

type ActivePage = string;

export default function PageHeader({ active }: { active?: ActivePage }) {
  const [scrolled, setScrolled] = useState(false);
  const { socialLinks: social, donationPageEnabled } = usePublicConfig();

  useEffect(() => {
    let prev = typeof window !== 'undefined' ? window.scrollY > 12 : false;
    const frame = requestAnimationFrame(() => setScrolled(prev));
    const onScroll = () => {
      const next = window.scrollY > 12;
      if (next !== prev) {
        prev = next;
        setScrolled(next);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav-inner nav-inner--page">
        {/* ── Logo ── hard refresh on click / touch */}
        <Link
          href="/"
          className="nav-logo-link shrink-0 select-none touch-manipulation cursor-pointer"
          onClick={e => {
            if (window.location.pathname === '/' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
              e.preventDefault();
              window.location.reload();
            }
          }}
          aria-label="AllSiteHub — refresh and go to homepage"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icon.svg?v=20261020"
            alt="AllSiteHub logo"
            width={28}
            height={28}
            className="nav-logo-img"
          />
          <span className="nav-logo-text">
            All<span className="nav-logo-accent">Site</span>Hub
          </span>
        </Link>

        <span className="nav-divider hidden md:block" aria-hidden="true" />

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
          {NAV_LINKS.map(([label, href]) => {
            const isActive = label === active;
            return (
              <Link
                key={label}
                href={href}
                prefetch={false}
                className={`nav-pill-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <NavGlyph label={label} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-1 min-w-0" />

        {/* ── Right cluster — always visible with Live Directory Status & Theme Option in HUD Box ── */}
        <div className="nav-right-cluster flex items-center gap-1.5 sm:gap-2 shrink-0">
          <TopSupportBanner initialEnabled={donationPageEnabled} />

          <div className="nav-hud-box">
            {/* 🟢 Live directory status pill */}
            <div
              className="nav-online-pill"
              title="AllSiteHub Live Directory — Verified & Continuously Updated"
            >
              <span className="nav-online-dot" />
              <span className="nav-online-count">Live</span>
              <span className="nav-online-label">Directory</span>
            </div>

            {/* ╵ Vertical Hairline Divider */}
            <span className="nav-hud-divider" aria-hidden="true" />

            {/* 🎨 Theme Option in Top Navigation */}
            <ThemeNavOption />
          </div>

          <a
            href={social.discord || DEFAULT_SOCIAL_LINKS.discord}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join our Discord"
            className="nav-icon-btn hidden sm:flex hover:!border-[#5865F2]/50 hover:!bg-[#5865F2]/10"
          >
            <DiscordIcon />
          </a>

          <a
            href={social.telegram || DEFAULT_SOCIAL_LINKS.telegram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join our Telegram"
            className="nav-icon-btn hidden sm:flex hover:!border-[#229ED9]/50 hover:!bg-[#229ED9]/10"
          >
            <TelegramIcon />
          </a>

          <Link
            href="/"
            prefetch={false}
            className="hidden min-[1400px]:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--text-secondary)] border border-white/12 bg-white/[0.05] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] hover:text-[var(--text-primary)] hover:border-white/22 hover:bg-white/[0.08] transition-all duration-300"
          >
            Browse sites
          </Link>
        </div>
      </div>
    </header>
  );
}

function DiscordIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.249a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.249.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.076.076 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.078.078 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.419 0 1.333-.955 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.419 0 1.333-.946 2.419-2.157 2.419z" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18.894-1.232 5.344-1.782 7.74-.233 1.014-.607 1.353-.969 1.386-.787.072-1.385-.52-2.148-1.02-.194-.128-1.89-1.225-2.073-1.378-.507-.423-.083-.655.124-.87.054-.057 2.47-2.395 2.518-2.6.006-.026.012-.123-.047-.176s-.138-.035-.198-.021c-.084.02-1.428.908-4.032 2.668-.381.263-.727.391-1.036.384-.34-.007-.996-.192-1.484-.351-.598-.194-1.074-.297-1.033-.626.022-.172.26-.348.716-.53 2.798-1.218 4.664-2.022 5.597-2.411 2.662-1.109 3.216-1.301 3.577-1.307.079-.001.257.018.372.112.097.079.124.186.134.263.01.078.02.257.01.37z" />
    </svg>
  );
}
