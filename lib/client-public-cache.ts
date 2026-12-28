import { DEFAULT_SOCIAL_LINKS, type SocialLinks } from './siteConfig';

const SOCIAL_LS_KEY = 'ash_social_links_cache_v1';
const SETTINGS_LS_KEY = 'ash_public_settings_cache_v1';
const CLIENT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes (synced cleanly via BroadcastChannel + CF purge)

export interface PublicSettings {
  donationPageEnabled: boolean;
}

interface CacheEntry<T> {
  data: T;
  ts: number;
}

let memorySocial: CacheEntry<SocialLinks> | null = null;
let inflightSocial: Promise<SocialLinks> | null = null;

let memorySettings: CacheEntry<PublicSettings> | null = null;
let inflightSettings: Promise<PublicSettings> | null = null;

function readStorage<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (parsed && typeof parsed.ts === 'number' && Date.now() - parsed.ts < CLIENT_CACHE_TTL_MS) {
      return parsed.data;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeStorage<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: CacheEntry<T> = { data, ts: Date.now() };
    localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }
}

export function normalizeSocialLinks(raw?: Partial<SocialLinks> | null): SocialLinks {
  return {
    discord: raw?.discord || DEFAULT_SOCIAL_LINKS.discord,
    telegram: raw?.telegram || DEFAULT_SOCIAL_LINKS.telegram,
    reddit: raw?.reddit || DEFAULT_SOCIAL_LINKS.reddit,
    discordHelp: raw?.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp,
  };
}

export function peekCachedSocialLinks(): SocialLinks | null {
  if (memorySocial && Date.now() - memorySocial.ts < CLIENT_CACHE_TTL_MS) {
    return memorySocial.data;
  }
  const stored = readStorage<SocialLinks>(SOCIAL_LS_KEY);
  if (stored) {
    const normalized = normalizeSocialLinks(stored);
    memorySocial = { data: normalized, ts: Date.now() };
    return normalized;
  }
  return null;
}

export function seedSocialLinksCache(links?: Partial<SocialLinks> | null): void {
  if (!links) return;
  const normalized = normalizeSocialLinks(links);
  memorySocial = { data: normalized, ts: Date.now() };
  writeStorage(SOCIAL_LS_KEY, normalized);
}

export async function getCachedSocialLinks(force = false): Promise<SocialLinks> {
  if (!force) {
    const cached = peekCachedSocialLinks();
    if (cached) return cached;
  }

  if (inflightSocial && !force) {
    return inflightSocial;
  }

  const url = force ? `/api/social?_t=${Date.now()}` : '/api/social';
  const req = fetch(url, force ? { cache: 'no-store' } : undefined)
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      const normalized = normalizeSocialLinks(data);
      if (data && typeof data === 'object') {
        memorySocial = { data: normalized, ts: Date.now() };
        writeStorage(SOCIAL_LS_KEY, normalized);
      }
      return normalized;
    })
    .catch(() => peekCachedSocialLinks() || { ...DEFAULT_SOCIAL_LINKS })
    .finally(() => {
      inflightSocial = null;
    });

  inflightSocial = req;
  return req;
}

export function peekCachedPublicSettings(): PublicSettings | null {
  if (memorySettings && Date.now() - memorySettings.ts < CLIENT_CACHE_TTL_MS) {
    return memorySettings.data;
  }
  const stored = readStorage<PublicSettings>(SETTINGS_LS_KEY);
  if (stored && typeof stored.donationPageEnabled === 'boolean') {
    memorySettings = { data: stored, ts: Date.now() };
    return stored;
  }
  // Backwards-compatible fallback to legacy localStorage key if present
  if (typeof window !== 'undefined') {
    try {
      const legacy = localStorage.getItem('ash_donation_page_enabled');
      const legacyTs = Number(localStorage.getItem('ash_donation_page_enabled_ts') || 0);
      if (legacy !== null && Date.now() - legacyTs < CLIENT_CACHE_TTL_MS) {
        const data: PublicSettings = { donationPageEnabled: legacy === 'true' };
        memorySettings = { data, ts: legacyTs };
        return data;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export function seedPublicSettingsCache(settings?: Partial<PublicSettings> | null): void {
  if (!settings || typeof settings.donationPageEnabled !== 'boolean') return;
  const normalized: PublicSettings = { donationPageEnabled: settings.donationPageEnabled };
  memorySettings = { data: normalized, ts: Date.now() };
  writeStorage(SETTINGS_LS_KEY, normalized);
}

export async function getCachedPublicSettings(force = false): Promise<PublicSettings> {
  if (!force) {
    const cached = peekCachedPublicSettings();
    if (cached) return cached;
  }

  if (inflightSettings && !force) {
    return inflightSettings;
  }

  const url = force ? `/api/settings?_t=${Date.now()}` : '/api/settings';
  const req = fetch(url, force ? { cache: 'no-store' } : undefined)
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      const normalized: PublicSettings = {
        donationPageEnabled: data && typeof data.donationPageEnabled === 'boolean' ? data.donationPageEnabled : true,
      };
      if (data && typeof data.donationPageEnabled === 'boolean') {
        memorySettings = { data: normalized, ts: Date.now() };
        writeStorage(SETTINGS_LS_KEY, normalized);
      }
      return normalized;
    })
    .catch(() => peekCachedPublicSettings() || { donationPageEnabled: true })
    .finally(() => {
      inflightSettings = null;
    });

  inflightSettings = req;
  return req;
}
