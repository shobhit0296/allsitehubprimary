'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePublicConfig } from './PublicConfigProvider';

export default function TopSupportBanner({ initialEnabled }: { initialEnabled?: boolean }) {
  const pathname = usePathname();
  const { donationPageEnabled } = usePublicConfig();
  const enabled = typeof initialEnabled === 'boolean' ? initialEnabled : donationPageEnabled;

  if (!enabled) return null;
  if (pathname === '/donate' || pathname?.startsWith('/donate') || pathname === '/support' || pathname?.startsWith('/support')) return null;

  return (
    <Link
      href="/support#donate"
      prefetch={false}
      data-no-ad="true"
      className="nav-support-btn"
      aria-label="Support AllSiteHub"
      title="Support AllSiteHub Community"
    >
      <span className="text-[12px] sm:text-[13px] leading-none select-none" aria-hidden="true">
        💖
      </span>
      <span className="nav-support-text">
        Support<span className="hidden sm:inline"> Us</span>
      </span>
    </Link>
  );
}
