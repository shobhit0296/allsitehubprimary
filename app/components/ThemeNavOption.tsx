'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { THEMES, applyThemeGlobal, type ThemeOption } from '@/lib/theme';

export default function ThemeNavOption() {
  const [activeTheme, setActiveTheme] = useState<string>('cosmic');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Measure active theme position for buttery-smooth sliding highlighted box
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState<{
    top: number;
    height: number;
    opacity: number;
    isReady: boolean;
  }>({
    top: 0,
    height: 0,
    opacity: 0,
    isReady: false,
  });

  // Initialize theme from document or localStorage (default to cosmic)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem('allSiteHub_theme');
        const initial = (saved && THEMES.some(t => t.id === saved)) ? saved : 'cosmic';
        setActiveTheme(initial);
        applyThemeGlobal(initial);
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const updateIndicator = useCallback(() => {
    const activeIdx = THEMES.findIndex(t => t.id === activeTheme);
    const el = itemRefs.current[activeIdx];
    if (el) {
      setIndicator(prev => ({
        top: el.offsetTop,
        height: el.offsetHeight,
        opacity: 1,
        isReady: prev.opacity > 0,
      }));
    }
  }, [activeTheme]);

  useEffect(() => {
    if (isOpen) {
      const id = requestAnimationFrame(() => {
        updateIndicator();
      });
      return () => cancelAnimationFrame(id);
    } else {
      const id = requestAnimationFrame(() => setIndicator(prev => ({ ...prev, isReady: false, opacity: 0 })));
      return () => cancelAnimationFrame(id);
    }
  }, [isOpen, activeTheme, updateIndicator]);

  useEffect(() => {
    if (!isOpen) return;
    const onResize = () => updateIndicator();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [isOpen, updateIndicator]);

  // Listen for global theme changes from other components
  useEffect(() => {
    const handleThemeEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && THEMES.some(t => t.id === detail)) {
        setActiveTheme(detail);
      }
    };
    window.addEventListener('allSiteHub_theme_changed', handleThemeEvent);
    return () => window.removeEventListener('allSiteHub_theme_changed', handleThemeEvent);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick, { passive: true });
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isOpen]);

  const applyTheme = useCallback((themeId: string) => {
    setActiveTheme(themeId);
    applyThemeGlobal(themeId);
  }, []);

  const currentThemeObj = THEMES.find(t => t.id === activeTheme) || THEMES[0];

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* ── Top Navbar Theme Button (Sleek, tactile, premium pill) ── */}
      <button
        type="button"
        onClick={() => setIsOpen(o => !o)}
        aria-expanded={isOpen}
        aria-label={`Current Theme: ${currentThemeObj.name}. Click to choose mood.`}
        className="nav-theme-btn group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] sm:text-xs font-semibold text-slate-200 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] hover:border-white/20 transition-all select-none cursor-pointer active:scale-95 touch-manipulation shrink-0"
      >
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-110"
          style={{
            background: `linear-gradient(135deg, ${currentThemeObj.color}, ${currentThemeObj.secondaryColor})`,
            boxShadow: `0 0 8px ${currentThemeObj.color}80`,
          }}
        />
        <span className="hidden sm:inline-block font-semibold leading-none text-slate-100">
          {currentThemeObj.shortName}
        </span>
        <span className="text-[10px] text-slate-400 opacity-70 leading-none transition-transform duration-200 group-aria-expanded:rotate-180">
          ▾
        </span>
      </button>

      {/* ── Floating Theme Popover (Ultra-luxurious, calm & uncluttered) ── */}
      {isOpen && (
        <div
          onClick={e => e.stopPropagation()}
          className="absolute right-0 mt-2.5 w-80 max-w-[calc(100vw-24px)] z-50 p-3 rounded-2xl bg-[#08080d]/96 backdrop-blur-2xl border border-white/[0.12] shadow-[0_24px_60px_rgba(0,0,0,0.92),0_0_24px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in-95 duration-150 flex flex-col gap-2"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-1 pt-0.5 pb-2 border-b border-white/[0.08]">
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#8e8e9f]">
                Theme Appearance
              </span>
              <span className="text-[12.5px] font-bold text-white tracking-tight">
                Relaxing Palettes
              </span>
            </div>
            <span
              className="text-[10.5px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1.5 shadow-sm"
              style={{
                color: currentThemeObj.color,
                background: `${currentThemeObj.color}18`,
                borderColor: `${currentThemeObj.color}45`,
              }}
            >
              <span className="text-[11px] leading-none">{currentThemeObj.icon}</span>
              <span className="leading-none">{currentThemeObj.shortName}</span>
            </span>
          </div>

          {/* Curated Theme Cards List with Buttery Smooth Sliding Highlight Box */}
          <div className="relative flex flex-col gap-1.5">
            {/* ── Buttery Smooth Sliding Highlighted Box ── */}
            <div
              className="pointer-events-none absolute left-0 right-0 rounded-xl border z-0"
              style={{
                transform: `translate3d(0, ${indicator.top}px, 0)`,
                height: `${indicator.height || 54}px`,
                opacity: indicator.opacity,
                backgroundColor: 'rgba(255, 255, 255, 0.085)',
                borderColor: `${currentThemeObj.color}85`,
                boxShadow: `0 4px 20px rgba(0, 0, 0, 0.55), 0 0 20px ${currentThemeObj.color}35, inset 0 1px 0 rgba(255, 255, 255, 0.22)`,
                transition: indicator.isReady
                  ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), height 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 450ms ease, box-shadow 450ms ease'
                  : 'opacity 180ms ease, border-color 300ms ease, box-shadow 300ms ease',
                willChange: 'transform, height',
              }}
            >
              {/* Subtle specular sheen inside the moving highlighted box */}
              <div
                className="absolute inset-0 rounded-xl opacity-40 pointer-events-none"
                style={{
                  background: `linear-gradient(135deg, ${currentThemeObj.color}25 0%, transparent 60%)`,
                }}
              />
            </div>

            {THEMES.map((theme: ThemeOption, idx: number) => {
              const isSelected = theme.id === activeTheme;
              return (
                <button
                  key={theme.id}
                  ref={el => { itemRefs.current[idx] = el; }}
                  type="button"
                  onClick={() => applyTheme(theme.id)}
                  aria-label={`Select ${theme.name} theme`}
                  className={`group relative z-10 flex items-center justify-between p-2.5 rounded-xl border text-left transition-colors duration-200 cursor-pointer select-none touch-manipulation active:scale-[0.985] ${
                    isSelected
                      ? 'border-transparent'
                      : 'border-transparent hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Dual-Tone Squircle Swatch */}
                    <div
                      className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-[12px] font-bold shadow-md transition-all duration-300 group-hover:scale-105"
                      style={{
                        background: `linear-gradient(135deg, ${theme.color}, ${theme.secondaryColor})`,
                        boxShadow: isSelected
                          ? `0 0 14px ${theme.color}90, inset 0 1px 0 rgba(255,255,255,0.4)`
                          : `0 2px 8px ${theme.color}40, inset 0 1px 0 rgba(255,255,255,0.3)`,
                        color: theme.id === 'stealth' ? '#000000' : '#ffffff',
                        transform: isSelected ? 'scale(1.06)' : 'scale(1)',
                      }}
                    >
                      <span className="drop-shadow-sm">{theme.icon}</span>
                    </div>

                    {/* Title & Relaxing Description */}
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-bold leading-tight text-white tracking-tight">
                        {theme.name}
                      </span>
                      <span className="text-[10.5px] text-[#8e8e9f] truncate leading-tight mt-0.5">
                        {theme.desc}
                      </span>
                    </div>
                  </div>

                  {/* Active Indicator or Subtle Radio Ring */}
                  {isSelected ? (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 shadow-sm transition-all duration-300 animate-in fade-in zoom-in-90"
                      style={{
                        color: theme.color,
                        background: `${theme.color}22`,
                        border: `1px solid ${theme.color}50`,
                      }}
                    >
                      <span className="text-[9px]">✓</span>
                      <span>Active</span>
                    </span>
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-full border border-white/20 group-hover:border-white/50 group-hover:scale-110 transition-all shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Calming Micro Footer */}
          <div className="flex items-center justify-between pt-2 px-1 border-t border-white/[0.06] text-[9.5px] text-[#71717a]">
            <span className="flex items-center gap-1">
              <span className="text-[10px]">✦</span>
              <span>Ambient aura adapts across cards</span>
            </span>
            <span className="font-mono opacity-80">120fps fluid</span>
          </div>
        </div>
      )}
    </div>
  );
}


