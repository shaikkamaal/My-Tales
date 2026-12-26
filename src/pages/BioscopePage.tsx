import { useCallback, useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { BioscopeBookIntro } from '../components/bioscope/BioscopeBookIntro';
import { BioscopeDashboard } from '../components/bioscope/BioscopeDashboard';
import '../components/bioscope/Bioscope.css';

const BIOSCOPE_SEEN_SESSION_KEY = 'my-tales:bioscope-intro-seen';

export function BioscopePage() {
  const { preferences, prefersReducedMotion, setBioscopeSoundEnabled } = useSettings();

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (prefersReducedMotion || preferences.bioscopeSkipIntro) return false;
    try {
      return window.sessionStorage.getItem(BIOSCOPE_SEEN_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleIntroComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(BIOSCOPE_SEEN_SESSION_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions.
    }
    setShowIntro(false);
  }, []);

  const handleReplayCover = useCallback(() => {
    if (prefersReducedMotion) return;
    setShowIntro(true);
  }, [prefersReducedMotion]);

  if (showIntro) {
    return (
      <BioscopeBookIntro
        soundEnabled={preferences.bioscopeSoundEnabled}
        onToggleSound={() => setBioscopeSoundEnabled(!preferences.bioscopeSoundEnabled)}
        onComplete={handleIntroComplete}
      />
    );
  }

  return <BioscopeDashboard onReplayCover={handleReplayCover} />;
}
