import { cache } from 'react';
import { readDB } from './db';
import { readAdsConfig } from './ads';

/**
 * Per-request memoized readers so generateMetadata(), RootLayout, and page
 * components never trigger duplicate Redis round-trips for the same navigation.
 */
export const getCachedDB = cache(() => readDB());
export const getCachedAdsConfig = cache(() => readAdsConfig());
