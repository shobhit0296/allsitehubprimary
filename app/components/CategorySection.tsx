import React from 'react';
import Link from 'next/link';
import { slugify } from '@/lib/siteConfig';
import { CATEGORIES } from '@/lib/data';
import type { Site, Category } from '@/lib/data';
import { categoryAccent } from '@/lib/theme';
import DirectoryCard from './DirectoryCard';
import CategoryIcon from './CategoryIcon';
interface CategorySectionProps {
  category: Category;
  sites: Site[];
  bookmarks: Set<string>;
  onToggleBookmark: (id: string) => void;
  showAdCard?: boolean;
  rightSlot?: React.ReactNode;
  index?: number;
}

const CategorySection = React.memo(function CategorySection({
  category,
  sites,
  bookmarks,
  onToggleBookmark,
  rightSlot,
  index = 0,
}: CategorySectionProps) {
  if (sites.length === 0) return null;

  const accent = categoryAccent(category.name);
  const directory = CATEGORIES.find(c => c.name.toLowerCase() === category.name.toLowerCase());

  return (
    <section
      id={`cat-${category.name.replace(/\s+/g, '-').replace(/&/g, 'and').toLowerCase()}`}
      className="mb-8 sm:mb-12 fade-up category-section-anchor"
    >
      {/* ── Section Header (Refined, proportional, modern) ─────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-4 gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
          {/* Subtle glowing accent bar */}
          <div
            className="w-[3px] h-5 sm:h-6 rounded-full shrink-0 transition-all duration-300 group-hover:scale-y-110"
            style={{
              background: `linear-gradient(180deg, ${accent}, ${accent}44)`,
              boxShadow: `0 0 10px ${accent}44`,
            }}
          />
          <div className="google-anno-skip min-w-0 flex items-center gap-2 sm:gap-2.5">
            <CategoryIcon name={category.name} size={18} className="shrink-0 transition-transform duration-300 group-hover:scale-105" />
            <h2 className="font-headline text-[1.02rem] sm:text-[1.18rem] font-bold tracking-[-0.015em] text-[var(--text-primary)]">
              {directory ? (
                <Link href={`/category/${slugify(directory.name)}`} prefetch={false}
                  className="hover:underline underline-offset-4" aria-label={`Browse all ${category.name} websites`}>
                  {category.name} <span aria-hidden="true" style={{ color: accent }}>→</span>
                </Link>
              ) : category.name}
            </h2>
            <span
              className="text-[9.5px] sm:text-[10.5px] font-bold rounded-full px-2 py-0.5 tabular-nums transition-all duration-300"
              style={{ color: accent, background: `${accent}16`, border: `1px solid ${accent}30` }}
            >
              {sites.length}
            </span>
          </div>
        </div>

        {/* ── Optional Right Slot (Compact Search aligned to far right) ── */}
        {rightSlot && (
          <div className="shrink-0 w-full sm:w-auto sm:ml-auto flex items-center justify-end">
            {rightSlot}
          </div>
        )}
      </div>

      {/* ── Sites Grid: 1 xs / 2 sm / 3 tablet / 4 md / 5 lg / 6 xl ── */}
      <div className="sites-grid">
        {sites.map((site, siteIdx) => (
          <DirectoryCard
            key={`${site.id}-${site.category || ''}`}
            site={site}
            isBookmarked={bookmarks.has(site.id)}
            onToggleBookmark={onToggleBookmark}
            priority={index === 0 && siteIdx < 6}
          />
        ))}
      </div>
    </section>
  );
});

export default CategorySection;
