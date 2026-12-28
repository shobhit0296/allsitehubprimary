'use client';

import type { Category } from '@/lib/data';
import type { SocialLinks } from '@/lib/siteConfig';
import { DEFAULT_SOCIAL_LINKS } from '@/lib/siteConfig';
import CategoryIcon from './CategoryIcon';

interface SidebarProps {
  categories: Category[];
  categoryCounts: Record<string, number>;
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  favoritesCount?: number;
  onSelectFavorites?: () => void;
  socialLinks?: SocialLinks;
}

// Subtle signature tint for active category icons
const CATEGORY_TINTS: Record<string, string> = {
  'movies & shows': '#c4b5fd', // Soft violet
  anime: '#93c5fd',            // Soft blue
  manga: '#fcd34d',            // Soft amber
  'live tv & sports': '#6ee7b7', // Soft emerald
  paid: '#fda4af',             // Soft rose
  apps: '#7dd3fc',             // Soft cyan
  download: '#5eead4',         // Soft teal
  games: '#fdba74',            // Soft orange
};

function getCategoryTint(name: string): string {
  const norm = name.trim().toLowerCase();
  return CATEGORY_TINTS[norm] || '#93c5fd';
}

export default function Sidebar({
  categories,
  categoryCounts,
  activeCategory,
  onCategoryChange,
  favoritesCount = 0,
  onSelectFavorites,
  socialLinks = DEFAULT_SOCIAL_LINKS,
}: SidebarProps) {
  return (
    <aside className="w-full flex flex-col gap-5 select-none pb-6">
      {/* ── Categories Section ── */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <h4
            className="text-[11px] font-bold tracking-[0.14em] uppercase text-white/90"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
          >
            CATEGORIES
          </h4>
          <span className="text-[10px] font-mono font-semibold text-white/60">
            {categories.length}
          </span>
        </div>

        <nav aria-label="Categories" className="flex flex-col gap-0.5 w-full">
          {favoritesCount > 0 && (
            <button
              type="button"
              onClick={onSelectFavorites}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-150 group text-left outline-none cursor-pointer mb-1 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 shadow-[0_2px_12px_rgba(245,158,11,0.15)] hover:translate-x-1"
            >
              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                <span className="w-4 h-4 rounded-md bg-amber-500/25 text-amber-400 flex items-center justify-center text-[11px] leading-none shrink-0 shadow-[0_0_6px_rgba(245,158,11,0.5)]">
                  ★
                </span>
                <span
                  className="text-[13px] whitespace-nowrap tracking-[-0.01em] font-bold text-amber-200"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
                >
                  Favorites
                </span>
              </div>
              <span className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/30 border border-amber-500/50 text-amber-200 tabular-nums">
                {favoritesCount}
              </span>
            </button>
          )}

          {categories.map(cat => {
            const isActive = activeCategory === cat.name;
            const count = categoryCounts[cat.name] ?? 0;
            const tint = getCategoryTint(cat.name);

            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => onCategoryChange(cat.name)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-150 group text-left outline-none cursor-pointer ${
                  isActive
                    ? 'text-white border'
                    : 'bg-transparent hover:bg-white/[0.06] border border-transparent text-white hover:text-white hover:translate-x-1'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: `${tint}18`,
                        borderColor: `${tint}45`,
                        boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 2px 10px ${tint}20`,
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  {/* Subtle active left pill indicator */}
                  {isActive && (
                    <span
                      className="w-1 h-3.5 rounded-full shrink-0 shadow-[0_0_8px_currentColor]"
                      style={{ backgroundColor: tint, color: tint }}
                    />
                  )}

                  <CategoryIcon
                    name={cat.name}
                    size={17}
                    className={`shrink-0 transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] ${
                      isActive ? 'text-white' : 'text-white/90 group-hover:text-white'
                    }`}
                  />

                  <span
                    className={`text-[13px] whitespace-nowrap tracking-[-0.01em] ${
                      isActive ? 'font-bold text-white' : 'font-semibold text-white group-hover:text-white'
                    }`}
                    style={{
                      textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.85)',
                    }}
                  >
                    {cat.name}
                  </span>
                </div>

                <span
                  className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full shrink-0 tabular-nums transition-colors ${
                    isActive
                      ? 'text-white font-bold'
                      : 'bg-black/30 text-white border border-white/10 group-hover:bg-white/15'
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: `${tint}30`, borderColor: `${tint}50`, color: '#ffffff' }
                      : { textShadow: '0 1px 2px rgba(0,0,0,0.9)' }
                  }
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ── Community Section (Seamless transparent list) ── */}
      <div>
        <h4
          className="text-[11px] font-bold tracking-[0.14em] uppercase text-white/90 mb-1 px-1"
          style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
        >
          JOIN US
        </h4>

        <div className="flex flex-col gap-0.5 w-full">
          {/* Discord */}
          <a
            href={socialLinks?.discord || DEFAULT_SOCIAL_LINKS.discord}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Discord Server"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-transparent hover:bg-white/[0.06] border border-transparent text-white transition-all duration-150 group hover:translate-x-1"
          >
            <span className="text-[#5865F2] group-hover:scale-110 transition-transform shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              <DiscordIcon />
            </span>
            <span
              className="font-semibold text-[13px] tracking-[-0.01em] text-white group-hover:text-white transition-colors"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.85)' }}
            >
              Discord
            </span>
          </a>

          {/* Telegram */}
          <a
            href={socialLinks?.telegram || DEFAULT_SOCIAL_LINKS.telegram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram Channel"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-transparent hover:bg-white/[0.06] border border-transparent text-white transition-all duration-150 group hover:translate-x-1"
          >
            <span className="text-[#229ED9] group-hover:scale-110 transition-transform shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              <TelegramIcon />
            </span>
            <span
              className="font-semibold text-[13px] tracking-[-0.01em] text-white group-hover:text-white transition-colors"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.85)' }}
            >
              Telegram
            </span>
          </a>

          {/* Reddit */}
          <a
            href={socialLinks?.reddit || DEFAULT_SOCIAL_LINKS.reddit}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Reddit Subreddit"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-transparent hover:bg-white/[0.06] border border-transparent text-white transition-all duration-150 group hover:translate-x-1"
          >
            <span className="text-[#FF4500] group-hover:scale-110 transition-transform shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              <RedditIcon />
            </span>
            <span
              className="font-semibold text-[13px] tracking-[-0.01em] text-white group-hover:text-white transition-colors"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.85)' }}
            >
              Reddit
            </span>
          </a>

          {/* Discord Direct Help Desk */}
          <a
            href={socialLinks?.discordHelp || DEFAULT_SOCIAL_LINKS.discordHelp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Discord Direct Help Desk"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-transparent hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 text-white transition-all duration-150 group hover:translate-x-1"
          >
            <span className="text-emerald-400 group-hover:scale-110 transition-transform shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/>
              </svg>
            </span>
            <span
              className="font-semibold text-[13px] tracking-[-0.01em] text-white group-hover:text-emerald-300 transition-colors flex items-center justify-between w-full"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.85)' }}
            >
              <span>Discord Help</span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">DM ↗</span>
            </span>
          </a>
        </div>
      </div>

      {/* Footer notice */}
      <p
        className="text-white/70 font-medium text-[11px] leading-relaxed px-1"
        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
      >
        Allsitehub curates verified links for entertainment. We don&apos;t host content.
      </p>
    </aside>
  );
}

// ── Clean official vector glyphs for Discord, Telegram & Reddit ──

function DiscordIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="m20.665 3.717-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l-.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434z" />
    </svg>
  );
}

function RedditIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 15.5c-1.5 0-2.5-.7-2.6-.8-.2-.2-.2-.5 0-.7.2-.2.5-.2.7 0 .1.1.9.6 1.9.6s1.8-.5 1.9-.6c.2-.2.5-.2.7 0 .2.2.2.5 0 .7-.1.1-1.1.8-2.6.8zm-2.8-3.2c-.7 0-1.2-.5-1.2-1.2s.5-1.2 1.2-1.2 1.2.5 1.2 1.2-.5 1.2-1.2 1.2zm5.6 0c-.7 0-1.2-.5-1.2-1.2s.5-1.2 1.2-1.2 1.2.5 1.2 1.2-.5 1.2-1.2 1.2zm6.2-1.8c-.6 0-1.1.3-1.4.7-1.2-.8-2.8-1.3-4.6-1.4l.8-3.7 2.6.6c.1.7.7 1.2 1.4 1.2.8 0 1.5-.7 1.5-1.5s-.7-1.5-1.5-1.5c-.6 0-1.1.4-1.4.9l-2.9-.6c-.2 0-.4.1-.4.3l-.9 4.3c-1.8.1-3.4.6-4.6 1.4-.3-.4-.8-.7-1.4-.7-.9 0-1.6.7-1.6 1.6 0 .6.3 1.1.8 1.4-.1.4-.1.7-.1 1.1 0 3 3.4 5.5 7.6 5.5s7.6-2.5 7.6-5.5c0-.4 0-.7-.1-1.1.5-.3.8-.8.8-1.4 0-.9-.7-1.6-1.6-1.6z"/>
    </svg>
  );
}
