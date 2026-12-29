import { directoryMetadata } from '@/lib/searchIdentity';
import type { Metadata } from 'next';
import RequestClient from './RequestClient';

export const dynamic = 'force-static';
export const revalidate = 86400; // 24-hour baseline

export const metadata: Metadata = directoryMetadata(
  '/request',
  'Suggest or Request a Website — AllSiteHub',
  'Submit a website suggestion or report a broken mirror to AllSiteHub. Every submission is manually reviewed for safety, SSL, and usability.',
);

export default function RequestPage() {
  return <RequestClient />;
}
