'use client';

import React from 'react';
import type { Site } from '@/lib/data';
import DirectoryCard from './DirectoryCard';
import { useFavorites } from '@/lib/useFavorites';

interface Props {
  sites: Site[];
  category?: string;
  showAdCard?: boolean;
}

export default function CategorySiteGrid({ sites }: Props) {
  const { bookmarks, toggleBookmark } = useFavorites();

  if (sites.length === 0) {
    return (
      <div className="text-center py-20 text-[var(--text-muted)]">
        <p className="text-lg font-semibold">No sites in this category yet.</p>
        <p className="text-sm mt-2">Check back soon — we&apos;re always adding more.</p>
      </div>
    );
  }

  return (
    <div className="sites-grid">
      {sites.map((site, index) => (
        <DirectoryCard
          key={`${site.id}-${site.category || ''}`}
          site={site}
          isBookmarked={bookmarks.has(site.id)}
          onToggleBookmark={toggleBookmark}
          priority={index < 8}
        />
      ))}
    </div>
  );
}
