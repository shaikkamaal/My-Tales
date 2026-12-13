import { Flame, ShieldCheck, Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { THEME_MAP } from '../config/themes';
import './SettingsPage.css';

export function SettingsPage() {
  const {
    preferences,
    prefersReducedMotion,
    setShowOpeningReveal,
    setShowThemeTransitions,
    setCleanWritingMode,
    triggerIntroReplay,
  } = useSettings();
  const activeTheme = THEME_MAP[preferences.globalTheme];

  return (
    <div className="settings-page animate-enter">
      <header className="settings-page__header">
        <h1 className="settings-page__title">Sanctuary Settings</h1>
        <p className="settings-page__subtitle">
          Personalize your opening experience and review your Version 1.0 foundation configuration.
        </p>
      </header>

      <section className="settings-card" aria-labelledby="opening-exp-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <Flame size={18} />
          </span>
          <div>
            <h2 id="opening-exp-heading" className="settings-card__title">
              Opening Brand Reveal
            </h2>
            <p className="settings-card__desc">
              Control the lightweight Fire-Dragon “MY TALES” brand reveal when opening a new
              session.
            </p>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row__info">
            <span id="toggle-opening-reveal-label" className="settings-row__label">
              Play Fire-Dragon reveal on launch
            </span>
            <p className="settings-row__hint">
              Plays once per session on initial startup and never interrupts in-app navigation.
            </p>
          </div>

          <button
            id="toggle-opening-reveal"
            type="button"
            role="switch"
            aria-checked={preferences.showOpeningReveal}
            aria-labelledby="toggle-opening-reveal-label"
            className={`toggle-switch ${
              preferences.showOpeningReveal ? 'toggle-switch--on' : ''
            }`}
            onClick={() => setShowOpeningReveal(!preferences.showOpeningReveal)}
          >
            <span className="toggle-switch__thumb" />
          </button>
        </div>

        <div className="settings-row settings-row--divider">
          <div className="settings-row__info">
            <span className="settings-row__label">Preview Opening Reveal</span>
            <p className="settings-row__hint">
              Watch the Fire-Dragon “MY TALES” reveal at any time (press Escape or click Skip to
              exit).
            </p>
          </div>

          <button type="button" className="settings-action-btn" onClick={triggerIntroReplay}>
            <Flame size={15} aria-hidden="true" />
            <span>Replay Reveal</span>
          </button>
        </div>
      </section>

      <section className="settings-card" aria-labelledby="a11y-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <div>
            <h2 id="a11y-heading" className="settings-card__title">
              Accessibility & Atmosphere
            </h2>
            <p className="settings-card__desc">
              My Tales honors your operating system’s motion preferences automatically.
            </p>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row__info">
            <span id="toggle-theme-transitions-label" className="settings-row__label">
              Play theme transition animations
            </span>
            <p className="settings-row__hint">
              Shows a brief atmospheric veil (petals, parchment, sepia film) when switching themes.
              Always skipped when system Reduced Motion is active.
            </p>
          </div>

          <button
            id="toggle-theme-transitions"
            type="button"
            role="switch"
            aria-checked={preferences.showThemeTransitions}
            aria-labelledby="toggle-theme-transitions-label"
            className={`toggle-switch ${
              preferences.showThemeTransitions ? 'toggle-switch--on' : ''
            }`}
            onClick={() => setShowThemeTransitions(!preferences.showThemeTransitions)}
          >
            <span className="toggle-switch__thumb" />
          </button>
        </div>

        <div className="settings-row settings-row--divider">
          <div className="settings-row__info">
            <span id="toggle-clean-mode-label" className="settings-row__label">
              Clean Writing Mode (Hide decorative watermarks)
            </span>
            <p className="settings-row__hint">
              Reduces visual ornamentation and hides background watermarks while keeping your chosen
              theme colors and typography active.
            </p>
          </div>

          <button
            id="toggle-clean-mode"
            type="button"
            role="switch"
            aria-checked={preferences.cleanWritingMode}
            aria-labelledby="toggle-clean-mode-label"
            className={`toggle-switch ${preferences.cleanWritingMode ? 'toggle-switch--on' : ''}`}
            onClick={() => setCleanWritingMode(!preferences.cleanWritingMode)}
          >
            <span className="toggle-switch__thumb" />
          </button>
        </div>

        <dl className="settings-dl">
          <div className="settings-dl__item">
            <dt>System Reduced Motion</dt>
            <dd>{prefersReducedMotion ? 'Enabled (animations minimized)' : 'Standard motion'}</dd>
          </div>
          <div className="settings-dl__item">
            <dt>Active Workspace Theme</dt>
            <dd>
              {activeTheme.name} — {activeTheme.tagline}
            </dd>
          </div>
        </dl>
      </section>

      <section className="settings-card" aria-labelledby="storage-heading">
        <div className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true">
            <ShieldCheck size={18} />
          </span>
          <div>
            <h2 id="storage-heading" className="settings-card__title">
              Local-First Foundation
            </h2>
            <p className="settings-card__desc">
              My Tales is private and personal by design — no accounts or external tracking.
            </p>
          </div>
        </div>

        <dl className="settings-dl">
          <div className="settings-dl__item">
            <dt>Application Version</dt>
            <dd>Version 1.5 — Creative Connections &amp; Mobile PWA</dd>
          </div>
          <div className="settings-dl__item">
            <dt>Creative Works Storage</dt>
            <dd>
              Stored privately on your device in browser <code>IndexedDB</code> (
              <code>my-tales-db</code> v3: <code>entries</code>, <code>screenplays</code>,{' '}
              <code>worlds</code>, <code>characters</code>, and <code>connections</code> stores).
              Full JSON backup &amp; restore arrive in Version 1.6.
            </dd>
          </div>
          <div className="settings-dl__item">
            <dt>Preferences Storage</dt>
            <dd>
              Browser <code>localStorage</code> is used only for simple UI preferences such as the
              opening reveal toggle.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
