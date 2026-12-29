'use client';

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import type { Site, Category } from '@/lib/data';
import type { SiteSettings, HomepageSectionId } from '@/lib/db';
import { filterSites, getSitesByCategory, CATEGORIES as DEFAULT_CATEGORIES } from '@/lib/data';
import type { SocialLinks } from '@/lib/siteConfig';
import { DEFAULT_SOCIAL_LINKS, slugify } from '@/lib/siteConfig';
import Navbar from './Navbar';
import Hero from './Hero';
import Sidebar from './Sidebar';
import CategorySection from './CategorySection';
import SiteCard from './SiteCard';
import ManagedAdSlot from './ManagedAdSlot';
import { useFavorites } from '@/lib/useFavorites';

import { useLiveOnlineCounter } from '@/lib/useLiveOnlineCounter';
import { calculateAllTimeActiveUsers } from '@/lib/activeUsers';
import { seedPublicSettingsCache, seedSocialLinksCache } from '@/lib/client-public-cache';

/** Converts category name to the section id used by CategorySection */
const catSlug = (name: string) =>
  `cat-${name.replace(/\s+/g, '-').replace(/&/g, 'and').toLowerCase()}`;

interface AllsitehubAppProps {
  sites: Site[];
  categories: Category[];
  regions?: string[];
  socialLinks?: SocialLinks;
  donationPageEnabled?: boolean;
  siteSettings?: SiteSettings;
}

/** Isolates liveOnlineCount ticks so Navbar updates never re-render the directory grid */
const LiveNavbar = React.memo(function LiveNavbar({
  search,
  onSearchChange,
  donationPageEnabled,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  donationPageEnabled: boolean;
}) {
  const liveOnlineCount = useLiveOnlineCounter();
  return (
    <Navbar
      search={search}
      onSearchChange={onSearchChange}
      onlineCount={liveOnlineCount}
      donationPageEnabled={donationPageEnabled}
    />
  );
});

/** Shared memoized directory search bar used in the first category header and empty state */
const DirectorySearchInput = React.memo(function DirectorySearchInput({
  search,
  onSearchChange,
  resultCount,
  showCountAndShortcut = false,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  resultCount?: number;
  showCountAndShortcut?: boolean;
}) {
  return (
    <div className="directory-search relative group flex items-center bg-transparent h-[36px] px-1 transition-all duration-200 w-full sm:w-[220px] md:w-[250px] lg:w-[280px]">
      {/* Luminous Bottom Underline (Highlights on hover & focus with zero box) */}
      <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-40 group-hover:opacity-90 group-focus-within:!opacity-100 group-focus-within:!h-[2px] group-focus-within:shadow-[0_0_12px_rgba(34,211,238,0.85)] transition-all duration-200 pointer-events-none" />

      <div className="text-white/50 group-hover:text-cyan-400 group-focus-within:!text-cyan-400 shrink-0 flex items-center justify-center transition-colors duration-200 drop-shadow-[0_0_6px_rgba(34,211,238,0.4)]">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </div>
      <input
        id="directory-search-input"
        aria-label="Search websites"
        type="search"
        value={search}
        onChange={e => onSearchChange(e.target.value)}
        placeholder="Search sites..."
        className="w-full bg-transparent border-0 border-none outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 shadow-none focus:shadow-none px-2.5 text-[12.5px] sm:text-[13px] font-medium text-white placeholder:text-white/40 focus:placeholder:text-white/25 leading-none tracking-[-0.01em]"
      />
      {search ? (
        showCountAndShortcut ? (
          <div className="flex items-center gap-1.5 shrink-0 z-10">
            <span className="text-[10px] font-mono font-bold text-cyan-300 bg-cyan-500/20 px-1.5 py-0.5 rounded-full border border-cyan-400/30 tabular-nums">
              {resultCount}
            </span>
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
              className="w-4 h-4 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer shrink-0 ml-0.5"
            >
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange('')}
            className="w-4 h-4 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer shrink-0 ml-1 z-10"
          >
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )
      ) : showCountAndShortcut ? (
        <kbd className="hidden sm:inline-flex items-center text-[9.5px] font-mono font-medium text-white/35 group-hover:text-white/60 group-focus-within:!text-cyan-300/80 bg-transparent select-none shrink-0 tracking-wider transition-colors duration-200">
          ⌘K
        </kbd>
      ) : null}
    </div>
  );
});

