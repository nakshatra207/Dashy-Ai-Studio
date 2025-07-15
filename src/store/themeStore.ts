import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  
  // Dashboard specific
  dashboardBg: string;
  dashboardPanel: string;
  dashboardAccent: string;
  dashboardSuccess: string;
  dashboardWarning: string;
  dashboardInfo: string;
  dashboardError: string;
  
  // Chart colors
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  chart6: string;
  chart7: string;
  chart8: string;
  chart9: string;
  chart10: string;
}

export interface ThemeTypography {
  fontFamily: {
    sans: string;
    mono: string;
    display: string;
  };
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
    '5xl': string;
  };
  fontWeight: {
    light: string;
    normal: string;
    medium: string;
    semibold: string;
    bold: string;
    extrabold: string;
  };
  lineHeight: {
    tight: string;
    snug: string;
    normal: string;
    relaxed: string;
    loose: string;
  };
  letterSpacing: {
    tighter: string;
    tight: string;
    normal: string;
    wide: string;
    wider: string;
    widest: string;
  };
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  isDark: boolean;
}

interface ThemeState {
  currentTheme: string;
  isDark: boolean;
  colors: ThemeColors;
  typography: ThemeTypography;
  presets: ThemePreset[];
  customPresets: ThemePreset[];
  
  // Actions
  setTheme: (themeId: string) => void;
  toggleDarkMode: () => void;
  updateColors: (colors: Partial<ThemeColors>) => void;
  updateTypography: (typography: Partial<ThemeTypography>) => void;
  saveCustomPreset: (name: string, description: string) => void;
  deleteCustomPreset: (id: string) => void;
  resetToDefault: () => void;
  applyThemeToDOM: () => void;
}

// Default themes
const defaultDarkColors: ThemeColors = {
  primary: '262 83% 58%',
  secondary: '240 4.8% 15.9%',
  background: '240 10% 3.9%',
  foreground: '0 0% 98%',
  card: '240 10% 5.9%',
  cardForeground: '0 0% 98%',
  muted: '240 5.9% 10%',
  mutedForeground: '240 5% 64.9%',
  accent: '240 4.8% 15.9%',
  accentForeground: '0 0% 98%',
  destructive: '0 84.2% 60.2%',
  destructiveForeground: '0 0% 98%',
  border: '240 5.9% 20%',
  input: '240 5.9% 20%',
  ring: '262 83% 58%',
  
  dashboardBg: '240 10% 3.9%',
  dashboardPanel: '240 10% 5.9%',
  dashboardAccent: '262 83% 58%',
  dashboardSuccess: '142 76% 36%',
  dashboardWarning: '47 96% 53%',
  dashboardInfo: '199 89% 48%',
  dashboardError: '0 84.2% 60.2%',
  
  chart1: '199 89% 48%',
  chart2: '142 76% 36%',
  chart3: '47 96% 53%',
  chart4: '0 84.2% 60.2%',
  chart5: '262 83% 58%',
  chart6: '24 100% 50%',
  chart7: '300 76% 72%',
  chart8: '173 80% 40%',
  chart9: '43 74% 66%',
  chart10: '217 91% 60%'
};

const defaultLightColors: ThemeColors = {
  ...defaultDarkColors,
  background: '0 0% 100%',
  foreground: '240 10% 3.9%',
  card: '0 0% 100%',
  cardForeground: '240 10% 3.9%',
  secondary: '240 4.8% 95.9%',
  secondaryForeground: '240 5.9% 10%',
  muted: '240 4.8% 95.9%',
  mutedForeground: '240 3.8% 46.1%',
  accent: '240 4.8% 95.9%',
  accentForeground: '240 5.9% 10%',
  border: '240 5.9% 90%',
  input: '240 5.9% 90%',
  dashboardBg: '0 0% 100%',
  dashboardPanel: '0 0% 98%',
} as ThemeColors;

const defaultTypography: ThemeTypography = {
  fontFamily: {
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'JetBrains Mono, Fira Code, Consolas, monospace',
    display: 'Cal Sans, Inter, sans-serif'
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem'
  },
  fontWeight: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800'
  },
  lineHeight: {
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2'
  },
  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0em',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em'
  }
};

