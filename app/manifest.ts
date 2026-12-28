import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/siteConfig';

export const dynamic = 'force-static';
export const revalidate = 86400;

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a12',
    theme_color: '#0a0a12',
    icons: [
      {
        src: '/icon.png?v=20261020',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon.png?v=20261020',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/apple-touch-icon.png?v=20261020',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
