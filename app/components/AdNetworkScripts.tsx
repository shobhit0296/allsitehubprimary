'use client';

import { useEffect, useRef, useState } from 'react';
import { trackPageIntent } from '@/lib/second-page';
import { usePathname } from 'next/navigation';
import { isAdminRoute } from '@/lib/is-admin-route';
import type { AdNetworkIntegrations } from '@/lib/ads';
import { classifyPageType, type AllocationNetworkId } from '@/lib/traffic-allocator';

interface Props {
  revoPublicHost: boolean;
  globalEnabled: boolean;
  globalPaused: boolean;
  desktopEnabled: boolean;
  mobileEnabled: boolean;
  excludedPages: string[];
  consentRequired: boolean;
  networks: AdNetworkIntegrations;
  distributionMode: 'simultaneous' | 'weighted_split';
  stickySessionMinutes: number;
}

const CONSENT_KEY = 'ash_ad_consent_v1';
const SID_KEY = 'ash_ad_sid_v1';
// Temporary switch. Set to false to restore the configured Adsterra loader.
const PAUSE_ADSTERRA = true;

function isExcludedPath(pathname: string, extraPaths: string[] = []): boolean {
  if (
    isAdminRoute(pathname) ||
    pathname.startsWith('/support') ||
    pathname.startsWith('/donate') ||
    pathname.startsWith('/ash-admin-portal') ||
    pathname.startsWith('/portal') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/ash-ctrl-')
  ) {
    return true;
  }
  return extraPaths.some(p => p && (pathname === p || pathname.startsWith(p)));
}

function getOrCreateSessionId(): string {
  try {
    let sid = sessionStorage.getItem(SID_KEY);
    if (!sid) {
      sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem(SID_KEY, sid);
    }
    return sid;
  } catch {
    return 'ephemeral';
  }
}

function beaconNetworkEvent(
  event: 'network_impression' | 'network_error' | 'network_fallback',
  networkId: AllocationNetworkId,
  pageGroup: string,
  device: 'desktop' | 'mobile',
  latencyMs?: number
) {
  try {
    const body = JSON.stringify({ event, networkId, pageGroup, device, latencyMs });
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon('/api/ads/track', new Blob([body], { type: 'application/json' }));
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

function injectScriptOnce(
  id: string,
  src: string,
  attrs: Record<string, string> = {},
  target: 'head' | 'body' = 'head',
  callbacks?: { onLoad?: (latencyMs: number) => void; onError?: () => void; timeoutMs?: number }
): boolean {
  if (typeof document === 'undefined' || !src) return false;
  if (document.getElementById(id)) return false;
  const s = document.createElement('script');
  s.id = id;
  s.src = src;
  s.async = true;
  s.setAttribute('data-cfasync', 'false');
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);

  let settled = false;
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const timeoutMs = callbacks?.timeoutMs ?? 4500;
  const timer =
    callbacks?.onError && timeoutMs > 0
      ? setTimeout(() => {
          if (settled) return;
          settled = true;
          callbacks.onError?.();
        }, timeoutMs)
      : undefined;

  s.onload = () => {
    if (settled) return;
    settled = true;
    if (timer) clearTimeout(timer);
    const elapsed = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt);
    callbacks?.onLoad?.(Math.max(0, elapsed));
  };
  s.onerror = () => {
    if (settled) return;
    settled = true;
    if (timer) clearTimeout(timer);
    callbacks?.onError?.();
  };

  const parent = target === 'body' ? (document.body || document.documentElement) : (document.head || document.documentElement);
  parent?.appendChild(s);
  return true;
}

function RevoSurgePlacement({ initialTag }: { initialTag: boolean }) {
  useEffect(() => {
    injectScriptOnce(
      'revosurge-adflow',
      'https://assets.revosurge.com/js/adflow.min.js',
      { 'data-account-id': 'AC_7W4VQHN' },
      'head'
    );
  }, []);

  return (
    <>
      {initialTag && (
        <script
          id="revosurge-adflow"
          async
          src="https://assets.revosurge.com/js/adflow.min.js"
          data-account-id="AC_7W4VQHN"
        />
      )}
      <iframe
        title="RevoSurge pop placement"
        data-adflow-ad=""
        data-placement-id="PL_AZPWWF"
        data-ad-type="pop"
      />
    </>
  );
}