const defaultPresets: ThemePreset[] = [
  {
    id: 'dark-modern',
    name: 'Dark Modern',
    description: 'Sleek dark theme with purple accents',
    colors: defaultDarkColors,
    typography: defaultTypography,
    isDark: true
  },
  {
    id: 'light-clean',
    name: 'Light Clean',
    description: 'Clean light theme for bright environments',
    colors: defaultLightColors,
    typography: defaultTypography,
    isDark: false
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Cool blue tones with professional feel',
    colors: {
      ...defaultDarkColors,
      primary: '199 89% 48%',
      dashboardAccent: '199 89% 48%',
      ring: '199 89% 48%'
    },
    typography: defaultTypography,
    isDark: true
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    description: 'Nature-inspired green theme',
    colors: {
      ...defaultDarkColors,
      primary: '142 76% 36%',
      dashboardAccent: '142 76% 36%',
      ring: '142 76% 36%'
    },
    typography: defaultTypography,
    isDark: true
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    description: 'Warm orange theme for energy',
    colors: {
      ...defaultDarkColors,
      primary: '24 100% 50%',
      dashboardAccent: '24 100% 50%',
      ring: '24 100% 50%'
    },
    typography: defaultTypography,
    isDark: true
  }
];

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      currentTheme: 'dark-modern',
      isDark: true,
      colors: defaultDarkColors,
      typography: defaultTypography,
      presets: defaultPresets,
      customPresets: [],

      setTheme: (themeId: string) => {
        const allPresets = [...get().presets, ...get().customPresets];
        const preset = allPresets.find(p => p.id === themeId);
        if (preset) {
          set({
            currentTheme: themeId,
            isDark: preset.isDark,
            colors: preset.colors,
            typography: preset.typography
          });
          get().applyThemeToDOM();
        }
      },

      toggleDarkMode: () => {
        const { isDark, colors } = get();
        const newIsDark = !isDark;
        const newColors = newIsDark ? defaultDarkColors : defaultLightColors;
        
        set({
          isDark: newIsDark,
          colors: { ...colors, ...newColors }
        });
        get().applyThemeToDOM();
      },

      updateColors: (newColors: Partial<ThemeColors>) => {
        set((state) => ({
          colors: { ...state.colors, ...newColors }
        }));
        get().applyThemeToDOM();
      },

      updateTypography: (newTypography: Partial<ThemeTypography>) => {
        set((state) => ({
          typography: { ...state.typography, ...newTypography }
        }));
        get().applyThemeToDOM();
      },

      saveCustomPreset: (name: string, description: string) => {
        const { colors, typography, isDark } = get();
        const newPreset: ThemePreset = {
          id: `custom-${Date.now()}`,
          name,
          description,
          colors,
          typography,
          isDark
        };
        
        set((state) => ({
          customPresets: [...state.customPresets, newPreset]
        }));
      },

      deleteCustomPreset: (id: string) => {
        set((state) => ({
          customPresets: state.customPresets.filter(p => p.id !== id)
        }));
      },

      resetToDefault: () => {
        set({
          currentTheme: 'dark-modern',
          isDark: true,
          colors: defaultDarkColors,
          typography: defaultTypography
        });
        get().applyThemeToDOM();
      },

      applyThemeToDOM: () => {
        const { colors, typography } = get();
        const root = document.documentElement;
        
        // Apply colors
        Object.entries(colors).forEach(([key, value]) => {
          const cssVar = key.replace(/([A-Z])/g, '-$1').toLowerCase();
          root.style.setProperty(`--${cssVar}`, value);
        });
        
        // Apply typography
        root.style.setProperty('--font-family-sans', typography.fontFamily.sans);
        root.style.setProperty('--font-family-mono', typography.fontFamily.mono);
        root.style.setProperty('--font-family-display', typography.fontFamily.display);
        
        Object.entries(typography.fontSize).forEach(([key, value]) => {
          root.style.setProperty(`--text-${key}`, value);
        });
        
        Object.entries(typography.fontWeight).forEach(([key, value]) => {
          root.style.setProperty(`--font-${key}`, value);
        });
        
        Object.entries(typography.lineHeight).forEach(([key, value]) => {
          root.style.setProperty(`--leading-${key}`, value);
        });
        
        Object.entries(typography.letterSpacing).forEach(([key, value]) => {
          root.style.setProperty(`--tracking-${key}`, value);
        });
      }
    }),
    {
      name: 'dashboard-theme-store',
      version: 1
    }
  )
);

// Auto-apply theme on store initialization
if (typeof window !== 'undefined') {
  const store = useThemeStore.getState();
  store.applyThemeToDOM();
}