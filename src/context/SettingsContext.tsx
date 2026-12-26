import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

const PREFERENCES_STORAGE_KEY = 'my-tales:preferences:v1';

export type AppAppearance = 'light' | 'dark';

export interface AppPreferences {
  /** Standard My Tales appearance (defaults to clean neutral Light Mode). */
  appearance: AppAppearance;
  /** Optional Fire-Dragon brand reveal on initial launch (disabled by default in V4 for instant launch). */
  showOpeningReveal: boolean;
  /** Enables subtle synthesized page-turning sound effects inside Bioscope Edition. */
  bioscopeSoundEnabled: boolean;
  /** Skips the automatic Bioscope cover-opening animation on entry when enabled. */
  bioscopeSkipIntro: boolean;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  appearance: 'light',
  showOpeningReveal: false,
  bioscopeSoundEnabled: true,
  bioscopeSkipIntro: false,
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
    return {
      appearance: validAppearance,
      showOpeningReveal:
        typeof parsed.showOpeningReveal === 'boolean'
          ? parsed.showOpeningReveal
          : DEFAULT_PREFERENCES.showOpeningReveal,
      bioscopeSoundEnabled:
        typeof parsed.bioscopeSoundEnabled === 'boolean'
          ? parsed.bioscopeSoundEnabled
          : DEFAULT_PREFERENCES.bioscopeSoundEnabled,
      bioscopeSkipIntro:
        typeof parsed.bioscopeSkipIntro === 'boolean'
          ? parsed.bioscopeSkipIntro
          : DEFAULT_PREFERENCES.bioscopeSkipIntro,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

interface SettingsContextValue {
  preferences: AppPreferences;
  prefersReducedMotion: boolean;
  setAppearance: (appearance: AppAppearance) => void;
  toggleAppearance: () => void;
  setShowOpeningReveal: (enabled: boolean) => void;
  setBioscopeSoundEnabled: (enabled: boolean) => void;
  setBioscopeSkipIntro: (enabled: boolean) => void;
  replayIntroNonce: number;
  triggerIntroReplay: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<AppPreferences>(readStoredPreferences);
  const [replayIntroNonce, setReplayIntroNonce] = useState(0);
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

  // Apply clean neutral Light / Dark appearance to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-appearance', preferences.appearance);
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.colorScheme = preferences.appearance;
  }, [preferences.appearance]);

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

  const setBioscopeSoundEnabled = useCallback((enabled: boolean) => {
    setPreferences((prev) => ({ ...prev, bioscopeSoundEnabled: enabled }));
  }, []);

  const setBioscopeSkipIntro = useCallback((enabled: boolean) => {
    setPreferences((prev) => ({ ...prev, bioscopeSkipIntro: enabled }));
  }, []);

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
      setBioscopeSoundEnabled,
      setBioscopeSkipIntro,
      replayIntroNonce,
      triggerIntroReplay,
    }),
    [
      preferences,
      prefersReducedMotion,
      setAppearance,
      toggleAppearance,
      setShowOpeningReveal,
      setBioscopeSoundEnabled,
      setBioscopeSkipIntro,
      replayIntroNonce,
      triggerIntroReplay,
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
