import { Check, Feather, Palette, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ALL_THEMES, THEME_MAP, type StoryThemeId } from '../config/themes';
import { useSettings } from '../context/SettingsContext';
import { useLibrary } from '../context/LibraryContext';
import { ThemeAtmosphere } from '../components/themes/ThemeAtmosphere';
import './ThemeGalleryPage.css';

export function ThemeGalleryPage() {
  const { preferences, setGlobalTheme, triggerThemeTransition } = useSettings();
  const { entries, updateEntry } = useLibrary();

  const handleAssignStoryTheme = (entryId: string, themeId: StoryThemeId) => {
    void updateEntry(entryId, { themeId });
    triggerThemeTransition(themeId);
  };

  return (
    <div className="themes-page animate-enter">
      <header className="themes-header">
        <div>
          <p className="themes-header__eyebrow">
            <Palette size={13} aria-hidden="true" />
            <span>Theme Gallery — Version 1.4</span>
          </p>
          <h1 className="themes-header__title">Dress Every Tale in Its Own World</h1>
          <p className="themes-header__subtitle">
            Choose a global sanctuary atmosphere or assign an individual theme to any story.
            Switching themes transforms the visual mood without ever modifying a single word of your
            manuscript.
          </p>
        </div>
      </header>

      {/* Themes Grid */}
      <section className="themes-grid" aria-label="Available story and workspace themes">
        {ALL_THEMES.map((theme) => {
          const isActiveGlobal = preferences.globalTheme === theme.id;
          return (
            <article
              key={theme.id}
              className={`theme-card ${isActiveGlobal ? 'theme-card--active' : ''}`}
            >
              {/* Miniature Manuscript Preview with Theme-Specific Watermarks */}
              <div
                className="theme-card__preview"
                style={{
                  background: theme.swatches.surface,
                  color: theme.swatches.ink,
                  borderColor: `${theme.swatches.accent}55`,
                }}
              >
                <ThemeAtmosphere themeId={theme.id} surface="preview" />
                <span
                  className="theme-card__preview-bar"
                  style={{ background: theme.swatches.accent }}
                  aria-hidden="true"
                />
                <p className="theme-card__preview-quote">“{theme.previewQuote}”</p>
                <div className="theme-card__swatches" aria-hidden="true">
                  <span style={{ background: theme.swatches.canvas }} title="Canvas" />
                  <span style={{ background: theme.swatches.surface }} title="Surface" />
                  <span style={{ background: theme.swatches.accent }} title="Accent" />
                  <span style={{ background: theme.swatches.ink }} title="Ink" />
                </div>
              </div>

              <div className="theme-card__body">
                <div className="theme-card__title-row">
                  <h2 className="theme-card__name">{theme.name}</h2>
                  {theme.isDefaultFoundation && (
                    <span className="theme-card__tag">Default</span>
                  )}
                </div>
                <p className="theme-card__tagline">{theme.tagline}</p>
                <p className="theme-card__desc">{theme.description}</p>

                <div className="theme-card__actions">
                  <button
                    type="button"
                    className={isActiveGlobal ? 'theme-btn theme-btn--active' : 'theme-btn'}
                    onClick={() => setGlobalTheme(theme.id)}
                    aria-pressed={isActiveGlobal}
                  >
                    {isActiveGlobal ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        <span>Active Theme</span>
                      </>
                    ) : (
                      <span>Apply to Workspace</span>
                    )}
                  </button>

                  <button
                    type="button"
                    className="theme-btn-ghost"
                    onClick={() => triggerThemeTransition(theme.id)}
                    title={`Preview ${theme.name} transition`}
                  >
                    <Sparkles size={14} aria-hidden="true" />
                    <span>Preview</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Per-Story Theme Assignment Section */}
      <section className="story-themes-panel" aria-labelledby="story-themes-heading">
        <div className="story-themes-panel__header">
          <div>
            <h2 id="story-themes-heading" className="story-themes-panel__title">
              Individual Story Themes
            </h2>
            <p className="story-themes-panel__sub">
              Each story or document in your Creative Library can carry its own manuscript paper
              theme inside the Writing Studio.
            </p>
          </div>
        </div>

        {entries.length === 0 ? (
          <p className="story-themes-panel__empty">
            No stories or documents saved yet. Capture a work in the Creative Library or Writing
            Studio to assign it an individual theme.
          </p>
        ) : (
          <ul className="story-themes-list">
            {entries.map((entry) => {
              const assignedId: StoryThemeId = entry.themeId ?? 'dark-cinematic';
              const assignedMeta = THEME_MAP[assignedId];
              return (
                <li key={entry.id} className="story-theme-row">
                  <div className="story-theme-row__info">
                    <span
                      className="story-theme-row__dot"
                      style={{ background: assignedMeta.swatches.accent }}
                      aria-hidden="true"
                    />
                    <div className="story-theme-row__text">
                      <span className="story-theme-row__title">{entry.title}</span>
                      <span className="story-theme-row__meta">
                        Current paper theme: {assignedMeta.name}
                      </span>
                    </div>
                  </div>

                  <div className="story-theme-row__controls">
                    <select
                      className="story-theme-select"
                      value={assignedId}
                      aria-label={`Select theme for ${entry.title}`}
                      onChange={(e) =>
                        handleAssignStoryTheme(entry.id, e.target.value as StoryThemeId)
                      }
                    >
                      {ALL_THEMES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>

                    <Link
                      to={`/studio/${encodeURIComponent(entry.id)}`}
                      className="story-theme-open"
                    >
                      <Feather size={13} aria-hidden="true" />
                      <span>Open</span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
