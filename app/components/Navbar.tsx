'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeNavOption from './ThemeNavOption';
import TopSupportBanner from './TopSupportBanner';
import NavGlyph from './NavGlyph';

interface NavbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  onlineCount: number;
  regions?: string[];
  activeRegion?: string;
  onRegionChange?: (r: string) => void;
  donationPageEnabled?: boolean;
}

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Request', href: '/request' },
  { label: 'DMCA', href: '/dmca' },
] as const;

export default function Navbar({
  onlineCount,
  donationPageEnabled,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let prev = typeof window !== 'undefined' ? window.scrollY > 8 : false;
    const frame = requestAnimationFrame(() => setScrolled(prev));
    const onScroll = () => {
      const next = window.scrollY > 8;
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
      <div className="nav-inner">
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

        {/* ── Desktop divider + nav links (toggle pills) ── */}
        <span className="nav-divider hidden md:block" aria-hidden="true" />
        <nav className="hidden md:flex items-center gap-1 shrink-0" aria-label="Main navigation">
          {NAV_LINKS.map(link => {
            const isActive = link.href === '/' ? pathname === '/' : pathname === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                prefetch={false}
                className={`nav-pill-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <NavGlyph label={link.label} />
                {link.label}
              </Link>
            );
          })}
          <button
            type="button"
            aria-label="Search websites"
            className="grid size-10 shrink-0 place-items-center rounded-full min-[900px]:hidden"
            onClick={() => {
              const input = document.getElementById('directory-search-input');
              input?.focus({ preventScroll: true });
              input?.scrollIntoView({ block: 'center', behavior: 'instant' });
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
          </button>
        </nav>

        {/* ── Flexible spacer ── */}
        <div className="flex-1 min-w-0" />

        {/* ── Right actions cluster: Unified Highlighted Capsule ── */}
        <div className="flex items-center shrink-0">
          {/* ── Unified Highlighted Capsule Box (No nested boxes) ── */}
          <div className="nav-hud-box">
            {/* 💖 Support Us */}
            <TopSupportBanner initialEnabled={donationPageEnabled} />

            {/* ╵ Vertical Hairline Divider */}
            <span className="nav-hud-divider" aria-hidden="true" />

            {/* 🟢 Live Views Online Counter */}
            <div
              className="nav-online-pill"
              title={`${onlineCount.toLocaleString()} live active viewers`}
            >
              <span className="nav-online-dot" />
              <span className="nav-online-count" suppressHydrationWarning>
                {onlineCount.toLocaleString()}
              </span>
              <span className="nav-online-label">online</span>
            </div>

            {/* ╵ Vertical Hairline Divider */}
            <span className="nav-hud-divider" aria-hidden="true" />

            {/* 🎨 Theme Option in Top Navigation */}
            <ThemeNavOption />
          </div>
        </div>
      </div>
    </header>
  );
}
