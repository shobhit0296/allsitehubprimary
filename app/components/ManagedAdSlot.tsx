'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { isAdminRoute } from '@/lib/is-admin-route';
import type { AdPosition, AdRotationMode, AdDeviceTarget, AdType } from '@/lib/ads';

export interface PublicAdItem {
  id: string;
  campaignId?: string;
  name: string;
  advertiser?: string;
  type: AdType;
  position: AdPosition;
  imageUrl?: string;
  destinationUrl: string;
  title: string;
  description?: string;
  ctaText?: string;
  customHtml?: string;
  priority: number;
  targetPages: string[];
  targetCategories: string[];
  deviceTarget: AdDeviceTarget;
}

export interface PublicAdsPayload {
  globalEnabled: boolean;
  globalPaused: boolean;
  desktopEnabled: boolean;
  mobileEnabled: boolean;
  maxAdsPerPage: number;
  rotationMode: AdRotationMode;
  disabledPositions: AdPosition[];
  excludedPages: string[];
  excludedCategories: string[];
  consentRequired: boolean;
  networks?: {
    monetag?: { enabled: boolean; zoneId: string; scriptUrl: string; excludePaths: string[] };
    adsterraPopunder?: { enabled: boolean; scriptUrl: string; excludePaths: string[] };
    adsCoreTopScroll?: { enabled: boolean; loaderId: string; scriptUrl: string; excludePaths: string[] };
    cleverCoreTopScroll?: { enabled: boolean; loaderId: string; scriptUrl: string; excludePaths: string[] };
    vpnAffiliate?: { enabled: boolean; label: string; affiliateUrl: string; badge: string; headline: string; subtext: string };
    adsense?: { enabled: boolean; publisherId: string; autoAds: boolean };
    customTag?: {
      enabled: boolean;
      label: string;
      scriptUrl: string;
      excludePaths: string[];
      delayMs?: number;
      cooldownMinutes?: number;
      maxLoadsPerSession?: number;
      requireInteraction?: boolean;
    };
  };
  ads: PublicAdItem[];
}

let cachedPayload: { data: PublicAdsPayload; ts: number } | null = null;
let inflight: Promise<PublicAdsPayload | null> | null = null;

export function clearPublicAdsCache() {
  cachedPayload = null;
}

