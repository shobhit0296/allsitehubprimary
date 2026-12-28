'use client';

import { siteConfig } from '@/lib/siteConfig';
import { usePublicConfig } from './PublicConfigProvider';

export default function DiscordFooterLink() {
  const { socialLinks } = usePublicConfig();
  const url = socialLinks.discordHelp || siteConfig.social.discordHelp || 'https://discord.com/users/1489691541126774857';

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="hover:text-white transition-colors text-[#5865F2] font-semibold flex items-center gap-1"
    >
      Discord Help ↗
    </a>
  );
}
