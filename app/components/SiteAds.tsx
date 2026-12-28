'use client';

import { usePathname } from 'next/navigation';
import { isAdminRoute } from '@/lib/is-admin-route';
import { useSyncExternalStore } from 'react';

/**
 * SiteAds — Master Controller for all network and display advertisements.
 * 
 * CRITICAL ARCHITECTURAL RULE:
 * NEVER use MutationObserver or el.remove() on nodes in the document tree.
 * React 19 / Next.js treats body and its fiber tree strictly; manually removing
 * nodes causes "Cannot read properties of null (reading 'removeChild')" crashes.
 * 
 * Intrusive overlays, social bars, and admin ads are suppressed purely via CSS.
 * 
 * PROTECTED ASSETS — NEVER CHANGE OR REMOVE UNDER ANY CIRCUMSTANCES:
 * 1. Monetag Tag & Monetization: #monetag-tag, zone 282088 (OnClick, Push, Vignette)
 * 2. Adsterra Native Cards & Popunder: NativeAdCard, #adsterra-popunder
 */
const subscribeHostname = () => () => {};
function localHostname() {
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h.startsWith('192.168.') || h.startsWith('172.');
}

export default function SiteAds() {
  const pathname = usePathname();
  const isAdmin = isAdminRoute(pathname);
  const isDonation =
    pathname === '/donate' ||
    pathname?.startsWith('/donate') ||
    pathname === '/support' ||
    pathname?.startsWith('/support');

  const isLocal = useSyncExternalStore(subscribeHostname, localHostname, () => false);

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          /* Permanent suppression of intrusive mid-screen popups, social bars & floating overlays */
          #adsterra-social-bar,
          [id*="adsterra-social-bar"],
          [class*="adsterra-social-bar"],
          [class*="social-bar"],
          [id*="social-bar"] {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
            height: 0 !important;
            width: 0 !important;
            overflow: hidden !important;
          }

          ${
            isLocal || isDonation
              ? `
            /* Strict Zero-Ad Shield on Localhost & Donation routes */
            div[id$="-top-scroll"],
            div[id$="-topscroll"],
            #clever-core,
            #AdsCoreLoader106969,
            #CleverCoreLoader106970,
            [id*="clever"],
            [class*="clever"],
            ins.adsbygoogle,
            iframe[id^="aswift_"],
            iframe[id^="google_ads_"],
            div[id^="google_ads_"],
            div[id*="container-"],
            #adsterra-social-bar,
            #adsterra-popunder,
            [id*="adsterra"],
            [class*="adsterra"],
            #monetag-tag,
            .monetag-modal,
            [class*="monetag"],
            [id*="monetag"],
            [id*="quge5"],
            .google-auto-placed,
            .adsbygoogle {
              display: none !important;
              visibility: hidden !important;
              pointer-events: none !important;
              height: 0 !important;
              width: 0 !important;
              opacity: 0 !important;
            }
          `
              : isAdmin
              ? `
            /* Admin Panel route ad suppression */
            ins.adsbygoogle,
            iframe[id^="aswift_"],
            iframe[id^="google_ads_"],
            div[id^="google_ads_"],
            div[id*="container-36a34e7c2d7095493196dd10bc56ad23"],
            #adsterra-social-bar,
            [id*="adsterra"],
            [class*="adsterra"],
            .google-auto-placed,
            .adsbygoogle {
              display: none !important;
              visibility: hidden !important;
              pointer-events: none !important;
              height: 0 !important;
            }
          `
              : ''
          }
        `,
      }}
    />
  );
}
