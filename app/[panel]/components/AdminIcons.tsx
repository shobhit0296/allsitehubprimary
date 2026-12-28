'use client';

import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

const base = (size = 16, className?: string, style?: React.CSSProperties) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  style: { flexShrink: 0, ...style },
});

export const IconDashboard = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </svg>
);

export const IconGlobe = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M2.5 12h19" />
    <path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19" />
  </svg>
);

export const IconStar = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
  </svg>
);

export const IconFolder = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);

export const IconInbox = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7" />
    <path d="M4 13h4l2 3h4l2-3h4v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
  </svg>
);

export const IconHeart = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .8-4.5 2-1.5-1.2-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z" />
  </svg>
);

export const IconShare = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <circle cx="18" cy="5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="19" r="2.5" />
    <path d="m8.3 10.7 7.4-4.4M8.3 13.3l7.4 4.4" />
  </svg>
);

export const IconSearch = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <circle cx="11" cy="11" r="7.5" />
    <path d="m20.5 20.5-4.3-4.3" />
  </svg>
);

export const IconSearchCheck = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <circle cx="11" cy="11" r="7.5" />
    <path d="m20.5 20.5-4.3-4.3" />
    <path d="m8 11 2 2 4-4" />
  </svg>
);

export const IconSettings = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

export const IconBell = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
    <path d="M10.3 20a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

export const IconSun = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

export const IconMoon = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

export const IconZap = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M13 2 3 14h8l-1 8 10-12h-8z" />
  </svg>
);

export const IconPlus = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconRefresh = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <path d="M21 3v6h-6" />
  </svg>
);

export const IconExternal = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

export const IconLogout = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5M21 12H9" />
  </svg>
);

export const IconMenu = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

export const IconX = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const IconChevronLeft = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const IconChevronRight = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const IconShield = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const IconEye = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const IconEyeOff = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <path d="M2 2l20 20" />
  </svg>
);

export const IconEdit = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4z" />
  </svg>
);

export const IconTrash = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
  </svg>
);

export const IconCheck = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="m5 12 5 5L20 7" />
  </svg>
);

export const IconCopy = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const IconDownload = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
  </svg>
);

export const IconAlert = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="m10.29 3.86-8.48 14.7A1.7 1.7 0 0 0 3.28 21h17.44a1.7 1.7 0 0 0 1.47-2.44l-8.48-14.7a1.7 1.7 0 0 0-2.94 0z" />
    <path d="M12 9v4M12 17h.01" />
  </svg>
);

export const IconGrip = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <circle cx="9" cy="5" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="5" r="1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="19" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="19" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const IconLock = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

export const IconBarChart = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="M18 20V10M12 20V4M6 20v-6" />
  </svg>
);

export const IconSparkle = ({ size, className, style }: IconProps) => (
  <svg {...base(size, className, style)}>
    <path d="m12 3-1.9 5.8L4.3 10.7l5.8 1.9L12 18.4l1.9-5.8 5.8-1.9-5.8-1.9z" />
  </svg>
);
