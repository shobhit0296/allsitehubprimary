'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { DEFAULT_SOCIAL_LINKS, type SocialLinks } from '@/lib/siteConfig';
import {
  getCachedPublicSettings,
  getCachedSocialLinks,
  seedPublicSettingsCache,
  seedSocialLinksCache,
} from '@/lib/client-public-cache';

interface PublicConfigContextValue {
  socialLinks: SocialLinks;
  donationPageEnabled: boolean;
}

const PublicConfigContext = createContext<PublicConfigContextValue>({
  socialLinks: DEFAULT_SOCIAL_LINKS,
  donationPageEnabled: true,
});

export function usePublicConfig(): PublicConfigContextValue {
  return useContext(PublicConfigContext);
}

export function PublicConfigProvider({
  initialSocialLinks,
  initialDonationPageEnabled,
  children,
}: {
  initialSocialLinks: SocialLinks;
  initialDonationPageEnabled: boolean;
  children: React.ReactNode;
}) {
  const [socialOverride, setSocialOverride] = useState<{ base: SocialLinks; data: SocialLinks } | null>(null);
  const [settingsOverride, setSettingsOverride] = useState<{ base: boolean; data: boolean } | null>(null);

  const socialLinks =
    socialOverride && socialOverride.base === initialSocialLinks
      ? socialOverride.data
      : initialSocialLinks;

  const donationPageEnabled =
    settingsOverride && settingsOverride.base === initialDonationPageEnabled
      ? settingsOverride.data
      : initialDonationPageEnabled;

  useEffect(() => {
    seedSocialLinksCache(initialSocialLinks);
  }, [initialSocialLinks]);

  useEffect(() => {
    seedPublicSettingsCache({ donationPageEnabled: initialDonationPageEnabled });
  }, [initialDonationPageEnabled]);

  const refreshFromAdminSync = useCallback(() => {
    getCachedSocialLinks(true)
      .then((d) => setSocialOverride({ base: initialSocialLinks, data: d }))
      .catch(() => {});
    getCachedPublicSettings(true)
      .then((s) => setSettingsOverride({ base: initialDonationPageEnabled, data: s.donationPageEnabled }))
      .catch(() => {});
  }, [initialSocialLinks, initialDonationPageEnabled]);

  // Only refresh client-side when an admin broadcasts a live update across tabs
  useEffect(() => {
    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        bc = new BroadcastChannel('ash_live_sync');
        bc.onmessage = (event) => {
          if (event.data?.type === 'DATA_CHANGED') {
            refreshFromAdminSync();
          }
        };
      } catch {}
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'ash_last_update_ts') {
        refreshFromAdminSync();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      if (bc) bc.close();
      window.removeEventListener('storage', handleStorage);
    };
  }, [refreshFromAdminSync]);

  const contextValue = useMemo(
    () => ({ socialLinks, donationPageEnabled }),
    [socialLinks, donationPageEnabled],
  );

  return (
    <PublicConfigContext.Provider value={contextValue}>
      {children}
    </PublicConfigContext.Provider>
  );
}
