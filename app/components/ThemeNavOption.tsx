'use client';

import { useEffect, useState, useRef } from 'react';
import { THEMES, applyThemeGlobal } from '@/lib/theme';

export default function ThemeNavOption() {
  const [activeTheme, setActiveTheme] = useState<string>('cosmic');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const trigger = useRef<HTMLButtonElement>(null);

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

  const currentThemeObj = THEMES.find(t => t.id === activeTheme) || THEMES[0];

  return (
    <div
      ref={containerRef}
      onKeyDown={event => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }} className="relative inline-block text-left">
      {/* ── Top Navbar Theme Button (Sleek, tactile, premium pill) ── */}
      <button ref={trigger}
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
          }}
        />
        <span className="hidden sm:inline-block font-semibold leading-none text-slate-100">
          {currentThemeObj.shortName}
        </span>
        <span className="text-[10px] text-slate-400 opacity-70 leading-none transition-transform duration-200 group-aria-expanded:rotate-180">
          ▾
        </span>
      </button>

      {isOpen && (
        <div className="theme-picker" role="group" aria-label="Choose theme">
          {THEMES.map(theme => (
            <button
              key={theme.id}
              type="button"
              aria-pressed={theme.id === activeTheme}
              onClick={() => {
                setActiveTheme(theme.id);
                applyThemeGlobal(theme.id);
                setIsOpen(false);
                trigger.current?.focus();
              }}
            >
              <span className="theme-swatch" style={{
                background: `linear-gradient(135deg, ${theme.color}, ${theme.secondaryColor})`,
              }} />
              <span>{theme.name}</span>
              {theme.id === activeTheme && <span className="ml-auto" aria-hidden="true">&#10003;</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
