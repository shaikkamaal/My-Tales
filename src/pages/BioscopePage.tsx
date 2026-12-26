import { useCallback, useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { BioscopeBookIntro } from '../components/bioscope/BioscopeBookIntro';
import { BioscopeDashboard } from '../components/bioscope/BioscopeDashboard';
import '../components/bioscope/Bioscope.css';

export function BioscopePage() {
  const { preferences, prefersReducedMotion } = useSettings();

  // Play the Bioscope emblem-reel → book-stick → book-opening sequence every time
  // the user enters Bioscope Edition (unless skipped via Settings or Reduced Motion).
  const [showIntro, setShowIntro] = useState<boolean>(
    () => !prefersReducedMotion && !preferences.bioscopeSkipIntro
  );

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleReplayCover = useCallback(() => {
    if (prefersReducedMotion) return;
    setShowIntro(true);
  }, [prefersReducedMotion]);

  if (showIntro) {
    return <BioscopeBookIntro onComplete={handleIntroComplete} />;
  }

  return <BioscopeDashboard onReplayCover={handleReplayCover} />;
}
