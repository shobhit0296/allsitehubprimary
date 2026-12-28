'use client';

import { useEffect, useState, useRef } from 'react';

interface RegionNavOptionProps {
  regions: string[];
  activeRegion: string;
  onRegionChange: (r: string) => void;
}

// ISO 3166-1 alpha-2 mapping for FlagCDN
const FLAG_CODES: Record<string, string> = {
  US: 'us',
  UK: 'gb',
  CA: 'ca',
  AU: 'au',
  IN: 'in',
  DE: 'de',
  FR: 'fr',
  JP: 'jp',
  KR: 'kr',
  MX: 'mx',
  BR: 'br',
  IT: 'it',
  ES: 'es',
  NL: 'nl',
  PL: 'pl',
};

// Full country label for tooltips / accessibility
const COUNTRY_FULL_NAMES: Record<string, string> = {
  US: 'United States',
  UK: 'United Kingdom',
  CA: 'Canada',
  AU: 'Australia',
  IN: 'India',
  DE: 'Germany',
  FR: 'France',
  JP: 'Japan',
  KR: 'South Korea',
  MX: 'Mexico',
  BR: 'Brazil',
  IT: 'Italy',
  ES: 'Spain',
  NL: 'Netherlands',
  PL: 'Poland',
};

export default function RegionNavOption({
  regions,
  activeRegion,
  onRegionChange,
}: RegionNavOptionProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click or escape key
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick, { passive: true });
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const isGlobal = activeRegion === 'Global';
  const flagCode = FLAG_CODES[activeRegion] || activeRegion.toLowerCase();

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* ── Top Navbar Region Trigger Button ── */}
      <button
        type="button"
        onClick={() => setIsOpen(o => !o)}
        aria-expanded={isOpen}
        aria-label={`Region: ${activeRegion}. Click to choose country.`}
        title={`Region: ${isGlobal ? 'Global' : COUNTRY_FULL_NAMES[activeRegion] || activeRegion} (${activeRegion})`}
        className="nav-region-btn inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11.5px] sm:text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/[0.08] transition-all select-none cursor-pointer active:scale-95 touch-manipulation shrink-0"
      >
        {isGlobal ? (
          <svg
            className="w-3.5 h-3.5 text-cyan-400 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        ) : (
          <picture className="contents">
            <source srcSet={`https://flagcdn.com/56x42/${flagCode}.png 2x`} />
          <img
            src={`https://flagcdn.com/28x21/${flagCode}.png`}
            width={16}
            height={12}
            alt=""
            loading="eager"
            className="w-4 h-3 object-cover rounded-[2px] shadow-sm ring-1 ring-white/20 shrink-0"
          />
          </picture>
        )}
        <span className="font-semibold leading-none text-slate-100 tracking-wide">
          {activeRegion}
        </span>
        <span className="text-[10px] text-slate-400 opacity-75 leading-none">▾</span>
      </button>

      {/* ── Ultra-Polished Floating Region Dropdown ── */}
      {isOpen && (
        <div
          onClick={e => e.stopPropagation()}
          className="absolute right-0 mt-2 w-68 max-w-[calc(100vw-32px)] z-50 p-3 rounded-2xl bg-[#0e0e16]/95 backdrop-blur-2xl border border-white/10 shadow-[0_16px_48px_rgba(0,0,0,0.85),0_0_20px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in-95 duration-150 flex flex-col gap-2.5"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-1 py-0.5 border-b border-white/[0.08] pb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8e8e9f]">
              Select Country
            </span>
            <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full border border-white/20 bg-white/[0.06] text-white flex items-center gap-1.5 shadow-sm">
              {isGlobal ? (
                <svg
                  className="w-3 h-3 text-cyan-400 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                </svg>
              ) : (
                <picture className="contents">
                <img
                  src={`https://flagcdn.com/28x21/${flagCode}.png`}
                  width={14}
                  height={10.5}
                  alt=""
                  className="w-3.5 h-[10.5px] object-cover rounded-[1.5px] ring-1 ring-white/20 shrink-0"
                />
                </picture>
              )}
              <span className="tracking-wide">{activeRegion}</span>
            </span>
          </div>

          {/* Global Option (Full Width Tile) */}
          <button
            type="button"
            onClick={() => {
              onRegionChange('Global');
              setIsOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold transition-all duration-150 cursor-pointer select-none touch-manipulation active:scale-[0.98] ${
              isGlobal
                ? 'bg-cyan-500/15 border-cyan-400/40 text-white shadow-[0_0_12px_rgba(6,182,212,0.18)]'
                : 'bg-white/[0.03] border-white/[0.06] text-[#cbd5e1] hover:bg-white/[0.08] hover:border-white/20 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-5 h-5 rounded-lg bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                <svg
                  className="w-3.5 h-3.5 text-cyan-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </span>
              <div className="flex flex-col text-left">
                <span className="leading-tight font-bold">Global</span>
                <span className="text-[9.5px] font-normal text-[#8e8e9f] leading-none mt-0.5">
                  All regions combined
                </span>
              </div>
            </div>
            {isGlobal && (
              <span className="w-4 h-4 rounded-full bg-cyan-400 text-black flex items-center justify-center text-[9px] font-black shrink-0">
                ✓
              </span>
            )}
          </button>

          {/* Country Short-Form Grid */}
          <div className="grid grid-cols-3 gap-1.5">
            {regions
              .filter(r => r !== 'Global')
              .map(code => {
                const isSelected = code === activeRegion;
                const countryFlag = FLAG_CODES[code] || code.toLowerCase();
                const fullName = COUNTRY_FULL_NAMES[code] || code;

                return (
                  <button
                    key={code}
                    type="button"
                    title={fullName}
                    onClick={() => {
                      onRegionChange(code);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all duration-150 cursor-pointer select-none touch-manipulation active:scale-95 ${
                      isSelected
                        ? 'bg-blue-500/15 border-blue-400/40 text-white shadow-[0_0_12px_rgba(59,130,246,0.18)]'
                        : 'bg-white/[0.03] border-white/[0.06] text-[#cbd5e1] hover:bg-white/[0.08] hover:border-white/20 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <picture className="contents">
                        <source srcSet={`https://flagcdn.com/56x42/${countryFlag}.png 2x`} />
                      <img
                        src={`https://flagcdn.com/28x21/${countryFlag}.png`}
                        width={16}
                        height={12}
                        alt=""
                        loading="lazy"
                        className="w-4 h-3 object-cover rounded-[2px] shadow-sm ring-1 ring-white/15 shrink-0"
                      />
                      </picture>
                      <span className="font-bold tracking-wide truncate">{code}</span>
                    </div>
                    {isSelected && (
                      <span className="text-[10px] font-black text-blue-400 shrink-0">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
