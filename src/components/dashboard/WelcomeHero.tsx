import { Flame, Plus, Sparkles } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useLibrary } from '../../context/LibraryContext';
import { useScreenplays } from '../../context/ScreenplayContext';

function getLiteraryGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Morning light on an unwritten page';
  if (hour >= 12 && hour < 17) return 'A quiet afternoon for shaping worlds';
  if (hour >= 17 && hour < 21) return 'Dusk settles — the hour stories awaken';
  return 'The midnight lamp is lit for your thoughts';
}

export function WelcomeHero() {
  const { triggerIntroReplay } = useSettings();
  const { entries, openQuickCapture } = useLibrary();
  const { screenplays } = useScreenplays();
  const greeting = getLiteraryGreeting();

  return (
    <section className="welcome-hero animate-enter" aria-labelledby="welcome-heading">
      <div className="welcome-hero__eyebrow">
        <Sparkles size={14} aria-hidden="true" />
        <span>{greeting}</span>
      </div>

      <h1 id="welcome-heading" className="welcome-hero__title">
        Welcome to <span className="welcome-hero__brand">My Tales</span>
      </h1>

      <p className="welcome-hero__lead">
        Every thought deserves a place. Whether it begins as a single line of dialogue, a fleeting
        memory, or the seed of an entire kingdom — this is your private sanctuary to let imagination
        take form.
      </p>

      <div className="welcome-hero__footer">
        <div className="welcome-hero__status">
          <span className="welcome-hero__status-dot" aria-hidden="true" />
          <span>
            Version 1.5 — Creative Connections Active ({entries.length}{' '}
            {entries.length === 1 ? 'work' : 'works'} · {screenplays.length}{' '}
            {screenplays.length === 1 ? 'script' : 'scripts'})
          </span>
        </div>

        <div className="welcome-hero__actions">
          <button
            type="button"
            className="welcome-hero__capture"
            onClick={() => openQuickCapture('idea')}
          >
            <Plus size={15} aria-hidden="true" />
            <span>Quick Capture</span>
          </button>

          <button
            type="button"
            className="welcome-hero__replay"
            onClick={triggerIntroReplay}
          >
            <Flame size={15} aria-hidden="true" />
            <span>Replay Brand Reveal</span>
          </button>
        </div>
      </div>
    </section>
  );
}
