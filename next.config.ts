import type { NextConfig } from "next";
import path from "path";

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval'
    https://pagead2.googlesyndication.com
    https://www.googletagmanager.com
    https://*.googletagmanager.com
    https://adservice.google.com
    https://googleads.g.doubleclick.net
    https://tpc.googlesyndication.com
    https://bibleearthquake.com
    https://*.bibleearthquake.com
    https://*.profitableratecpmnetwork.com
    https://*.highcpmgate.com
    https://*.effectivegate.com
    https://*.highperformancegate.com
    https://*.protrafficinspector.com
    https://*.exemplarfederallithe.com
    https://sads.adsboosters.xyz
    https://*.adsboosters.xyz
    https://scripts.cleverwebserver.com
    https://*.cleverwebserver.com
    https://*.clvrads.com
    https://cleveradvertising.com
    https://*.cleveradvertising.com
    https://5gvci.com
    https://*.5gvci.com
    https://quge5.com
    https://*.quge5.com
    https://*.e2ertt.com
    https://*.6opo.com
    https://*.vaimucuvikuwu.net
    https://*.auqot.com
    https://*.ekhay.com
    https://*.ay267.com
    https://d3qz54uw3vi4mp.cloudfront.net
    https://werefilledwit.org
    https://*.werefilledwit.org
    https://eartismadeofl.org
    https://*.eartismadeofl.org;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' data: blob: https:
    https://www.google.com
    https://t0.gstatic.com
    https://t1.gstatic.com
    https://t2.gstatic.com
    https://t3.gstatic.com
    https://icons.duckduckgo.com
    https://icon.horse
    https://pagead2.googlesyndication.com
    https://*.profitableratecpmnetwork.com
    https://*.bibleearthquake.com
    https://*.highcpmgate.com
    https://*.effectivegate.com
    https://*.highperformancegate.com
    https://*.protrafficinspector.com
    https://*.exemplarfederallithe.com
    https://sads.adsboosters.xyz
    https://*.adsboosters.xyz
    https://*.cleverwebserver.com
    https://*.clvrads.com
    https://*.cleveradvertising.com
    https://5gvci.com
    https://*.5gvci.com
    https://quge5.com
    https://*.quge5.com;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self' https:
    https://www.google-analytics.com
    https://*.google-analytics.com
    https://*.analytics.google.com
    https://*.googletagmanager.com
    https://stats.g.doubleclick.net
    https://pagead2.googlesyndication.com
    https://*.upstash.io
    https://*.profitableratecpmnetwork.com
    https://*.bibleearthquake.com
    https://*.highcpmgate.com
    https://*.effectivegate.com
    https://*.highperformancegate.com
    https://*.protrafficinspector.com
    https://*.exemplarfederallithe.com
    https://sads.adsboosters.xyz
    https://*.adsboosters.xyz
    https://*.cleverwebserver.com
    https://*.clvrads.com
    https://*.cleveradvertising.com
    https://5gvci.com
    https://*.5gvci.com
    https://quge5.com
    https://*.quge5.com;
  frame-src 'self' https:
    https://googleads.g.doubleclick.net
    https://tpc.googlesyndication.com
    https://*.profitableratecpmnetwork.com
    https://*.bibleearthquake.com
    https://*.highcpmgate.com
    https://*.effectivegate.com
    https://*.highperformancegate.com
    https://*.protrafficinspector.com
    https://*.exemplarfederallithe.com
    https://sads.adsboosters.xyz
    https://*.adsboosters.xyz
    https://*.cleverwebserver.com
    https://*.clvrads.com
    https://*.cleveradvertising.com
    https://5gvci.com
    https://*.5gvci.com
    https://quge5.com
    https://*.quge5.com;
  worker-src 'self' blob: https://5gvci.com https://*.5gvci.com https://quge5.com https://*.quge5.com https://*.e2ertt.com https://*.6opo.com https://*.vaimucuvikuwu.net;
  frame-ancestors 'none';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