function loadNetworkById(
  networkId: AllocationNetworkId,
  networks: AdNetworkIntegrations,
  pathname: string,
  callbacks?: { onLoad?: (latencyMs: number) => void; onError?: () => void; timeoutMs?: number }
): boolean {
  if (networkId === 'direct') {
    callbacks?.onLoad?.(0);
    return true;
  }
  if (networkId === 'monetag') {
    if (!networks.monetag.enabled || isExcludedPath(pathname, networks.monetag.excludePaths)) return false;
    return injectScriptOnce(
      'monetag-tag',
      networks.monetag.scriptUrl,
      { 'data-zone': networks.monetag.zoneId || '282088' },
      'head',
      callbacks
    );
  }
  if (networkId === 'adsCoreTopScroll') {
    if (!networks.adsCoreTopScroll.enabled || isExcludedPath(pathname, networks.adsCoreTopScroll.excludePaths)) return false;
    return injectScriptOnce(
      networks.adsCoreTopScroll.loaderId || 'AdsCoreLoader106969',
      networks.adsCoreTopScroll.scriptUrl,
      {},
      'body',
      callbacks
    );
  }
  if (networkId === 'cleverCoreTopScroll') {
    if (!networks.cleverCoreTopScroll.enabled || isExcludedPath(pathname, networks.cleverCoreTopScroll.excludePaths)) return false;
    return injectScriptOnce(
      networks.cleverCoreTopScroll.loaderId || 'CleverCoreLoader106970',
      networks.cleverCoreTopScroll.scriptUrl,
      {
        'data-callback': 'put-your-callback-function-here',
        'data-callback-url-click': 'put-your-click-macro-here',
        'data-callback-url-view': 'put-your-view-macro-here',
      },
      'body',
      callbacks
    );
  }
  if (networkId === 'adsterraPopunder') {
    if (PAUSE_ADSTERRA) return false;
    if (!networks.adsterraPopunder.enabled || isExcludedPath(pathname, networks.adsterraPopunder.excludePaths)) return false;
    return injectScriptOnce('adsterra-popunder', networks.adsterraPopunder.scriptUrl, {}, 'head', callbacks);
  }
  if (networkId === 'adsense') {
    if (!networks.adsense.enabled || !networks.adsense.publisherId) return false;
    const pub = networks.adsense.publisherId.startsWith('ca-')
      ? networks.adsense.publisherId
      : `ca-${networks.adsense.publisherId}`;
    return injectScriptOnce(
      'google-adsense-loader',
      `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pub)}`,
      { crossorigin: 'anonymous' },
      'head',
      callbacks
    );
  }
  return false;
}

/**
 * AdNetworkScripts — Supports both:
 * 1. 'simultaneous' (default): preserves existing multi-network setup 100% identically.
 * 2. 'weighted_split': asks the backend allocator (/api/ads/allocate) to route each
 *    eligible session/page-request according to admin-configured percentages,
 *    with sticky session assignment, real load/error beacons, and ordered fallback.
 */
