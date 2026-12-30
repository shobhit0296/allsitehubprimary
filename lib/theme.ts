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

function colorChannels(hex: string): [number, number, number] {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

function premiumTheme(
  id: string, name: string, shortName: string, color: string, secondaryColor: string,
  base: string, surface: string, text: string, muted: string, desc: string,
): ThemeOption {
  const rgb = colorChannels(color);
  const rgb2 = colorChannels(secondaryColor);
  const normalized = (channels: [number, number, number]) =>
    channels.map(channel => channel / 255) as [number, number, number];
  return {
    id, name, shortName, icon: '✦', color, secondaryColor, desc,
    bgRgb: normalized(colorChannels(base)),
    accentRgb: normalized(rgb),
    accent2Rgb: normalized(rgb2),
    vars: {
      '--bg-base': base,
      '--bg-surface': surface,
      '--bg-card': 'rgba(0, 0, 0, 0.45)',
      '--bg-card-hover': surface,
      '--border': `rgba(${rgb.join(', ')}, 0.18)`,
      '--border-accent': `rgba(${rgb.join(', ')}, 0.65)`,
      '--primary': color,
      '--secondary': secondaryColor,
      '--text-primary': text,
      '--text-secondary': '#d5d8e2',
      '--text-muted': muted,
      '--text-accent': color,
      '--glow': `rgba(${rgb.join(', ')}, 0.28)`,
      '--gradient': `linear-gradient(135deg, ${color}, ${secondaryColor})`,
      '--gradient-text': `linear-gradient(90deg, ${text} 0%, ${color} 50%, ${secondaryColor} 100%)`,
    },
  };
}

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
  premiumTheme('golden', 'Imperial Gold', 'Golden', '#e9bd69', '#b78336',
    '#100c06', '#20170b', '#fff3d6', '#a08c6b', 'Champagne Gold & Dark Bronze'),
  premiumTheme('violet', 'Amethyst Violet', 'Violet', '#c084fc', '#9333ea',
    '#100719', '#20102e', '#f6eaff', '#a389b5', 'Amethyst Silk & Deep Purple'),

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
