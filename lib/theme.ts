/** Shared category accent colors — used by sidebar and section headers. */
export const CATEGORY_ACCENTS: Record<string, string> = {
  'Movies & Shows': '#8b5cf6',
  Anime: '#3b82f6',
  Manga: '#f59e0b',
  'Live TV & Sports': '#10b981',
  Paid: '#f43f5e',
  Apps: '#06b6d4',
  Download: '#10b981',
  DOWNLOAD: '#10b981',
  Games: '#f97316',
  GAMES: '#f97316',
};

export function categoryAccent(name: string): string {
  if (!name) return '#3b82f6';
  return CATEGORY_ACCENTS[name] ||
    CATEGORY_ACCENTS[Object.keys(CATEGORY_ACCENTS).find(k => k.toLowerCase() === name.toLowerCase()) || ''] ||
    '#3b82f6';
}

export interface ThemeOption {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  secondaryColor: string;
  bgRgb: [number, number, number];
  accentRgb: [number, number, number];
  accent2Rgb: [number, number, number];
  vars: Record<string, string>;
  desc: string;
}

export const DEFAULT_THEME_ID = 'cosmic';

export const THEMES: ThemeOption[] = [
  {
    id: 'cosmic',
    name: 'Cosmic Violet',
    shortName: 'Cosmic',
    icon: '✦',
    color: '#a78bfa',
    secondaryColor: '#818cf8',
    bgRgb: [0.018, 0.018, 0.025],
    accentRgb: [0.655, 0.545, 0.98],
    accent2Rgb: [0.505, 0.549, 0.972],
    vars: {
      '--bg-base': '#050507',
      '--bg-surface': '#0a0a0e',
      '--bg-card': '#000000',
      '--bg-card-hover': '#050505',
      '--border': 'rgba(255, 255, 255, 0.08)',
      '--border-accent': 'rgba(167, 139, 250, 0.65)',
      '--primary': '#a78bfa',
      '--secondary': '#818cf8',
      '--text-primary': '#f8fafc',
      '--text-secondary': '#cbd5e1',
      '--text-muted': '#64748b',
      '--text-accent': '#a78bfa',
      '--glow': 'rgba(167, 139, 250, 0.32)',
      '--gradient': 'linear-gradient(135deg, #a78bfa, #818cf8)',
      '--gradient-text': 'linear-gradient(90deg, #c4b5fd 0%, #a78bfa 50%, #818cf8 100%)',
    },
    desc: 'Royal Violet & Serene Night (Default)',
  },
  {
    id: 'ocean',
    name: 'Midnight Ocean',
    shortName: 'Ocean',
    icon: '🌊',
    color: '#38bdf8',
    secondaryColor: '#3b82f6',
    bgRgb: [0.015, 0.047, 0.094],
    accentRgb: [0.219, 0.741, 0.972],
    accent2Rgb: [0.231, 0.509, 0.964],
    vars: {
      '--bg-base': '#040c18',
      '--bg-surface': '#08172e',
      '--bg-card': '#000000',
      '--bg-card-hover': '#050505',
      '--border': 'rgba(56, 189, 248, 0.18)',
      '--border-accent': 'rgba(59, 130, 246, 0.75)',
      '--primary': '#38bdf8',
      '--secondary': '#3b82f6',
      '--text-primary': '#f0f9ff',
      '--text-secondary': '#93c5fd',
      '--text-muted': '#475569',
      '--text-accent': '#38bdf8',
      '--glow': 'rgba(56, 189, 248, 0.30)',
      '--gradient': 'linear-gradient(135deg, #38bdf8, #3b82f6)',
      '--gradient-text': 'linear-gradient(90deg, #38bdf8 0%, #60a5fa 50%, #818cf8 100%)',
    },
    desc: 'Deep Sapphire & Calming Waves',
  },
  {
    id: 'emerald',
    name: 'Emerald Zen',
    shortName: 'Zen',
    icon: '🌿',
    color: '#34d399',
    secondaryColor: '#10b981',
    bgRgb: [0.011, 0.070, 0.047],
    accentRgb: [0.203, 0.827, 0.600],
    accent2Rgb: [0.062, 0.725, 0.505],
    vars: {
      '--bg-base': '#03120c',
      '--bg-surface': '#061e14',
      '--bg-card': '#000000',
      '--bg-card-hover': '#050505',
      '--border': 'rgba(16, 185, 129, 0.18)',
      '--border-accent': 'rgba(52, 211, 153, 0.75)',
      '--primary': '#34d399',
      '--secondary': '#10b981',
      '--text-primary': '#ecfdf5',
      '--text-secondary': '#a7f3d0',
      '--text-muted': '#47695c',
      '--text-accent': '#34d399',
      '--glow': 'rgba(52, 211, 153, 0.30)',
      '--gradient': 'linear-gradient(135deg, #34d399, #10b981)',
      '--gradient-text': 'linear-gradient(90deg, #6ee7b7 0%, #34d399 50%, #10b981 100%)',
    },
    desc: 'Soothing Sage & Serene Jade',
  },
  {
    id: 'mocha',
    name: 'Warm Mocha',
    shortName: 'Mocha',
    icon: '☕',
    color: '#d4a373',
    secondaryColor: '#a6805b',
    bgRgb: [0.065, 0.048, 0.035],
    accentRgb: [0.831, 0.639, 0.451],
    accent2Rgb: [0.651, 0.502, 0.357],
    vars: {
      '--bg-base': '#120d0a',
      '--bg-surface': '#1b140f',
      '--bg-card': '#000000',
      '--bg-card-hover': '#050505',
      '--border': 'rgba(212, 163, 115, 0.18)',
      '--border-accent': 'rgba(166, 128, 91, 0.75)',
      '--primary': '#d4a373',
      '--secondary': '#a6805b',
      '--text-primary': '#faf6f0',
      '--text-secondary': '#e6ccb2',
      '--text-muted': '#7a6552',
      '--text-accent': '#d4a373',
      '--glow': 'rgba(212, 163, 115, 0.28)',
      '--gradient': 'linear-gradient(135deg, #d4a373, #a6805b)',
      '--gradient-text': 'linear-gradient(90deg, #ede0d4 0%, #d4a373 50%, #a6805b 100%)',
    },
    desc: 'Velvet Espresso & Soft Amber',
  },
  {
    id: 'stealth',
    name: 'Stealth Onyx',
    shortName: 'Stealth',
    icon: '🖤',
    color: '#e2e8f0',
    secondaryColor: '#94a3b8',
    bgRgb: [0.012, 0.012, 0.016],
    accentRgb: [0.886, 0.910, 0.941],
    accent2Rgb: [0.580, 0.639, 0.722],
    vars: {
      '--bg-base': '#040405',
      '--bg-surface': '#08080a',
      '--bg-card': '#000000',
      '--bg-card-hover': '#050505',
      '--border': 'rgba(255, 255, 255, 0.09)',
      '--border-accent': 'rgba(226, 232, 240, 0.7)',
      '--primary': '#e2e8f0',
      '--secondary': '#94a3b8',
      '--text-primary': '#ffffff',
      '--text-secondary': '#cbd5e1',
      '--text-muted': '#64748b',
      '--text-accent': '#e2e8f0',
      '--glow': 'rgba(226, 232, 240, 0.16)',
      '--gradient': 'linear-gradient(135deg, #f8fafc, #94a3b8)',
      '--gradient-text': 'linear-gradient(90deg, #ffffff 0%, #cbd5e1 50%, #94a3b8 100%)',
    },
    desc: 'Pure Matte Black & Frosted Slate',
  },
];

export function applyThemeGlobal(themeId: string) {
  if (typeof document === 'undefined') return;
  const theme = THEMES.find(t => t.id === themeId) || THEMES[0];

  try {
    document.documentElement.setAttribute('data-theme', theme.id);
    if (document.body) {
      document.body.setAttribute('data-theme', theme.id);
      document.body.style.backgroundColor = theme.vars['--bg-base'] || '#0a0a12';
    }

    // Set inline CSS variables for instant 0ms guarantee
    const root = document.documentElement;
    if (theme.vars) {
      for (const [key, value] of Object.entries(theme.vars)) {
        root.style.setProperty(key, value);
      }
    }

    localStorage.setItem('allSiteHub_theme', theme.id);
    window.dispatchEvent(new CustomEvent('allSiteHub_theme_changed', { detail: theme.id }));
  } catch {
    // ignore
  }
}
