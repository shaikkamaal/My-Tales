import { useEffect } from 'react';
import { BookOpen, Clapperboard, Crown, Flame, Flower2, Moon } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { THEME_MAP, type StoryThemeId } from '../../config/themes';
import './ThemeTransitionOverlay.css';

function ThemeEmblem({ themeId }: { themeId: StoryThemeId }) {
  const props = { size: 28, strokeWidth: 1.5, 'aria-hidden': true as const };
  switch (themeId) {
    case 'medieval-chronicles':
      return <Crown {...props} />;
    case 'love-memories':
      return <Flower2 {...props} />;
    case 'dark-fantasy':
      return <Moon {...props} />;
    case 'vintage-cinema':
      return <Clapperboard {...props} />;
    case 'classic-writer':
      return <BookOpen {...props} />;
    case 'dark-cinematic':
    default:
      return <Flame {...props} />;
  }
}

/**
 * Lightweight, non-blocking theme transition veil (~1.15s) that gives each
 * story theme its own atmospheric signature. Click or press Escape to skip
 * immediately; automatically disabled under prefers-reduced-motion.
 */
export function ThemeTransitionOverlay() {
  const { activeThemeTransition, clearThemeTransition } = useSettings();

  useEffect(() => {
    if (!activeThemeTransition) return;
    const timer = window.setTimeout(clearThemeTransition, 1150);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') clearThemeTransition();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeThemeTransition, clearThemeTransition]);

  if (!activeThemeTransition) return null;

  const theme = THEME_MAP[activeThemeTransition.themeId];

  return (
    <div
      key={activeThemeTransition.nonce}
      className={`theme-veil theme-veil--${theme.id}`}
      role="status"
      aria-live="polite"
      onClick={clearThemeTransition}
      title="Click to dismiss"
    >
      {theme.id === 'love-memories' && (
        <div className="theme-veil__petals" aria-hidden="true">
          <span className="petal petal--1" />
          <span className="petal petal--2" />
          <span className="petal petal--3" />
          <span className="petal petal--4" />
          <span className="petal petal--5" />
        </div>
      )}

      {theme.id === 'vintage-cinema' && (
        <div className="theme-veil__film-frame" aria-hidden="true" />
      )}

      <div className="theme-veil__card">
        <span className="theme-veil__emblem">
          <ThemeEmblem themeId={theme.id} />
        </span>
        <h2 className="theme-veil__name">{theme.name}</h2>
        <p className="theme-veil__label">{theme.transitionLabel}</p>
      </div>
    </div>
  );
}