`.replace(/\s{2,}/g, ' ').trim();

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.google.com",
        pathname: "/s2/favicons/**",
      },
      {
        protocol: "https",
        hostname: "*.gstatic.com",
        pathname: "/faviconV2/**",
      },
      {
        protocol: "https",
        hostname: "icons.duckduckgo.com",
        pathname: "/ip3/**",
      },
      {
        protocol: "https",
        hostname: "icon.horse",
        pathname: "/icon/**",
      },
    ],
  },
  // ── Security & Cache Headers ──
  async headers() {
    return [
      // ─── Admin panel routes: Never cache at Edge or Cloudflare CDN ───
      {
        source: "/(adminshobhit|shobhitadmin|ash-ctrl-c1f3ce7d)/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-cache, no-store, max-age=0, must-revalidate" },
          { key: "CDN-Cache-Control", value: "no-store" },
          { key: "Cloudflare-CDN-Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/(adminshobhit|shobhitadmin|ash-ctrl-c1f3ce7d)",
        headers: [
          { key: "Cache-Control", value: "private, no-cache, no-store, max-age=0, must-revalidate" },
          { key: "CDN-Cache-Control", value: "no-store" },
          { key: "Cloudflare-CDN-Cache-Control", value: "no-store" },
        ],
      },
      // ─── Sites, Social, Settings & Donations APIs: Durable 30-day Cloudflare cache (purged instantly on writeDB) ───
      {
        source: "/api/social",
        headers: [
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
        ],
      },
      {
        source: "/api/donations",
        headers: [
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
        ],
      },
      {
        source: "/api/settings",
        headers: [
          { key: "Cache-Control", value: "public, max-age=1800, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
        ],
      },
      {
        source: "/api/ads",
        headers: [
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        source: "/api/(adminshobhit|shobhitadmin|ash-ctrl-c1f3ce7d)/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-cache, no-store, max-age=0, must-revalidate" },
          { key: "CDN-Cache-Control", value: "no-store" },
          { key: "Cloudflare-CDN-Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/api/(adminshobhit|shobhitadmin|ash-ctrl-c1f3ce7d)",
        headers: [
          { key: "Cache-Control", value: "private, no-cache, no-store, max-age=0, must-revalidate" },
          { key: "CDN-Cache-Control", value: "no-store" },
          { key: "Cloudflare-CDN-Cache-Control", value: "no-store" },
        ],
      },
      // ─── Logos & Static Images: immutable 1-year cache on Browser, Vercel Edge, and Cloudflare ───
      {
        source: "/logos/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/js/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=604800, stale-while-revalidate=2592000" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
        ],
      },
      // ─── Root Static Icons & Assets: 1-year immutable edge cache ───
      {
        source: "/:file(favicon\\.ico|apple-touch-icon\\.png|icon\\.png|icon\\.svg|next\\.svg|vercel\\.svg|globe\\.svg|file\\.svg|window\\.svg|logo\\.png|logo-512\\.png)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // ─── Web App Manifest: 30-day Cloudflare cache ───
      {
        source: "/manifest.webmanifest",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=604800, stale-while-revalidate=2592000" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
        ],
      },
      // ─── Search & Bot Manifests: 30-day Cloudflare Edge cache ───
      {
        source: "/:file(sitemap\\.xml|robots\\.txt|ads\\.txt)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
        ],
      },
      // ─── Static Info & Legal Pages: 30-day Cloudflare Edge cache ───
      {
        source: "/:path(about|dmca|how-we-review-websites|privacy|terms|request|collections)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      // ─── Directory Content Pages: 30-day Cloudflare Edge CDN (purged on DB updates) ───
      {
        source: "/",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=60, must-revalidate" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=60, must-revalidate" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=60, must-revalidate" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      {
        source: "/recent",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=60, must-revalidate" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=60, must-revalidate" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=60, must-revalidate" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      {
        source: "/category/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=60, must-revalidate" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=60, must-revalidate" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=60, must-revalidate" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      {
        source: "/site/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=7200, s-maxage=60, must-revalidate" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=60, must-revalidate" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=60, must-revalidate" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      {
        source: "/collections/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=7200, s-maxage=60, must-revalidate" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=60, must-revalidate" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=60, must-revalidate" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      {
        source: "/support",
        headers: [
          { key: "Cache-Control", value: "public, max-age=7200, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      {
        source: "/donate",
        headers: [
          { key: "Cache-Control", value: "public, max-age=7200, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      {
        source: "/benefits",
        headers: [
          { key: "Cache-Control", value: "public, max-age=7200, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
          { key: "Vary", value: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept" },
        ],
      },
      // ─── Logo API: 30-day Edge & Cloudflare CDN cache ───
      {
        source: "/api/logo",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=604800, stale-while-revalidate=2592000" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=2592000" },
        ],
      },
      // ─── Visitor stats API: 24-hour Edge & Cloudflare CDN cache ───
      {
        source: "/api/stats/visitors",
        headers: [
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "CDN-Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" },
          { key: "Cloudflare-CDN-Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      // ─── Security headers for all routes ───
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: ContentSecurityPolicy },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
        ],
      },
    ];
  },
  // ── Permanent SEO Redirects ──
  async redirects() {
    return [
      { source: '/guides', destination: '/collections', permanent: true },
      { source: '/editorial-policy', destination: '/how-we-review-websites', permanent: true },
      { source: '/contact', destination: '/request', permanent: true },
      { source: '/request-site', destination: '/request', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/terms-of-service', destination: '/terms', permanent: true },
      { source: '/terms-and-conditions', destination: '/terms', permanent: true },
      { source: '/support/benefits', destination: '/benefits', permanent: true },
    ];
  },
};

export default nextConfig;