export default function AdNetworkScripts({
  revoPublicHost,
  globalEnabled,
  globalPaused,
  desktopEnabled,
  mobileEnabled,
  excludedPages,
  consentRequired,
  networks,
  distributionMode,
  stickySessionMinutes,
}: Props) {
  const pathname = usePathname() || '/';
  const navigation = useRef<ReturnType<typeof trackPageIntent> | null>(null);
  useEffect(() => {
    const tracker = trackPageIntent();
    navigation.current = tracker;
    return () => tracker.dispose();
  }, []);
  const [storedConsent, setStoredConsent] = useState<'granted' | 'denied' | 'pending' | null>(null);
  const [revoEligible, setRevoEligible] = useState(false);

  useEffect(() => {
    if (!consentRequired) return;
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(CONSENT_KEY);
        if (saved === 'granted' || saved === 'denied') setStoredConsent(saved);
        else setStoredConsent('pending');
      } catch {
        setStoredConsent('pending');
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [consentRequired]);

  const effectiveConsent = consentRequired ? (storedConsent ?? 'pending') : 'granted';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const host = window.location.hostname || '';
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('192.168.') ||
      host.startsWith('172.')
    ) {
      return;
    }
    if ((window as unknown as { __IS_ADMIN_PANEL?: boolean }).__IS_ADMIN_PANEL) return;
    if (document.documentElement.getAttribute('data-admin-panel') === 'true') return;
    if (!globalEnabled || globalPaused) return;
    if (consentRequired && effectiveConsent !== 'granted') return;
    if (isExcludedPath(pathname, excludedPages)) return;

    const isMobile = window.matchMedia?.('(max-width: 767px)').matches ?? false;
    const device: 'desktop' | 'mobile' = isMobile ? 'mobile' : 'desktop';
    if (isMobile && !mobileEnabled) return;
    if (!isMobile && !desktopEnabled) return;

    setRevoEligible(true);

    const pageType = classifyPageType(pathname);

    // ── Mode A: Simultaneous (zero uncached POST beacons to keep Vercel serverless load ~0) ──
    if (distributionMode !== 'weighted_split') {
      // Keep the original loaders intact. Never replay popunders or send
      // impression beacons here. The provider decides whether to serve an ad.
      if (navigation.current?.take(pathname)) {
        for (const key of ['adsCoreTopScroll', 'cleverCoreTopScroll'] as const) {
          const config = networks[key];
          if (!config.enabled || !config.loaderId || isExcludedPath(pathname, config.excludePaths)) continue;
          const original = document.getElementById(config.loaderId);
          if (!(original instanceof HTMLScriptElement) || original.src !== config.scriptUrl) continue;
          loadNetworkById(key, {
            ...networks,
            [key]: { ...config, loaderId: config.loaderId + '-second-page' },
          }, pathname);
        }
      }
      let monetagTimer: ReturnType<typeof setTimeout> | undefined;
      if (networks.monetag.enabled) {
        monetagTimer = setTimeout(() => {
          loadNetworkById('monetag', networks, pathname);
        }, 600);
      }
      if (networks.adsCoreTopScroll.enabled) {
        loadNetworkById('adsCoreTopScroll', networks, pathname);
      }
      if (networks.cleverCoreTopScroll.enabled) {
        loadNetworkById('cleverCoreTopScroll', networks, pathname);
      }
      let adsterraTimer: ReturnType<typeof setTimeout> | undefined;
      if (!PAUSE_ADSTERRA && networks.adsterraPopunder.enabled) {
        // Loaded as secondary after primary customTag (500ms) so primary gets first priority.
        adsterraTimer = setTimeout(() => {
          loadNetworkById('adsterraPopunder', networks, pathname);
        }, 3000);
      }
      if (networks.adsense.enabled && networks.adsense.autoAds && networks.adsense.publisherId) {
        loadNetworkById('adsense', networks, pathname);
      }
      let customTimer: ReturnType<typeof setTimeout> | undefined;
      let cleanupInteraction: (() => void) | undefined;
      if (networks.customTag?.enabled && !isExcludedPath(pathname, networks.customTag.excludePaths)) {
        const delayMs = Math.max(0, Math.min(15000, networks.customTag.delayMs ?? 1500));
        const cooldownMs = Math.max(0, Math.min(1440, networks.customTag.cooldownMinutes ?? 8)) * 60_000;
        const maxSession = Math.max(0, Math.min(50, networks.customTag.maxLoadsPerSession ?? 2));
        const requireInteraction = Boolean(networks.customTag.requireInteraction);

        let allowed = true;
        try {
          if (cooldownMs > 0) {
            const lastTs = Number(localStorage.getItem('ash_ct_last_ts') || 0);
            if (lastTs > 0 && Date.now() - lastTs < cooldownMs) allowed = false;
          }
          if (allowed && maxSession > 0) {
            const cnt = Number(sessionStorage.getItem('ash_ct_cnt') || 0);
            if (cnt >= maxSession) allowed = false;
          }
        } catch {}

        if (allowed) {
          const triggerLoad = () => {
            injectScriptOnce(
              'ash-custom-cloudfront-ad',
              networks.customTag.scriptUrl,
              {},
              'head',
              {
                onLoad: () => {
                  try {
                    localStorage.setItem('ash_ct_last_ts', String(Date.now()));
                    const cnt = Number(sessionStorage.getItem('ash_ct_cnt') || 0);
                    sessionStorage.setItem('ash_ct_cnt', String(cnt + 1));
                  } catch {}
                },
              }
            );
          };

          if (requireInteraction) {
            const onFirstGesture = () => {
              cleanupInteraction?.();
              customTimer = setTimeout(triggerLoad, delayMs);
            };
            const events: Array<keyof WindowEventMap> = ['scroll', 'pointerdown', 'keydown'];
            events.forEach(ev => window.addEventListener(ev, onFirstGesture, { once: true, passive: true }));
            cleanupInteraction = () => events.forEach(ev => window.removeEventListener(ev, onFirstGesture));
          } else {
            customTimer = setTimeout(triggerLoad, delayMs);
          }
        }
      }
      return () => {
        if (monetagTimer) clearTimeout(monetagTimer);
        if (adsterraTimer) clearTimeout(adsterraTimer);
        if (customTimer) clearTimeout(customTimer);
        cleanupInteraction?.();
      };
    }

    // ── Mode B: Weighted Traffic Split via Backend Allocator ──
    let cancelled = false;
    const sid = getOrCreateSessionId();
    const cacheKey = `ash_alloc_${pageType}_${device}`;
    const ttlMs = Math.max(0, stickySessionMinutes) * 60_000;

    const executeDecision = (
      selected: AllocationNetworkId | null,
      fallbackChain: AllocationNetworkId[],
      timeouts?: Partial<Record<AllocationNetworkId, number>>
    ) => {
      if (cancelled || !selected) return;
      const queue: AllocationNetworkId[] = [selected, ...fallbackChain.filter(id => id !== selected)];
      const attemptedIds = new Set<AllocationNetworkId>();

      const tryIndex = (idx: number, isFallback: boolean) => {
        if (cancelled || idx >= queue.length) return;
        const netId = queue[idx];
        if (attemptedIds.has(netId)) {
          tryIndex(idx + 1, true);
          return;
        }
        attemptedIds.add(netId);
        if (isFallback) beaconNetworkEvent('network_fallback', netId, pageType, device);
        const attempted = loadNetworkById(netId, networks, pathname, {
          timeoutMs: timeouts?.[netId] ?? 4500,
          onLoad: (latencyMs) => beaconNetworkEvent('network_impression', netId, pageType, device, latencyMs),
          onError: () => {
            beaconNetworkEvent('network_error', netId, pageType, device);
            tryIndex(idx + 1, true);
          },
        });
        if (!attempted && idx + 1 < queue.length) {
          tryIndex(idx + 1, true);
        }
      };

      tryIndex(0, false);
    };

    try {
      if (ttlMs > 0) {
        const raw = sessionStorage.getItem(cacheKey);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            ts: number;
            selected: AllocationNetworkId | null;
            fallbackChain: AllocationNetworkId[];
            timeouts?: Partial<Record<AllocationNetworkId, number>>;
          };
          if (parsed && Date.now() - parsed.ts < ttlMs) {
            executeDecision(parsed.selected, parsed.fallbackChain || [], parsed.timeouts);
            return () => { cancelled = true; };
          }
        }
      }
    } catch {}

    fetch(
      `/api/ads/allocate?path=${encodeURIComponent(pathname)}&device=${device}&sid=${encodeURIComponent(sid)}`,
      { cache: 'no-store' }
    )
      .then(r => (r.ok ? r.json() : null))
      .then((res: {
        active?: boolean;
        selected?: AllocationNetworkId | null;
        fallbackChain?: AllocationNetworkId[];
        timeouts?: Partial<Record<AllocationNetworkId, number>>;
      } | null) => {
        if (cancelled || !res?.active || !res.selected) return;
        try {
          if (ttlMs > 0) {
            sessionStorage.setItem(
              cacheKey,
              JSON.stringify({
                ts: Date.now(),
                selected: res.selected,
                fallbackChain: res.fallbackChain || [],
                timeouts: res.timeouts,
              })
            );
          }
        } catch {}
        executeDecision(res.selected, res.fallbackChain || [], res.timeouts);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [
    pathname,
    globalEnabled,
    globalPaused,
    desktopEnabled,
    mobileEnabled,
    excludedPages,
    consentRequired,
    effectiveConsent,
    networks,
    distributionMode,
    stickySessionMinutes,
  ]);

  const revoInitialTag = revoPublicHost && globalEnabled && !globalPaused &&
    desktopEnabled && mobileEnabled && !consentRequired &&
    !isExcludedPath(pathname, excludedPages);

  return (
    <>
    {(revoInitialTag || revoEligible) && globalEnabled && !globalPaused && effectiveConsent === 'granted' &&
      !isExcludedPath(pathname, excludedPages) && <RevoSurgePlacement initialTag={revoInitialTag} />}
    {consentRequired && storedConsent === 'pending' && !isExcludedPath(pathname, excludedPages) && (
    <div
      role="dialog"
      aria-label="Advertising consent preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:max-w-md z-[100] rounded-2xl border border-white/15 bg-[#0c0f18]/95 backdrop-blur-xl p-4 shadow-2xl"
    >
      <p className="text-xs text-white/80 leading-relaxed mb-3">
        AllSiteHub uses optional advertising partners to keep this directory free. Choose whether to allow third-party ad scripts.
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setStoredConsent('denied');
            try { localStorage.setItem(CONSENT_KEY, 'denied'); } catch {}
          }}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white/70 border border-white/15 hover:text-white cursor-pointer"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => {
            setStoredConsent('granted');
            try { localStorage.setItem(CONSENT_KEY, 'granted'); } catch {}
          }}
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer"
        >
          Accept Ads
        </button>
      </div>
    </div>
    )}
    </>
  );
}
