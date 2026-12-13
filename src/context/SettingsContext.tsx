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

export interface AppPreferences {
  /** Controls whether the Fire-Dragon "MY TALES" brand reveal plays on initial launch. */
  showOpeningReveal: boolean;
  /** Controls whether theme-specific transitions play when applying/entering a themed story. */
  showThemeTransitions: boolean;
  /** Reduces/hides decorative theme watermarks for distraction-free drafting. */
  cleanWritingMode: boolean;
  /** Workspace-wide theme (defaults to dark-cinematic). */
  globalTheme: StoryThemeId;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  showOpeningReveal: true,
  showThemeTransitions: true,
  cleanWritingMode: false,
  globalTheme: 'dark-cinematic',
};

function readStoredPreferences(): AppPreferences {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    const validTheme: StoryThemeId =
      parsed.globalTheme && parsed.globalTheme in THEME_MAP
        ? parsed.globalTheme
        : DEFAULT_PREFERENCES.globalTheme;
    return {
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

  // Apply global theme to <html data-theme="...">
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', preferences.globalTheme);
  }, [preferences.globalTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota or private-mode write errors for simple preferences.
    }
  }, [preferences]);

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
