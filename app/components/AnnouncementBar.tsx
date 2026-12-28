'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { isAdminRoute } from '@/lib/is-admin-route';

interface Props {
  enabled?: boolean;
  text?: string;
  url?: string;
  tone?: 'info' | 'accent' | 'warning' | 'success';
}

const TONE_CLASSES: Record<string, string> = {
  accent: 'from-violet-600/25 via-indigo-600/25 to-cyan-600/20 border-violet-400/25 text-violet-100',
  info: 'from-blue-600/25 via-sky-600/20 to-blue-600/25 border-blue-400/25 text-blue-100',
  warning: 'from-amber-600/25 via-orange-600/20 to-amber-600/25 border-amber-400/30 text-amber-100',
  success: 'from-emerald-600/25 via-teal-600/20 to-emerald-600/25 border-emerald-400/25 text-emerald-100',
};

export default function AnnouncementBar({ enabled, text, url, tone = 'accent' }: Props) {
  const pathname = usePathname() || '/';
  const [dismissed, setDismissed] = useState(false);

  if (!enabled || !text?.trim() || dismissed || isAdminRoute(pathname)) return null;

  const cls = TONE_CLASSES[tone] || TONE_CLASSES.accent;

  return (
    <div
      role="region"
      aria-label="Site announcement"
      className={`relative z-40 w-full bg-gradient-to-r ${cls} border-b backdrop-blur-md px-4 py-2 text-xs font-medium flex items-center justify-center gap-3`}
    >
      <span className="truncate text-center">{text}</span>
      {url && (
        <a
          href={url}
          target={url.startsWith('http') ? '_blank' : undefined}
          rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="shrink-0 underline underline-offset-2 font-bold hover:opacity-85 whitespace-nowrap"
        >
          Learn more →
        </a>
      )}
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white cursor-pointer text-sm leading-none px-1"
      >
        ×
      </button>
    </div>
  );
}
