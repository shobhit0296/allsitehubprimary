'use client';

import { useState, useCallback } from 'react';

interface SiteIconProps {
  name: string;
  domain: string;
  faviconUrl?: string;
  size?: number;
  className?: string;
  priority?: boolean;
}

const BRAND_GRADIENTS = [
  { bg: 'linear-gradient(135deg,#1d4ed8 0%,#3b82f6 100%)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#7c3aed 0%,#a855f7 100%)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#065f46 0%,#10b981 100%)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#b45309 0%,#f59e0b 100%)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#9f1239 0%,#f43f5e 100%)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#0e7490 0%,#06b6d4 100%)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#3730a3 0%,#6366f1 100%)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#831843 0%,#ec4899 100%)', text: '#fff' },
];

const CURATED_ICON_MAP: Record<string, string> = {
  filecr_com: '/logos/filecr_com_icon.png?v=2',
  filmyfly_bingo: '/logos/filmyfly_bingo_icon.png?v=2',
  hdhub4u_bi: '/logos/hdhub4u_bi_icon.png?v=2',
  fitgirl_repacks_site: '/logos/fitgirl_repacks_site_icon.png?v=2',
  crazygames_com: '/logos/crazygames_com_icon.png?v=4',
  ankergames_net: '/logos/ankergames_net_icon.png?v=4',
  moviesbox_com_co: '/logos/moviesbox_com_co_icon.png?v=4',
  playtorrio_pages_dev: '/logos/playtorrio_pages_dev_icon.png?v=4',
  onstreamapks_app: '/logos/onstreamapks_app_icon.png?v=4',
  comick_dev: '/logos/comick_dev_icon.png?v=4',
  publiciptv_com: '/logos/publiciptv_com_icon.png?v=4',
  famelack_com: '/logos/famelack_com_icon.png?v=4',
  webtoons_com: '/logos/webtoons_icon.png?v=2',
  streamo_st: '/logos/streamo_st_icon.png?v=1',
  reeflix_st: '/logos/reeflix_st_icon.png?v=1',
};

function getBrand(name: string) {
  if (!name) return BRAND_GRADIENTS[0];
  let code = 0;
  for (let i = 0; i < name.length; i++) code += name.charCodeAt(i);
  return BRAND_GRADIENTS[code % BRAND_GRADIENTS.length];
}

function getInitials(name: string): string {
  if (!name) return '?';
  const words = name.trim().split(/\s+/);
  return words.length >= 2
    ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function buildSources(domain: string, faviconUrl?: string): string[] {
  const cleanDomain = domain
    ? domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
    : '';
  const sources: string[] = [];
  const stem = cleanDomain.toLowerCase().replace(/[^a-z0-9]/gi, '_');

  if (CURATED_ICON_MAP[stem]) sources.push(CURATED_ICON_MAP[stem]);

  const custom = faviconUrl?.trim();
  if (
    custom &&
    !custom.includes('google.com/s2/favicons') &&
    !custom.includes('duckduckgo.com/ip3') &&
    !custom.includes('icon.horse')
  ) {
    sources.push(custom);
  }

  if (cleanDomain) {
    sources.push(`https://www.google.com/s2/favicons?domain=${cleanDomain}&sz=256`);
    sources.push(`https://icons.duckduckgo.com/ip3/${cleanDomain}.ico`);
    sources.push(`https://icon.horse/icon/${cleanDomain}`);
  }

  return Array.from(new Set(sources.filter(Boolean)));
}

function SiteIconInner({
  name,
  sources,
  size,
  className,
  priority,
}: {
  name: string;
  sources: string[];
  size: number;
  className: string;
  priority: boolean;
}) {
  const [imgStep, setImgStep] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const failedAll = imgStep >= sources.length;
  const currentSrc = !failedAll ? sources[imgStep] : null;

  const handleError = useCallback(() => {
    setLoaded(false);
    setImgStep(prev => prev + 1);
  }, []);

  const initials = getInitials(name);
  const brand = getBrand(name);
  const radius = Math.max(6, Math.round(size * 0.22));
  const pad = Math.max(2, Math.round(size * 0.1));
  const fontSize = size <= 28 ? '0.62rem' : size <= 40 ? '0.76rem' : size <= 54 ? '0.92rem' : '1.1rem';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden shrink-0 transition-transform duration-200 ${className}`}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        aspectRatio: '1 / 1',
        borderRadius: radius,
        padding: pad,
        background: loaded
          ? 'rgba(148, 163, 184, 0.12)'
          : brand.bg,
        border: '1px solid rgba(148, 163, 184, 0.22)',
      }}
      aria-label={`${name} logo`}
    >
      {/* Initials fallback shown immediately until icon loads or if all sources fail */}
      {(!loaded || failedAll) && (
        <div
          aria-hidden={!failedAll}
          style={{
            position: 'absolute',
            inset: 0,
            color: brand.text,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize,
            letterSpacing: '-0.02em',
            fontFamily: 'var(--font-headline, system-ui, sans-serif)',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          {initials}
        </div>
      )}

      {currentSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={currentSrc}
          src={currentSrc}
          alt={`${name} icon`}
          width={size - pad * 2}
          height={size - pad * 2}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={handleError}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: 'center',
            opacity: loaded ? 1 : 0,
            transition: 'opacity 0.18s ease',
            borderRadius: Math.max(3, Math.round(radius * 0.65)),
          }}
        />
      )}
    </div>
  );
}

export default function SiteIcon({
  name,
  domain,
  faviconUrl,
  size = 40,
  className = '',
  priority = false,
}: SiteIconProps) {
  const sources = buildSources(domain, faviconUrl);
  const resetKey = `${domain}:${faviconUrl || ''}`;

  return (
    <SiteIconInner
      key={resetKey}
      name={name}
      sources={sources}
      size={size}
      className={className}
      priority={priority}
    />
  );
}
