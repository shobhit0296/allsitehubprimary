import type { Metadata } from 'next';
import { siteConfig } from '@/lib/siteConfig';
import RequestClient from './RequestClient';

export const dynamic = 'force-static';
export const revalidate = 86400; // 24-hour baseline

export const metadata: Metadata = {
  title: 'Suggest or Request a Website — AllSiteHub',
  description:
    'Submit a website suggestion or report a broken mirror to AllSiteHub. Every submission is manually reviewed for safety, SSL, and usability.',
  alternates: {
    canonical: `${siteConfig.url}/request`,
  },
};

export default function RequestPage() {
  return <RequestClient />;
}
