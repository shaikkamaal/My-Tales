import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { THEME_MAP, type StoryThemeId } from '../config/themes';

const PREFERENCES_STORAGE_KEY = 'my-tales:preferences:v1';

export type AppAppearance = 'light' | 'dark';

export interface AppPreferences {
  /** Independent application appearance (defaults to clean, neutral light mode). */
  appearance: AppAppearance;
  /** Controls whether the Fire-Dragon "MY TALES" brand reveal plays on initial launch. */
  showOpeningReveal: boolean;
  /** Controls whether theme-specific transitions play when applying/entering a themed story. */
  showThemeTransitions: boolean;
  /** Reduces/hides decorative theme watermarks for distraction-free drafting. */
  cleanWritingMode: boolean;
  /** Optional creative watermark & accent atmosphere (independent of per-document themes). */
  globalTheme: StoryThemeId;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  appearance: 'light',
  showOpeningReveal: true,
  showThemeTransitions: true,
  cleanWritingMode: false,
  globalTheme: 'classic-writer',
};

function readStoredPreferences(): AppPreferences {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    const validAppearance: AppAppearance =
      parsed.appearance === 'dark' || parsed.appearance === 'light'
        ? parsed.appearance
        : DEFAULT_PREFERENCES.appearance;
    const validTheme: StoryThemeId =
      parsed.globalTheme && parsed.globalTheme in THEME_MAP
        ? parsed.globalTheme
        : DEFAULT_PREFERENCES.globalTheme;
    return {
      appearance: validAppearance,
      showOpeningReveal:
        typeof parsed.showOpeningReveal === 'boolean'
          ? parsed.showOpeningReveal
          : DEFAULT_PREFERENCES.showOpeningReveal,
      showThemeTransitions:
        typeof parsed.showThemeTransitions === 'boolean'
          ? parsed.showThemeTransitions
          : DEFAULT_PREFERENCES.showThemeTransitions,
      cleanWritingMode:
        typeof parsed.cleanWritingMode === 'boolean'
          ? parsed.cleanWritingMode
          : DEFAULT_PREFERENCES.cleanWritingMode,
      globalTheme: validTheme,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export interface ThemeTransitionRequest {
  themeId: StoryThemeId;
  nonce: number;
}

interface SettingsContextValue {
  preferences: AppPreferences;
  prefersReducedMotion: boolean;
  setAppearance: (appearance: AppAppearance) => void;
  toggleAppearance: () => void;
  setShowOpeningReveal: (enabled: boolean) => void;
  setShowThemeTransitions: (enabled: boolean) => void;
  setCleanWritingMode: (enabled: boolean) => void;
  setGlobalTheme: (themeId: StoryThemeId) => void;
  replayIntroNonce: number;
  triggerIntroReplay: () => void;
  activeThemeTransition: ThemeTransitionRequest | null;
  triggerThemeTransition: (themeId: StoryThemeId) => void;
  clearThemeTransition: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<AppPreferences>(readStoredPreferences);
  const [replayIntroNonce, setReplayIntroNonce] = useState(0);
  const [activeThemeTransition, setActiveThemeTransition] =
    useState<ThemeTransitionRequest | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Apply independent application appearance & workspace theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-appearance', preferences.appearance);
    document.documentElement.setAttribute('data-theme', preferences.globalTheme);
    document.documentElement.style.colorScheme = preferences.appearance;
  }, [preferences.appearance, preferences.globalTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota or private-mode write errors for simple preferences.
    }
  }, [preferences]);

  const setAppearance = useCallback((appearance: AppAppearance) => {
    setPreferences((prev) => ({ ...prev, appearance }));
  }, []);

  const toggleAppearance = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      appearance: prev.appearance === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const setShowOpeningReveal = useCallback((enabled: boolean) => {
    setPreferences((prev) => ({ ...prev, showOpeningReveal: enabled }));
  }, []);

  const setShowThemeTransitions = useCallback((enabled: boolean) => {
    setPreferences((prev) => ({ ...prev, showThemeTransitions: enabled }));
  }, []);

  const setCleanWritingMode = useCallback((enabled: boolean) => {
    setPreferences((prev) => ({ ...prev, cleanWritingMode: enabled }));
  }, []);

  const triggerThemeTransition = useCallback(
    (themeId: StoryThemeId) => {
      if (!preferences.showThemeTransitions || prefersReducedMotion) return;
      setActiveThemeTransition((prev) => ({ themeId, nonce: (prev?.nonce ?? 0) + 1 }));
    },
    [preferences.showThemeTransitions, prefersReducedMotion]
  );

  const clearThemeTransition = useCallback(() => {
    setActiveThemeTransition(null);
  }, []);

  const setGlobalTheme = useCallback(
    (themeId: StoryThemeId) => {
      setPreferences((prev) => ({ ...prev, globalTheme: themeId }));
      triggerThemeTransition(themeId);
    },
    [triggerThemeTransition]
  );

  const triggerIntroReplay = useCallback(() => {
    setReplayIntroNonce((n) => n + 1);
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      preferences,
      prefersReducedMotion,
      setAppearance,
      toggleAppearance,
      setShowOpeningReveal,
      setShowThemeTransitions,
      setCleanWritingMode,
      setGlobalTheme,
      replayIntroNonce,
      triggerIntroReplay,
      activeThemeTransition,
      triggerThemeTransition,
      clearThemeTransition,
    }),
    [
      preferences,
      prefersReducedMotion,
      setAppearance,
      toggleAppearance,
      setShowOpeningReveal,
      setShowThemeTransitions,
      setCleanWritingMode,
      setGlobalTheme,
      replayIntroNonce,
      triggerIntroReplay,
      activeThemeTransition,
      triggerThemeTransition,
      clearThemeTransition,
    ]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
