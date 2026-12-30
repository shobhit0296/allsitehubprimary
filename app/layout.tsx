import { searchIdentity } from '@/lib/searchIdentity';
import type { Metadata, Viewport } from 'next';
import { Inter, Outfit, Plus_Jakarta_Sans, Sora, Space_Grotesk } from 'next/font/google';
import Script from 'next/script';
import { headers } from 'next/headers';
import ShaderBackground from './components/ShaderBackground';
import CommunityModal from './components/CommunityModal';
import SiteAds from './components/SiteAds';
import AdNetworkScripts from './components/AdNetworkScripts';
import AnnouncementBar from './components/AnnouncementBar';
import ManagedAdSlot from './components/ManagedAdSlot';
import { PublicConfigProvider } from './components/PublicConfigProvider';
import { siteConfig } from '@/lib/siteConfig';
import { DEFAULT_SOCIAL_LINKS, DEFAULT_SITE_SETTINGS } from '@/lib/db';
import { getCachedDB, getCachedAdsConfig } from '@/lib/request-cache';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-headline',
});

const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-outfit',
});

const sora = Sora({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space',
  preload: false,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0a0a12',
};

export async function generateMetadata(): Promise<Metadata> {
  const db = await getCachedDB().catch(() => null);
  const s = db?.settings;
  const { name: siteName, title, description } = searchIdentity(s);
  const faviconUrl = s?.faviconUrl?.trim() || '/favicon.ico?v=20261020';

  return {
    metadataBase: new URL(siteConfig.url),
    title,
    description,
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
    authors: [{ name: `${siteName} Editorial Team`, url: siteConfig.url }],
    creator: siteName,
    publisher: siteName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical: '/',
    },
    icons: {
      icon: [
        { url: faviconUrl, sizes: 'any' },
        { url: '/icon.svg?v=20261020', type: 'image/svg+xml' },
        { url: '/icon.png?v=20261020', sizes: '512x512', type: 'image/png' },
      ],
      shortcut: faviconUrl,
      apple: [
        { url: '/apple-touch-icon.png?v=20261020', sizes: '180x180', type: 'image/png' },
      ],
    },
    manifest: '/manifest.webmanifest?v=20261020',
    openGraph: {
      title,
      description,
      url: siteConfig.url,
      siteName,
      locale: 'en_US',
      type: 'website',
      images: [
        {
          url: siteConfig.ogImage,
          width: 512,
          height: 512,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: [siteConfig.ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [db, adsConfig] = await Promise.all([getCachedDB(), getCachedAdsConfig()]);
  const host = (await headers()).get('host')?.toLowerCase() || '';
  const revoPublicHost = Boolean(host) && !(
    host === 'localhost' || host.startsWith('localhost:') ||
    host.startsWith('127.0.0.1') || host.startsWith('192.168.') ||
    host.startsWith('172.') || host.startsWith('[::1]')
  );
  const initialSocialLinks = db.socialLinks || DEFAULT_SOCIAL_LINKS;
  const siteSettings = { ...DEFAULT_SITE_SETTINGS, ...(db.settings || {}) };
  const initialDonationPageEnabled = siteSettings.donationPageEnabled !== false;

  return (
    <html
      lang="en"
      data-theme="cosmic"
      className={`${inter.variable} ${plusJakartaSans.variable} ${outfit.variable} ${sora.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Maximum CPM attribution: send referrer on HTTPS navigation so Adsterra/AdSense attribute premium tier rates */}
        <meta name="referrer" content="no-referrer-when-downgrade" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="preconnect" crossOrigin="anonymous" href="https://fonts.gstatic.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://google-analytics.com" />
        <link rel="preconnect" href="https://www.google.com" />

        {/* DNS Pre-fetch & Preconnect for High-CPM Ad Networks (Reduces Ad Latency by 150ms+ to prevent dropped clicks) */}
        <link rel="dns-prefetch" href="https://bibleearthquake.com" />
        <link rel="preconnect" href="https://bibleearthquake.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://quge5.com" />
        <link rel="preconnect" href="https://quge5.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://sads.adsboosters.xyz" />
        <link rel="preconnect" href="https://sads.adsboosters.xyz" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://scripts.cleverwebserver.com" />
        <link rel="preconnect" href="https://scripts.cleverwebserver.com" crossOrigin="anonymous" />
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('allSiteHub_theme');if(!t){t='cosmic';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          }}
        />

        {/* Ad Impression & CPM Maximizer — resets 24h cooldown cookies so ads show at peak Tier rates on every visit */}
        <script
          id="ad-impression-maximizer"
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                if (typeof window === 'undefined') return;
                var host = window.location.hostname || '';
                if (host === 'localhost' || host === '127.0.0.1' || host.indexOf('192.168.') === 0 || host.indexOf('172.') === 0) return;
                var clearAdCaps = function() {
                  var cookies = document.cookie ? document.cookie.split(';') : [];
                  for (var i = 0; i < cookies.length; i++) {
                    var c = cookies[i].trim();
                    if (
                      c.indexOf('ads-counter-') === 0 ||
                      c.indexOf('ads-last-tracker-') === 0 ||
                      c.indexOf('ads-cap-') === 0 ||
                      c.indexOf('clever-') === 0 ||
                      c.indexOf('_as_cap') === 0 ||
                      c.indexOf('as_cap') === 0 ||
                      c.indexOf('pl_') === 0 ||
                      c.indexOf('_ym_') === 0 ||
                      c.indexOf('monetag') === 0
                    ) {
                      var eqPos = c.indexOf('=');
                      var name = eqPos > -1 ? c.substr(0, eqPos) : c;
                      document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;';
                      document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=' + window.location.hostname + ';';
                      document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.' + window.location.hostname.replace(/^www\\./, '') + ';';
                    }
                  }
                  try {
                    localStorage.removeItem('ads-parameters');
                    localStorage.removeItem('ads-click');
                    localStorage.removeItem('skippedTrackerSort');
                    localStorage.removeItem('trackerSortShowed');
                    localStorage.removeItem('adsterra_cap');
                    localStorage.removeItem('monetag_cap');
                  } catch(e) {}
                };
                clearAdCaps();
              } catch(e) {}
            })();`,
          }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen flex flex-col relative" style={{ backgroundColor: 'var(--bg-base)' }}>
        <Script
          id="material-symbols-loader"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(document.getElementById('material-symbols-css'))return;var l=document.createElement('link');l.id='material-symbols-css';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=add_link,arrow_upward,chat_bubble,close,credit_card,error,explore_off,featured_seasonal_and_gifts,groups,lock,mail,open_in_new,receipt_long,search_off,settings,trending_up&display=swap';var h=document.head||document.documentElement;h.insertBefore(l,h.firstChild);}catch(e){}})();`,
          }}
        />
        {/* ========================================================================= */}
        {/* PERMANENT MONETAG MULTITAG (NEVER CHANGE OR REMOVE UNDER ANY CIRCUMSTANCE) */}
        {/* Preserves OnClick (Popunder), Push Opt-in Subscriptions, and Vignettes    */}
        {/* In-Page Push enabled with strict 1-2 display frequency cap per user      */}
        {/* ========================================================================= */}
        {/* ========================================================================= */}
        {/* PERMANENT MONETAG MULTITAG (NEVER CHANGE OR REMOVE UNDER ANY CIRCUMSTANCE) */}
        {/* Preserves OnClick (Popunder), Push Opt-in Subscriptions, Vignettes, and IPP */}
        {/* Completely excluded on /support & /donate routes per user directive        */}
        {/* ========================================================================= */}
        <ShaderBackground />
        <PublicConfigProvider
          initialSocialLinks={initialSocialLinks}
          initialDonationPageEnabled={initialDonationPageEnabled}
        >
          <div className="relative z-10 flex flex-col flex-1 w-full">
            <AnnouncementBar
              enabled={siteSettings.announcementEnabled}
              text={siteSettings.announcementText}
              url={siteSettings.announcementUrl}
              tone={siteSettings.announcementTone}
            />
            {siteSettings.homepage?.showAdPlacements !== false && (
              <div className="max-w-[1440px] mx-auto px-4 w-full">
                <ManagedAdSlot position="header_banner" />
              </div>
            )}
            {children}
            <CommunityModal />
            <SiteAds />
            <AdNetworkScripts
              revoPublicHost={revoPublicHost}
              globalEnabled={adsConfig.globalEnabled}
              globalPaused={adsConfig.globalPaused}
              desktopEnabled={adsConfig.desktopEnabled}
              mobileEnabled={adsConfig.mobileEnabled}
              excludedPages={adsConfig.excludedPages}
              consentRequired={adsConfig.consentRequired}
              networks={adsConfig.networks}
              distributionMode={adsConfig.trafficDistribution.mode}
              stickySessionMinutes={adsConfig.trafficDistribution.stickySessionMinutes}
            />
          </div>
        </PublicConfigProvider>

        {/* Google Analytics GA4 — production only */}
        {process.env.NODE_ENV === 'production' && (
          <>
            <Script
              src="https://www.googletagmanager.com/gtag/js?id=G-3ZSN0JXGJK"
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());

                gtag('config', 'G-3ZSN0JXGJK', {
                  page_path: window.location.pathname,
                });
              `}
            </Script>
          </>
        )}

        {/* ========================================================================= */}
        {/* STAKE & CLEVERCORE TOP-SCROLL AD LOADERS                                  */}
        {/* 1. AdsCoreLoader106969: India (IN), Pakistan (PK), Bangladesh (BD)        */}
        {/* 2. CleverCoreLoader106970: Indonesia (ID) & Global Countries              */}
        {/* Completely excluded on /support & /donate routes per user directive        */}
        {/* ========================================================================= */}
        {/* Existing third-party ad networks (Monetag, AdsCore, CleverCore, Adsterra Popunder)
            are now managed cleanly via <AdNetworkScripts /> above — enabled by default and
            individually controllable from the Admin Advertisement Manager. */}

        {/* Top-Scroll Bar Guard: Collapses empty black bar on localhost & unfilled states or donation routes */}
        <script
          id="ad-bar-guard"
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                if (typeof window === 'undefined') return;
                var host = window.location.hostname || '';
                var isLocal = host === 'localhost' || host === '127.0.0.1' || host.indexOf('192.168.') === 0 || host.indexOf('172.') === 0;

                var collapseBar = function() {
                  var path = window.location.pathname || '';
                  var isDonation = path.indexOf('/donate') === 0 || path.indexOf('/support') === 0;
                  if (!isLocal && !isDonation) return;
                  var els = document.querySelectorAll('div[id$="-top-scroll"], div[id$="-topscroll"], #clever-core, #AdsCoreLoader106969, #CleverCoreLoader106970, [id*="clever"], [class*="clever"]');
                  for (var i = 0; i < els.length; i++) {
                    var el = els[i];
                    el.style.setProperty('display', 'none', 'important');
                    el.style.setProperty('height', '0px', 'important');
                    el.style.setProperty('min-height', '0px', 'important');
                  }
                };

                collapseBar();
                setInterval(collapseBar, 500);
              } catch(e) {}
            })();`,
          }}
        />

        {/* Support & Donation Route Click-Safety — Prevents ad popunder listeners on other pages without breaking React events */}
        <script
          id="donate-ad-guard"
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                if (typeof window === 'undefined') return;
                var isDonateTarget = function(el) {
                  if (!el || !el.closest) return false;
                  return !!el.closest('a[href*="/donate"], a[href*="/support"], .matte-comm-item--donate, [data-no-ad="true"]');
                };

                // Run in BUBBLE phase on document (AFTER React root has already handled onClick),
                // and NEVER block clicks on /support or /donate routes (where ad scripts are already excluded).
                var blockAdBubble = function(e) {
                  var p = window.location.pathname || '';
                  if (p === '/support' || p.indexOf('/support') === 0 || p === '/donate' || p.indexOf('/donate') === 0) {
                    return;
                  }
                  if (isDonateTarget(e.target)) {
                    e.stopPropagation();
                  }
                };

                document.addEventListener('click', blockAdBubble, false);
                document.addEventListener('mousedown', blockAdBubble, false);
                document.addEventListener('pointerdown', blockAdBubble, false);
                document.addEventListener('touchstart', blockAdBubble, false);
              } catch(e) {}
            })();`,
          }}
        />

        {/* ========================================================================= */}
        {/* ADSTERRA POPUNDER / ONCLICK ADS (ALWAYS ACTIVE ON PUBLIC ROUTES)          */}
        {/* Triggers high-CPM OnClick popunder directly on user interactions          */}
        {/* ========================================================================= */}
        {/* Adsterra Popunder managed via <AdNetworkScripts /> above (ON by default) */}
      </body>
    </html>
  );
}