export function fetchPublicAds(force = false): Promise<PublicAdsPayload | null> {
  if (!force && cachedPayload && Date.now() - cachedPayload.ts < 30_000) {
    return Promise.resolve(cachedPayload.data);
  }
  if (!force && inflight) return inflight;
  inflight = fetch(force ? `/api/ads?_t=${Date.now()}` : '/api/ads', { cache: force ? 'no-store' : 'default' })
    .then(r => (r.ok ? (r.json() as Promise<PublicAdsPayload>) : null))
    .then(data => {
      if (data) cachedPayload = { data, ts: Date.now() };
      return data;
    })
    .catch(() => cachedPayload?.data ?? null)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

const pageRenderRegistry = new Map<string, Set<string>>();
let rrCounter = 0;

function subscribeDevice(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(max-width: 767px)');
  mq.addEventListener?.('change', cb);
  return () => mq.removeEventListener?.('change', cb);
}

function getDeviceSnapshot(): 'desktop' | 'mobile' {
  if (typeof window === 'undefined') return 'desktop';
  return window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop';
}

function getDeviceServerSnapshot(): 'desktop' | 'mobile' | null {
  return null;
}

function matchesPage(targetPages: string[], pathname: string): boolean {
  if (!targetPages || targetPages.length === 0 || targetPages.includes('all')) return true;
  return targetPages.some(tp => {
    if (tp === '/') return pathname === '/';
    return pathname === tp || pathname.startsWith(tp + '/') || pathname.startsWith(tp);
  });
}

function sendTrackEvent(adId: string, event: 'impression' | 'click', device: 'desktop' | 'mobile', pageGroup: string) {
  try {
    const body = JSON.stringify({ adId, event, device, pageGroup });
    if (event === 'click' && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/ads/track', blob);
      return;
    }
    fetch('/api/ads/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

export function ManagedAdSlot({
  position,
  category,
  className = '',
  previewAd,
}: {
  position: AdPosition;
  category?: string;
  className?: string;
  previewAd?: PublicAdItem;
}) {
  const pathname = usePathname() || '/';
  const device = useSyncExternalStore(subscribeDevice, getDeviceSnapshot, getDeviceServerSnapshot);
  const [resolvedAd, setResolvedAd] = useState<PublicAdItem | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const trackedImpRef = useRef<string | null>(null);

  useEffect(() => {
    if (previewAd || !device) return;
    if (isAdminRoute(pathname) || pathname.startsWith('/donate') || pathname.startsWith('/support')) {
      return;
    }

    let cancelled = false;
    fetchPublicAds().then(payload => {
      if (cancelled || !payload) return;
      if (!payload.globalEnabled || payload.globalPaused) {
        setResolvedAd(null);
        return;
      }
      if (device === 'desktop' && !payload.desktopEnabled) {
        setResolvedAd(null);
        return;
      }
      if (device === 'mobile' && !payload.mobileEnabled) {
        setResolvedAd(null);
        return;
      }
      if (payload.maxAdsPerPage <= 0 || payload.disabledPositions?.includes(position)) {
        setResolvedAd(null);
        return;
      }
      if (payload.excludedPages?.some(p => pathname === p || pathname.startsWith(p))) {
        setResolvedAd(null);
        return;
      }
      if (category && payload.excludedCategories?.some(c => c.toLowerCase() === category.toLowerCase())) {
        setResolvedAd(null);
        return;
      }

      const eligible = (payload.ads || []).filter(ad => {
        if (ad.position !== position) return false;
        if (ad.deviceTarget !== 'all' && ad.deviceTarget !== device) return false;
        if (!matchesPage(ad.targetPages, pathname)) return false;
        if (
          ad.targetCategories &&
          ad.targetCategories.length > 0 &&
          (!category || !ad.targetCategories.some(c => c.toLowerCase() === category.toLowerCase()))
        ) {
          return false;
        }
        return true;
      });

      if (eligible.length === 0) {
        setResolvedAd(null);
        return;
      }

      let reg = pageRenderRegistry.get(pathname);
      if (!reg) {
        reg = new Set();
        pageRenderRegistry.set(pathname, reg);
      }
      if (!reg.has(position) && reg.size >= payload.maxAdsPerPage) {
        setResolvedAd(null);
        return;
      }
      reg.add(position);

      const sorted = [...eligible].sort((a, b) => (b.priority ?? 50) - (a.priority ?? 50));
      let chosen = sorted[0];
      if (payload.rotationMode === 'round_robin') {
        chosen = sorted[rrCounter % sorted.length];
        rrCounter = (rrCounter + 1) % 10_000;
      } else if (payload.rotationMode === 'random') {
        chosen = sorted[Math.floor(Math.random() * sorted.length)];
      }
      setResolvedAd(chosen);
    });

    return () => {
      cancelled = true;
      pageRenderRegistry.get(pathname)?.delete(position);
    };
  }, [previewAd, device, pathname, position, category]);

  const selectedAd = previewAd ?? resolvedAd;

  useEffect(() => {
    if (previewAd || !selectedAd || !device) return;
    const el = slotRef.current;
    if (!el || trackedImpRef.current === selectedAd.id) return;

    const obs = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          trackedImpRef.current = selectedAd.id;
          sendTrackEvent(selectedAd.id, 'impression', device, pathname);
          obs.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [previewAd, selectedAd, device, pathname]);

  if (!selectedAd) return null;

  const handleClick = () => {
    if (!previewAd && device) {
      sendTrackEvent(selectedAd.id, 'click', device, pathname);
    }
  };

  if (selectedAd.type === 'html' && selectedAd.customHtml) {
    const safeDoc = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;font-family:system-ui,sans-serif;color:#f1f5f9;display:flex;align-items:center;justify-content:center;}</style></head><body>${selectedAd.customHtml}</body></html>`;
    return (
      <div
        ref={slotRef}
        data-managed-ad={position}
        className={`w-full flex flex-col items-center my-4 ${className}`}
      >
        <span className="text-[9px] uppercase tracking-[0.14em] text-white/35 mb-1 self-end">
          Sponsored
        </span>
        <iframe
          title={selectedAd.title || selectedAd.name}
          srcDoc={safeDoc}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
          style={{ width: '100%', minHeight: 90, border: 'none', borderRadius: 12, overflow: 'hidden' }}
        />
      </div>
    );
  }

  if (selectedAd.type === 'image' && selectedAd.imageUrl) {
    return (
      <div ref={slotRef} data-managed-ad={position} className={`w-full my-4 ${className}`}>
        <a
          href={selectedAd.destinationUrl}
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          onClick={handleClick}
          className="group block relative rounded-2xl overflow-hidden border border-white/10 bg-[#0e1018]/80 hover:border-violet-400/40 transition-all shadow-lg"
        >
          <span className="absolute top-2 right-2 z-10 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/60 backdrop-blur text-white/75 border border-white/15">
            Ad
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={selectedAd.imageUrl}
            alt={selectedAd.title || selectedAd.name}
            loading="lazy"
            className="w-full h-auto max-h-[220px] object-cover transition-transform duration-300 group-hover:scale-[1.01]"
          />
          {(selectedAd.title || selectedAd.ctaText) && position !== 'header_banner' && (
            <div className="px-4 py-2.5 flex items-center justify-between gap-3 border-t border-white/[0.06] bg-black/35">
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{selectedAd.title}</div>
                {selectedAd.description && (
                  <div className="text-xs text-white/60 truncate">{selectedAd.description}</div>
                )}
              </div>
              {selectedAd.ctaText && (
                <span className="shrink-0 text-xs font-bold px-3 py-1.5 rounded-lg bg-violet-600/90 text-white group-hover:bg-violet-500 transition-colors">
                  {selectedAd.ctaText} →
                </span>
              )}
            </div>
          )}
        </a>
      </div>
    );
  }

  return (
    <div ref={slotRef} data-managed-ad={position} className={`w-full my-3 ${className}`}>
      <a
        href={selectedAd.destinationUrl}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        onClick={handleClick}
        className={`flex ${position === 'sidebar' ? 'flex-col items-start gap-2.5' : 'flex-col sm:flex-row sm:items-center justify-between gap-3'} p-3.5 sm:px-5 sm:py-3.5 rounded-2xl border border-violet-500/25 bg-gradient-to-r from-violet-950/35 via-[#101320]/85 to-cyan-950/25 hover:border-violet-400/50 transition-all backdrop-blur-md`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {selectedAd.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={selectedAd.imageUrl}
              alt={selectedAd.title}
              className="w-10 h-10 rounded-xl object-cover border border-white/10 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-300 text-xs font-extrabold shrink-0">
              AD
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-400/25">
                {selectedAd.type === 'sponsored' ? 'Sponsored' : 'Ad'}
              </span>
              <span className="text-sm font-bold text-white truncate">{selectedAd.title}</span>
            </div>
            {selectedAd.description && (
              <p className="text-xs text-white/65 mt-0.5 line-clamp-2">{selectedAd.description}</p>
            )}
          </div>
        </div>
        <span className="shrink-0 text-xs font-bold px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md whitespace-nowrap">
          {selectedAd.ctaText || 'Visit'} →
        </span>
      </a>
    </div>
  );
}

export default ManagedAdSlot;
