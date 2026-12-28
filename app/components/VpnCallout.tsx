'use client';

import { useEffect, useState } from 'react';
import { fetchPublicAds } from './ManagedAdSlot';

const DEFAULT_VPN_HREF =
  'https://nordvpn.com/?utm_medium=affiliates&utm_source=aff_xxxxxxxx';

interface VpnConfig {
  enabled: boolean;
  label: string;
  affiliateUrl: string;
  badge: string;
  headline: string;
  subtext: string;
}

/**
 * VpnCallout — High-converting VPN affiliate banner controlled live via the
 * Admin Advertisement Manager → External Ad Networks panel.
 */
export default function VpnCallout({ variant = 'default' }: { variant?: 'default' | 'compact' }) {
  const [cfg, setCfg] = useState<VpnConfig>({
    enabled: true,
    label: 'NordVPN',
    affiliateUrl: DEFAULT_VPN_HREF,
    badge: '73% OFF',
    headline: 'Some sites may be geo-blocked in your region',
    subtext: 'Unblock & stream securely with NordVPN — trusted by 14M+ users',
  });

  useEffect(() => {
    fetchPublicAds().then(data => {
      const vpn = data?.networks?.vpnAffiliate;
      if (vpn) setCfg(vpn);
    });
  }, []);

  if (!cfg.enabled) return null;

  if (variant === 'compact') {
    return (
      <a
        href={cfg.affiliateUrl || DEFAULT_VPN_HREF}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        className="vpn-callout-compact"
        aria-label={`Get ${cfg.label} — ${cfg.badge}`}
      >
        <span className="vpn-compact-icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L3.5 6.5v5C3.5 16.16 7.11 20.89 12 22c4.89-1.11 8.5-5.84 8.5-10.5v-5L12 2z" />
          </svg>
        </span>
        <span className="vpn-compact-text">
          <strong>{cfg.label}</strong> — Bypass geo-blocks &amp; stream securely
        </span>
        {cfg.badge && <span className="vpn-compact-badge">{cfg.badge}</span>}
        <span className="vpn-compact-arrow" aria-hidden="true">→</span>
      </a>
    );
  }

  return (
    <a
      href={cfg.affiliateUrl || DEFAULT_VPN_HREF}
      target="_blank"
      rel="sponsored nofollow noopener noreferrer"
      className="vpn-callout"
      aria-label={`Get ${cfg.label} ${cfg.badge} — stream safely and bypass regional blocks`}
    >
      <span className="vpn-glow" aria-hidden="true" />
      <span className="vpn-icon-wrap" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L3.5 6.5v5C3.5 16.16 7.11 20.89 12 22c4.89-1.11 8.5-5.84 8.5-10.5v-5L12 2z" />
        </svg>
      </span>
      <span className="vpn-text-block">
        <span className="vpn-headline">{cfg.headline}</span>
        <span className="vpn-sub">{cfg.subtext}</span>
      </span>
      {cfg.badge && (
        <span className="vpn-badge" aria-hidden="true">
          <span className="vpn-badge-pct">{cfg.badge}</span>
        </span>
      )}
      <span className="vpn-cta" aria-hidden="true">
        Get Deal
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginLeft: 4 }}>
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </span>
    </a>
  );
}
