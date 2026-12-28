'use client';

import Link from 'next/link';
import { memo, useState, type ComponentProps } from 'react';
import { slugify } from '@/lib/siteConfig';
import SiteCard from './SiteCard';

export default memo(function DirectoryCard(props: ComponentProps<typeof SiteCard>) {
  const [opened, setOpened] = useState(false);
  const slug = slugify(props.site.name);
  if (!slug) return <SiteCard {...props} />;

  return (
    <div className="min-w-0">
      <SiteCard {...props} onVisit={() => setOpened(true)} />
      <Link
        href={`/site/${slug}`}
        prefetch={false}
        aria-label={`Details and alternatives for ${props.site.name}`}
        className={`mt-1 flex min-h-9 items-center justify-center gap-1 rounded-lg text-xs font-medium hover:underline underline-offset-4 focus-visible:outline-2 ${opened ? 'bg-violet-400/10 text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}
      >
        {opened ? 'See alternatives' : 'Details & similar'} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
});
