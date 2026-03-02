import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

export interface ThemeValues {
  '--background': string;
  '--foreground': string;
  '--card': string;
  '--card-foreground': string;
  '--popover': string;
  '--popover-foreground': string;
  '--primary': string;
  '--primary-foreground': string;
  '--secondary': string;
  '--secondary-foreground': string;
  '--muted': string;
  '--muted-foreground': string;
  '--accent': string;
  '--accent-foreground': string;
  '--destructive': string;
  '--destructive-foreground': string;
  '--border': string;
  '--input': string;
  '--ring': string;
  // Semantic tokens
  '--bg-primary': string;
  '--bg-section': string;
  '--bg-surface': string;
  '--bg-card': string;
  '--bg-input': string;
  '--bg-secondary': string;
  '--bg-overlay': string;
  '--bg-soft-card': string;
  '--clay': string;
  '--clay-dark': string;
  '--clay-light': string;
  '--clay-subtle': string;
  '--clay-border': string;
  '--clay-border-strong': string;
  '--ink-dark': string;
  '--text-primary': string;
  '--text-secondary': string;
  '--text-muted': string;
  '--text-on-clay': string;
  '--border-default': string;
  '--success': string;
  '--success-text': string;
  '--error': string;
  '--error-text': string;
  '--shadow-card': string;
  '--shadow-card-hover': string;
  '--shadow-modal': string;
  '--shadow-sm': string;
}

export interface ThemePreset {
  id: string;
  name: string;
  values: ThemeValues;
}

const DEFAULT_THEME: ThemeValues = {
  '--background': '30 22% 92%',
  '--foreground': '16 42% 13%',
  '--card': '0 0% 100%',
  '--card-foreground': '16 42% 13%',
  '--popover': '0 0% 100%',
  '--popover-foreground': '16 42% 13%',
  '--primary': '24 40% 40%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '26 22% 67%',
  '--secondary-foreground': '16 42% 13%',
  '--muted': '30 18% 88%',
  '--muted-foreground': '18 12% 42%',
  '--accent': '24 40% 40%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 50% 88%',
  '--destructive-foreground': '0 50% 40%',
  '--border': '28 16% 82%',
  '--input': '30 18% 88%',
  '--ring': '24 40% 40%',
  '--bg-primary': '#F2E8DC',
  '--bg-section': '#E8D9C8',
  '--bg-surface': '#FFFFFF',
  '--bg-card': '#FFFFFF',
  '--bg-input': '#F2E8DC',
  '--bg-secondary': '#E8D9C8',
  '--bg-overlay': 'rgba(242,232,220,0.94)',
  '--bg-soft-card': '#EFE3D6',
  '--clay': '#A47148',
  '--clay-dark': '#2F211A',
  '--clay-light': '#C6A78F',
  '--clay-subtle': 'rgba(164,113,72,0.08)',
  '--clay-border': 'rgba(164,113,72,0.15)',
  '--clay-border-strong': 'rgba(164,113,72,0.30)',
  '--ink-dark': '#2F211A',
  '--text-primary': '#2F211A',
  '--text-secondary': '#6C5A50',
  '--text-muted': '#9B8A7E',
  '--text-on-clay': '#F2E8DC',
  '--border-default': '#DDD1C6',
  '--success': '#D8E8CF',
  '--success-text': '#3D6A2D',
  '--error': '#F4C7C7',
  '--error-text': '#C0392B',
  '--shadow-card': '0 4px 24px rgba(47,33,26,0.05)',
  '--shadow-card-hover': '0 8px 32px rgba(47,33,26,0.09)',
  '--shadow-modal': '0 20px 60px rgba(47,33,26,0.12)',
  '--shadow-sm': '0 2px 8px rgba(47,33,26,0.03)',
};

const DARK_THEME: ThemeValues = {
  '--background': '0 0% 7%',
  '--foreground': '30 15% 88%',
  '--card': '0 0% 11%',
  '--card-foreground': '30 15% 88%',
  '--popover': '0 0% 11%',
  '--popover-foreground': '30 15% 88%',
  '--primary': '24 50% 50%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '24 15% 25%',
  '--secondary-foreground': '30 15% 88%',
  '--muted': '0 0% 15%',
  '--muted-foreground': '30 10% 55%',
  '--accent': '24 50% 50%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 50% 20%',
  '--destructive-foreground': '0 50% 70%',
  '--border': '0 0% 18%',
  '--input': '0 0% 15%',
  '--ring': '24 50% 50%',
  '--bg-primary': '#121212',
  '--bg-section': '#1A1A1A',
  '--bg-surface': '#1C1C1C',
  '--bg-card': '#1C1C1C',
  '--bg-input': '#1A1A1A',
  '--bg-secondary': '#1A1A1A',
  '--bg-overlay': 'rgba(18,18,18,0.95)',
  '--bg-soft-card': '#222222',
  '--clay': '#D4915A',
  '--clay-dark': '#E8D5C4',
  '--clay-light': '#B07A50',
  '--clay-subtle': 'rgba(212,145,90,0.10)',
  '--clay-border': 'rgba(212,145,90,0.20)',
  '--clay-border-strong': 'rgba(212,145,90,0.35)',
  '--ink-dark': '#E8D5C4',
  '--text-primary': '#E8D5C4',
  '--text-secondary': '#A89585',
  '--text-muted': '#7A6B60',
  '--text-on-clay': '#121212',
  '--border-default': '#2A2A2A',
  '--success': '#1A2E15',
  '--success-text': '#7BC066',
  '--error': '#2E1515',
  '--error-text': '#E07070',
  '--shadow-card': '0 4px 24px rgba(0,0,0,0.25)',
  '--shadow-card-hover': '0 8px 32px rgba(0,0,0,0.35)',
  '--shadow-modal': '0 20px 60px rgba(0,0,0,0.45)',
  '--shadow-sm': '0 2px 8px rgba(0,0,0,0.15)',
};

export const THEME_PRESETS: ThemePreset[] = [
  { id: 'default', name: 'Default', values: DEFAULT_THEME },
  { id: 'dark', name: 'Black', values: DARK_THEME },
];

interface ThemeContextType {
  activeThemeId: string;
  setTheme: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  activeThemeId: 'default',
  setTheme: () => {},
});

function applyTheme(values: ThemeValues) {
  const root = document.documentElement;
  Object.entries(values).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  // Also update body background for semantic --bg-primary
  document.body.style.background = values['--bg-primary'];
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    try {
      return localStorage.getItem('lumiere-theme') || 'default';
    } catch {
      return 'default';
    }
  });

  const setTheme = useCallback((id: string) => {
    const preset = THEME_PRESETS.find(p => p.id === id);
    if (preset) {
      applyTheme(preset.values);
      setActiveThemeId(id);
      try {
        localStorage.setItem('lumiere-theme', id);
      } catch {}
    }
  }, []);

  useEffect(() => {
    const preset = THEME_PRESETS.find(p => p.id === activeThemeId);
    if (preset) {
      applyTheme(preset.values);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ activeThemeId, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