export default function AllsitehubApp({ sites, categories: initialCategories, socialLinks = DEFAULT_SOCIAL_LINKS, donationPageEnabled = true, siteSettings }: AllsitehubAppProps) {
  const hp = siteSettings?.homepage;
  const showAds = hp?.showAdPlacements !== false;
  const favoritesEnabled = siteSettings?.favoritesEnabled !== false;
  const publicDirectoryEnabled = siteSettings?.publicDirectoryEnabled !== false;
  const sectionOrder: HomepageSectionId[] = (hp?.sectionOrder && hp.sectionOrder.length > 0)
    ? hp.sectionOrder
    : ['featured', 'trending', 'popular_categories', 'latest', 'directory'];
  // Merge default categories so new categories render immediately even if edge/proxy caches serve older HTML props
  const categories = useMemo(() => {
    const list = Array.isArray(initialCategories) ? [...initialCategories] : [];
    for (const def of DEFAULT_CATEGORIES) {
      if (!list.some(c => c.name.toLowerCase() === def.name.toLowerCase())) {
        list.push(def);
      }
    }
    return list;
  }, [initialCategories]);

  const [liveSitesOverride, setLiveSitesOverride] = useState<{ base: Site[]; data: Site[] } | null>(null);
  const [liveSocialOverride, setLiveSocialOverride] = useState<{ base: SocialLinks; data: SocialLinks } | null>(null);
  const liveSites = liveSitesOverride && liveSitesOverride.base === sites ? liveSitesOverride.data : sites;
  const liveSocialLinks = liveSocialOverride && liveSocialOverride.base === socialLinks
    ? liveSocialOverride.data
    : (socialLinks ?? DEFAULT_SOCIAL_LINKS);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(categories[0]?.name ?? 'Movies & Shows');
  const { bookmarks, toggleBookmark, clearAllBookmarks } = useFavorites();

  useEffect(() => {
    if (socialLinks) {
      seedSocialLinksCache(socialLinks);
    }
  }, [socialLinks]);

  useEffect(() => {
    seedPublicSettingsCache({ donationPageEnabled });
  }, [donationPageEnabled]);

  // Re-fetch latest sites helper (supports cache-busting for instant admin updates)
  const latestSitesRequest = useRef(0);
  const fetchLiveSites = useCallback((force = false) => {
    const requestId = ++latestSitesRequest.current;
    const url = force ? `/api/sites?_t=${Date.now()}` : '/api/sites';
    fetch(url, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (requestId === latestSitesRequest.current && Array.isArray(data?.sites)) {
          setLiveSitesOverride({ base: sites, data: data.sites });
        }
      })
      .catch(() => {});
  }, [sites]);

  // Re-fetch latest social links helper (supports cache-busting for instant admin updates)
  const fetchLiveSocial = useCallback((force = false) => {
    const url = force ? `/api/social?_t=${Date.now()}` : '/api/social';
    fetch(url, force ? { cache: 'no-store' } : undefined)
      .then(res => res.json())
      .then(data => {
        if (data && typeof data === 'object') {
          const next = {
            telegram: data.telegram || DEFAULT_SOCIAL_LINKS.telegram,
            discord: data.discord || DEFAULT_SOCIAL_LINKS.discord,
            reddit: data.reddit || DEFAULT_SOCIAL_LINKS.reddit,
            discordHelp: data.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp,
          };
          seedSocialLinksCache(next);
          setLiveSocialOverride({
            base: socialLinks,
            data: next,
          });
        }
      })
      .catch(() => {});
  }, [socialLinks]);

  // Real-time synchronization across browser tabs (BroadcastChannel + storage event + admin-only tab visibility)
  useEffect(() => {
    // 1. Cross-tab BroadcastChannel for 0ms instant sync when admin saves
    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        bc = new BroadcastChannel('ash_live_sync');
        bc.onmessage = (event) => {
          if (event.data?.type === 'DATA_CHANGED') {
            fetchLiveSites(true);
            fetchLiveSocial(true);
          }
        };
      } catch {}
    }

    // 2. Storage event listener (fallback for browsers without BroadcastChannel)
    const handleStorage = (e: StorageEvent) => {
      if (!bc && e.key === 'ash_last_update_ts') {
        fetchLiveSites(true);
        fetchLiveSocial(true);
      }
    };
    window.addEventListener('storage', handleStorage);

    // 3. Re-fetch when switching back to frontend tab (admins ONLY; zero visitor fetches)
    let lastFetched = 0;
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      const isAdmin = typeof document !== 'undefined' && (
        document.cookie.includes('ash_admin') ||
        document.cookie.includes('ash_admin_active') ||
        document.cookie.includes('shobhitadmin') ||
        document.cookie.includes('adminshobhit') ||
        (typeof localStorage !== 'undefined' && localStorage.getItem('ash_is_admin') === '1')
      );

      // Admins: ALWAYS fetch fresh live sites & social links on tab focus with cache-busting
      if (isAdmin && (now - lastFetched >= 5000)) {
        lastFetched = now;
        fetchLiveSites(true);
        fetchLiveSocial(true);
      }
      // Note: Regular visitors receive pre-rendered SSG/ISR payload. No background /api/sites polling
      // is performed to preserve Vercel free-tier function invocations and fast origin transfer.
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (bc) bc.close();
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchLiveSites, fetchLiveSocial]);

  // ── All-time total users / visitors — purely client-side, zero serverless calls ──
  // calculateAllTimeActiveUsers() computes the counter from elapsed time since anchor date.
  // No POST/GET to any backend, so Vercel free-tier quota is never drained.
  const [totalUsers, setTotalUsers] = useState<number>(1400000);

  useEffect(() => {
    // Populate client-calculated dynamic value after first paint to prevent hydration mismatch & cascading sync setState
    const initRaf = requestAnimationFrame(() => {
      setTotalUsers(calculateAllTimeActiveUsers());

      // Read ?q= search param from URL
      try {
        const params = new URLSearchParams(window.location.search);
        const q = params.get('q');
        if (q) setSearch(q);
      } catch {
        // ignore
      }
    });

    // Update counter once per minute so it ticks forward smoothly
    const interval = setInterval(() => {
      setTotalUsers(calculateAllTimeActiveUsers());
    }, 60_000);

    // Keyboard shortcuts for search (Ctrl+K, /, Escape)
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const input = document.getElementById('directory-search-input') as HTMLInputElement | null;
        if (input) {
          input.focus();
          input.select();
        }
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const input = document.getElementById('directory-search-input') as HTMLInputElement | null;
        if (input) {
          input.focus();
          input.select();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(initRaf);
      clearInterval(interval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const query = search.trim().toLowerCase();
  const baseSites = useMemo(() => filterSites(liveSites, '', 'Global', 'all'), [liveSites]);
  const baseGroups = useMemo(() => getSitesByCategory(baseSites, true), [baseSites]);
  const categoryCounts = useMemo(() => Object.fromEntries(
    categories.map(c => [c.name, baseGroups[c.name.toLowerCase()]?.length ?? 0]),
  ), [categories, baseGroups]);

  const filteredSites = useMemo(
    () => query ? filterSites(baseSites, query, 'Global', 'all') : baseSites,
    [baseSites, query],
  );
  const favoriteSites = useMemo(() => {
    if (!bookmarks.size) return [];
    const byId = new Map(filteredSites.map(site => [site.id, site]));
    const list: Site[] = [];
    bookmarks.forEach(id => {
      const site = byId.get(id);
      if (site) list.push(site);
    });
    return list;
  }, [bookmarks, filteredSites]);

  const grouped = useMemo(
    () => query ? getSitesByCategory(filteredSites, true) : baseGroups,
    [query, filteredSites, baseGroups],
  );
  const getSitesForCategory = useCallback(
    (name: string) => grouped[name.toLowerCase()] ?? [],
    [grouped],
  );

  const visibleCategories = useMemo(
    () => categories.filter(c => getSitesForCategory(c.name).length > 0),
    [categories, getSitesForCategory],
  );

  // ── Scroll spy — highlight sidebar category as sections scroll into view ──
  const scrollSpyActive = useRef(true);
  const scrollSpyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeCategoryRef = useRef(activeCategory);

  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    const slugToCat = new Map<string, string>();
    const sections: HTMLElement[] = [];
    for (let i = 0; i < visibleCategories.length; i++) {
      const catName = visibleCategories[i].name;
      const slug = catSlug(catName);
      slugToCat.set(slug, catName);
      const el = document.getElementById(slug);
      if (el) sections.push(el);
    }

    if (sections.length === 0) return;

    let rafId: number | null = null;

    const observer = new IntersectionObserver(
      entries => {
        if (!scrollSpyActive.current) return;
        if (rafId) cancelAnimationFrame(rafId);

        rafId = requestAnimationFrame(() => {
          // Find the topmost intersecting section
          let topmost: IntersectionObserverEntry | null = null;
          for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (!entry.isIntersecting) continue;
            if (!topmost || entry.boundingClientRect.top < topmost.boundingClientRect.top) {
              topmost = entry;
            }
          }

          if (topmost) {
            const matchedName = slugToCat.get(topmost.target.id);
            // ONLY update state if the category actually changed!
            if (matchedName && matchedName !== activeCategoryRef.current) {
              setActiveCategory(matchedName);
            }
          }
        });
      },
      { rootMargin: '-15% 0px -50% 0px', threshold: 0.1 },
    );

    sections.forEach(s => observer.observe(s));
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [visibleCategories]);

  // ── Auto-scroll active chip into view inside mobile category bar ──
  const mobileCatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mobileCatContainerRef.current;
    if (!container || container.offsetParent === null || container.clientWidth === 0) return;
    const activeEl = container.querySelector('.chip-active') as HTMLElement | null;
    if (activeEl) {
      const elLeft = activeEl.offsetLeft;
      const elWidth = activeEl.offsetWidth;
      const contScrollLeft = container.scrollLeft;
      const contWidth = container.clientWidth;

      // Only scroll horizontally if the active chip is outside the visible viewport
      if (elLeft < contScrollLeft + 20 || elLeft + elWidth > contScrollLeft + contWidth - 20) {
        container.scrollTo({
          left: Math.max(0, elLeft - contWidth / 2 + elWidth / 2),
          behavior: scrollSpyActive.current ? 'smooth' : 'auto',
        });
      }
    }
  }, [activeCategory]);

  // ── Floating Back to Top Button ──
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    let ticking = false;
    let prev = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const next = window.scrollY > 400;
          if (next !== prev) {
            prev = next;
            setShowBackToTop(next);
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (scrollSpyTimerRef.current) {
        clearTimeout(scrollSpyTimerRef.current);
      }
    };
  }, []);

  const pauseScrollSpyUntilSettled = useCallback(() => {
    scrollSpyActive.current = false;
    if (scrollSpyTimerRef.current) {
      clearTimeout(scrollSpyTimerRef.current);
    }
    const resume = () => {
      scrollSpyActive.current = true;
      if (scrollSpyTimerRef.current) {
        clearTimeout(scrollSpyTimerRef.current);
        scrollSpyTimerRef.current = null;
      }
      window.removeEventListener('scrollend', resume);
    };
    window.addEventListener('scrollend', resume, { once: true });
    // Short settle timer for instant scroll jumps (avoids 1.5s lock)
    scrollSpyTimerRef.current = setTimeout(resume, 180);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Instant category jump — avoids sluggish smooth scroll repaint across 130+ blurred cards
  const handleCategoryChange = useCallback((cat: string) => {
    pauseScrollSpyUntilSettled();
    setActiveCategory(cat);

    const el = document.getElementById(catSlug(cat));
    if (el) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, [pauseScrollSpyUntilSettled]);

  const handleSelectFavorites = useCallback(() => {
    pauseScrollSpyUntilSettled();
    const el = document.getElementById('cat-favorites');
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  }, [pauseScrollSpyUntilSettled]);

  // Memoize rightSlot for the first CategorySection so CategorySection React.memo stays effective
  const firstCategoryRightSlot = useMemo(
    () => (
      <DirectorySearchInput
        search={search}
        onSearchChange={setSearch}
        resultCount={filteredSites.length}
        showCountAndShortcut
      />
    ),
    [search, filteredSites.length],
  );

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip max-w-full">
      <div className="noise-overlay" />
      <LiveNavbar
        search={search}
        onSearchChange={setSearch}
        donationPageEnabled={donationPageEnabled}
      />

      <Hero
        totalSites={liveSites.length}
        totalCategories={categories.length}
        totalUsers={totalUsers}
        socialLinks={liveSocialLinks}
        homepageConfig={hp}
      />

      {siteSettings?.maintenanceMode && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 w-full my-6">
          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 backdrop-blur-xl px-6 py-5 text-center">
            <div className="text-sm font-bold text-amber-300 mb-1">Scheduled Maintenance</div>
            <p className="text-xs sm:text-sm text-amber-100/80 max-w-xl mx-auto">
              {siteSettings.maintenanceMessage || 'AllSiteHub is currently undergoing brief maintenance. Please check back shortly.'}
            </p>
          </div>
        </div>
      )}

      {hp?.promoBannerEnabled && hp.promoBannerText && (
        <div className="max-w-[1740px] mx-auto px-3 sm:px-6 w-full mb-6">
          <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-r from-violet-950/50 via-indigo-950/40 to-cyan-950/40 backdrop-blur-xl px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-sm font-semibold text-white text-center sm:text-left">{hp.promoBannerText}</span>
            {hp.promoBannerUrl && (
              <a
                href={hp.promoBannerUrl}
                target={hp.promoBannerUrl.startsWith('http') ? '_blank' : undefined}
                rel={hp.promoBannerUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="shrink-0 px-4 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors"
              >
                {hp.promoBannerCta || 'Explore'} →
              </a>
            )}
          </div>
        </div>
      )}

      {showAds && (
        <div className="max-w-[1740px] mx-auto px-3 sm:px-6 w-full">
          <ManagedAdSlot position="homepage_banner" />
        </div>
      )}

      {/* Optional Admin-Controlled Homepage Strips */}
      {!search.trim() && publicDirectoryEnabled && sectionOrder.filter(s => s !== 'directory').map(secId => {
        if (secId === 'featured' && hp?.showFeaturedStrip) {
          const items = liveSites.filter(s => s.isFeatured && !s.isHidden).slice(0, 6);
          if (!items.length) return null;
          return (
            <section key="hp-featured" className="max-w-[1740px] mx-auto px-3 sm:px-6 w-full mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-headline text-base sm:text-lg font-bold text-white">★ Featured Websites</h2>
                <span className="text-[11px] text-white/50">{items.length} highlighted</span>
              </div>
              <div className="sites-grid">
                {items.map(s => (
                  <SiteCard key={`hp-f-${s.id}`} site={s} isBookmarked={favoritesEnabled && bookmarks.has(s.id)} onToggleBookmark={favoritesEnabled ? toggleBookmark : undefined} />
                ))}
              </div>
            </section>
          );
        }
        if (secId === 'trending' && hp?.showTrendingStrip) {
          const items = liveSites.filter(s => (s.isTrusted || s.isFeatured) && !s.isHidden).slice(0, 6);
          if (!items.length) return null;
          return (
            <section key="hp-trending" className="max-w-[1740px] mx-auto px-3 sm:px-6 w-full mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-headline text-base sm:text-lg font-bold text-white">Trending Picks</h2>
                <span className="text-[11px] text-white/50">Top curated</span>
              </div>
              <div className="sites-grid">
                {items.map(s => (
                  <SiteCard key={`hp-t-${s.id}`} site={s} isBookmarked={favoritesEnabled && bookmarks.has(s.id)} onToggleBookmark={favoritesEnabled ? toggleBookmark : undefined} />
                ))}
              </div>
            </section>
          );
        }
        if (secId === 'popular_categories' && hp?.showPopularCategories) {
          return (
            <section key="hp-pop-cats" className="max-w-[1740px] mx-auto px-3 sm:px-6 w-full mb-8">
              <h2 className="font-headline text-base sm:text-lg font-bold text-white mb-3">Popular Categories</h2>
              <div className="flex flex-wrap gap-2.5">
                {categories.map(c => (
                  <Link key={`hp-c-${c.name}`} href={`/category/${slugify(c.name)}`} prefetch={true} className="chip glass-lux hover:border-violet-400/40 text-xs flex items-center gap-2">
                    <span>{c.icon}</span>
                    <span>{c.name}</span>
                    <span className="opacity-60 font-mono">({categoryCounts[c.name] ?? 0})</span>
                  </Link>
                ))}
              </div>
            </section>
          );
        }
        if (secId === 'latest' && hp?.showLatestStrip) {
          const items = [...liveSites].filter(s => !s.isHidden && s.addedAt).sort((a, b) => b.addedAt - a.addedAt).slice(0, 6);
          if (!items.length) return null;
          return (
            <section key="hp-latest" className="max-w-[1740px] mx-auto px-3 sm:px-6 w-full mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-headline text-base sm:text-lg font-bold text-white">Latest Additions</h2>
                <Link href="/recent" prefetch={false} className="text-xs font-semibold text-blue-400 hover:text-blue-300">View all →</Link>
              </div>
              <div className="sites-grid">
                {items.map(s => (
                  <SiteCard key={`hp-l-${s.id}`} site={s} isBookmarked={favoritesEnabled && bookmarks.has(s.id)} onToggleBookmark={favoritesEnabled ? toggleBookmark : undefined} />
                ))}
              </div>
            </section>
          );
        }
        return null;
      })}

      {/* Directory Content Section */}

      {publicDirectoryEnabled && (
      <section
        id="directory"
        className="max-w-[1740px] mx-auto px-3 sm:px-5 md:px-6 lg:px-5 xl:px-6 w-full grid grid-cols-1 lg:grid-cols-[225px_1fr] xl:grid-cols-[245px_1fr] gap-5 lg:gap-6 xl:gap-7 mb-12 sm:mb-16 scroll-mt-20"
      >
        {/* Sticky Desktop Left Category Sidebar */}
        <aside
          className="hidden lg:block w-full self-start sticky top-[84px] z-30"
          style={{ position: 'sticky', top: '84px', alignSelf: 'flex-start' }}
        >
          <div className="max-h-[calc(100vh-100px)] overflow-y-auto no-scrollbar pr-1">
            <Sidebar
              categories={categories}
              activeCategory={activeCategory}
              onCategoryChange={handleCategoryChange}
              categoryCounts={categoryCounts}
              favoritesCount={favoritesEnabled ? favoriteSites.length : 0}
              socialLinks={liveSocialLinks}
              onSelectFavorites={handleSelectFavorites}
            />
            {showAds && <ManagedAdSlot position="sidebar" className="mt-4" />}
          </div>
        </aside>

        <div className="min-w-0 w-full">
          {/* Mobile only (< lg): sticky horizontal category scroll */}
          <div
            ref={mobileCatContainerRef}
            className="directory-chips flex lg:hidden sticky z-30 bg-[#07080c]/75 backdrop-blur-md py-2 sm:py-2.5 -mx-3 sm:-mx-5 px-3 sm:px-5 no-scrollbar gap-1.5 sm:gap-2 overflow-x-auto mb-5 sm:mb-7 overscroll-x-contain touch-auto transition-all duration-200"
            style={{
              WebkitOverflowScrolling: 'touch',
              position: 'sticky',
              top: 0,
              paddingTop: 'max(0.5rem, env(safe-area-inset-top, 0.5rem))',
            }}
          >
            {favoriteSites.length > 0 && (
              <button
                key="favorites-chip"
                onClick={handleSelectFavorites}
                className="chip shrink-0 select-none touch-manipulation transition-all duration-200 active:scale-95 bg-amber-500/15 border-amber-500/35 text-amber-300 hover:bg-amber-500/25"
              >
                <span className="text-amber-400 text-sm leading-none">★</span>
                <span className="font-semibold text-xs sm:text-[13px]">Favorites</span>
                <span className="text-[10px] opacity-85 ml-0.5 font-mono">({favoriteSites.length})</span>
              </button>
            )}

            {categories.map(c => (
              <button
                key={c.name}
                onClick={() => handleCategoryChange(c.name)}
                className={`chip shrink-0 select-none touch-manipulation transition-all duration-200 active:scale-95 ${
                  activeCategory === c.name ? 'chip-active' : ''
                }`}
              >
                <span className="text-sm leading-none">{c.icon}</span>
                <span className="font-semibold text-xs sm:text-[13px]">{c.name}</span>
                {categoryCounts[c.name] !== undefined && (
                  <span className="text-[10px] opacity-75 ml-0.5 font-mono">({categoryCounts[c.name]})</span>
                )}
              </button>
            ))}
          </div>

          {visibleCategories.length === 0 ? (
            <div>
              <div className="flex justify-end mb-4">
                <DirectorySearchInput search={search} onSearchChange={setSearch} />
              </div>
              <div className="flex flex-col items-center justify-center py-20 px-5 text-center">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xl mb-4">
                  <span className="material-symbols-outlined text-[26px] text-blue-400">search_off</span>
                </div>
                <p className="font-headline text-base font-bold text-[var(--text-primary)] mb-1">No sites found for &ldquo;{search}&rdquo;</p>
                <p className="text-[var(--text-muted)] text-xs mb-5">Try checking your spelling or search a different keyword</p>
                <button
                  onClick={() => setSearch('')}
                  className="btn-brand rounded-full px-5 py-2 text-xs"
                >
                  Clear search
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* ── Personal Favorites Section (Directly Above Movies & Shows) ── */}
              {favoritesEnabled && favoriteSites.length > 0 && (
                <section
                  id="cat-favorites"
                  className="mb-8 sm:mb-12 relative p-3.5 sm:p-5 rounded-2xl border border-amber-500/20 bg-gradient-to-b from-amber-500/[0.04] via-[#12131e]/30 to-[#0e0f17]/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.35),0_0_25px_rgba(245,158,11,0.04)] transform-gpu transition-all duration-300 category-section-anchor"
                >
                  {/* Subtle ambient gold aura */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -left-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl opacity-60"
                  />

                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3.5 sm:mb-4 gap-2.5 sm:gap-4 relative z-10">
                    <div className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
                      <div
                        className="w-[3px] h-5 sm:h-6 rounded-full shrink-0"
                        style={{
                          background: 'linear-gradient(180deg, #f59e0b, #d97706)',
                          boxShadow: '0 0 10px rgba(245, 158, 11, 0.5)',
                        }}
                      />
                      <div className="min-w-0 flex items-center gap-2 sm:gap-2.5">
                        <div className="w-6 h-6 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)]">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                        </div>
                        <h2 className="font-headline text-[1.05rem] sm:text-[1.2rem] font-bold tracking-tight text-[var(--text-primary)]">
                          Favorites
                        </h2>
                        <span className="text-[9.5px] sm:text-[10.5px] font-bold rounded-full px-2 py-0.5 tabular-nums text-amber-400 bg-amber-500/15 border border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.15)]">
                          {favoriteSites.length} {favoriteSites.length === 1 ? 'Site' : 'Sites'}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={clearAllBookmarks}
                        className="text-[11px] sm:text-xs text-[var(--text-muted)] hover:text-red-400 transition-colors flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-red-500/10 border border-white/5 hover:border-red-500/25 cursor-pointer"
                        title="Clear all saved favorites"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                        <span>Clear All</span>
                      </button>
                    </div>
                  </div>

                  {/* Adaptive Sites Grid */}
                  <div className="sites-grid relative z-10">
                    {favoriteSites.map((site, siteIdx) => (
                      <SiteCard
                        key={`fav-${site.id}`}
                        site={site}
                        isBookmarked={true}
                        onToggleBookmark={toggleBookmark}
                        priority={siteIdx < 6}
                      />
                    ))}
                  </div>
                </section>
              )}

              {visibleCategories.map((cat, idx) => (
              <div key={cat.name}>
                <CategorySection
                  category={cat}
                  index={idx}
                  sites={getSitesForCategory(cat.name)}
                  bookmarks={bookmarks}
                  onToggleBookmark={toggleBookmark}
                  rightSlot={idx === 0 ? firstCategoryRightSlot : undefined}
                />
                {idx === 0 && (
                  <>
                    <div
                      suppressHydrationWarning
                      className="w-full flex flex-col items-center justify-center overflow-hidden [&:has(.ads-core-ads:not(:empty))]:my-6 [&:has(.clever-core-ads:not(:empty))]:my-6"
                    >
                      <div suppressHydrationWarning className="ads-core-ads clever-core-ads" />
                    </div>
                    {showAds && <ManagedAdSlot position="in_content" />}
                  </>
                )}
                {idx === 1 && showAds && <ManagedAdSlot position="sponsored_listing" />}
              </div>
            ))}
          </>
        )}

        </div>
      </section>
      )}

      {showAds && (
        <div className="max-w-[1740px] mx-auto px-3 sm:px-6 w-full">
          <ManagedAdSlot position="footer_banner" />
        </div>
      )}

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="fixed bottom-6 right-4 sm:right-6 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full glass-lux border border-white/20 text-white shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 hover:border-[var(--primary)] hover:shadow-[0_0_20px_var(--glow)] touch-manipulation animate-fade-in cursor-pointer"
          style={{
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <span className="material-symbols-outlined text-[19px] sm:text-[21px]">arrow_upward</span>
        </button>
      )}

      {/* ── Compact 2-3 line footer with separator line ── */}
      <footer className="w-full mt-14 sm:mt-20 border-t border-white/[0.08] pt-8 pb-12">
        <div className="max-w-[1740px] mx-auto px-4 sm:px-6 flex flex-col items-center text-center gap-3">
          {/* Line 1: Quick Links */}
          <nav aria-label="Quick links" className="flex items-center justify-center flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-[#9ca3af]">
            <Link href="/about" prefetch={false} className="hover:text-white transition-colors">About</Link>
            <span className="text-[#3f3f46]">·</span>
            <Link href="/request" prefetch={false} className="hover:text-white transition-colors">Request</Link>
            <span className="text-[#3f3f46]">·</span>
            <Link href="/dmca" prefetch={false} className="hover:text-white transition-colors">DMCA</Link>
            <span className="text-[#3f3f46]">·</span>
            <Link href="/privacy" prefetch={false} className="hover:text-white transition-colors">Privacy</Link>
            <span className="text-[#3f3f46]">·</span>
            <Link href="/terms" prefetch={false} className="hover:text-white transition-colors">Terms</Link>
            <span className="text-[#3f3f46]">·</span>
            <Link href="/recent" prefetch={false} className="hover:text-white transition-colors">Recent</Link>
            <span className="text-[#3f3f46]">·</span>
            <Link href="/benefits" prefetch={false} className="hover:text-white transition-colors">Benefits</Link>
          </nav>

          {/* Line 2: Disclaimer & Copyright */}
          <p className="text-[12px] text-[#71717a] max-w-xl leading-relaxed">
            © {new Date().getFullYear()} <span className="text-blue-400 font-semibold">{siteSettings?.siteName || 'AllSiteHub'}</span> · {siteSettings?.footerText || 'Curated streaming & web directory. We do not host any media files.'}
          </p>

          {/* Line 3: System Operational status */}
          <div className="flex items-center justify-center gap-2 text-[11.5px] text-[#52525b]">
            <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
            <span>Systems Operational</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
