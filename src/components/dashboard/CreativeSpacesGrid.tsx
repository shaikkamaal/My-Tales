import { ArrowUpRight, BookMarked, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_SPACES } from '../../config/navigation';
import { useLibrary } from '../../context/LibraryContext';
import { CATEGORY_META_MAP, countWords } from '../../types/library';
import { SpaceIcon } from '../layout/SpaceIcon';
import { CategoryIcon } from '../library/CategoryIcon';

export function CreativeSpacesGrid() {
  const { recentEntries, openQuickCapture } = useLibrary();
  const creativeSpaces = APP_SPACES.filter((space) => space.id !== 'dashboard');

  const spaceBadgeMap: Record<string, string> = {
    library: 'Vault',
    'writing-studio': 'Manuscripts',
    'screenplay-studio': 'Cinema',
    'theme-gallery': 'Atmosphere',
    connections: 'World-Building',
  };

  return (
    <section className="spaces-section animate-enter animate-delay-2" aria-labelledby="spaces-heading">
      <div className="section-header">
        <div>
          <h2 id="spaces-heading" className="section-header__title">
            Your Creative Spaces
          </h2>
          <p className="section-header__subtitle">
            Each room in My Tales is crafted for a distinct stage of storytelling. Open your
            Creative Library or preview upcoming studios.
          </p>
        </div>
      </div>

      {/* Live Recent Works Shelf (Activated in Version 1.1) */}
      <div className="recent-alcove">
        <div className="recent-alcove__header">
          <div className="recent-alcove__title-group">
            <div className="recent-alcove__icon" aria-hidden="true">
              <BookMarked size={20} strokeWidth={1.6} />
            </div>
            <div>
              <div className="recent-alcove__title-row">
                <h3 className="recent-alcove__title">Recently Opened Works</h3>
                <span className="version-chip">Personal Archive</span>
              </div>
              <p className="recent-alcove__text">
                {recentEntries.length > 0
                  ? 'Return directly to the stories, quotes, ideas, or memories you touched most recently.'
                  : 'Your library is ready. Capture a single line, story spark, or journal memory to see it appear here.'}
              </p>
            </div>
          </div>

          {recentEntries.length > 0 ? (
            <Link to="/library" className="recent-alcove__link">
              <span>View all</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              className="welcome-hero__capture"
              onClick={() => openQuickCapture('story')}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Capture First Work</span>
            </button>
          )}
        </div>

        {recentEntries.length > 0 && (
          <div className="recent-works-grid">
            {recentEntries.map((entry) => {
              const meta = CATEGORY_META_MAP[entry.category];
              const words = countWords(entry.content);
              return (
                <Link
                  key={entry.id}
                  to={`/studio/${encodeURIComponent(entry.id)}`}
                  className="recent-work-item"
                >
                  <span className="recent-work-item__cat">
                    <CategoryIcon category={entry.category} size={13} />
                    <span>{meta.shortLabel}</span>
                  </span>
                  <span className="recent-work-item__title">{entry.title}</span>
                  <span className="recent-work-item__meta">
                    {words} {words === 1 ? 'word' : 'words'}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div className="spaces-grid">
        {creativeSpaces.map((space) => (
          <Link
            key={space.id}
            to={space.path}
            className={`space-card space-card--${space.accentHue} ${
              space.status === 'active' ? 'space-card--active' : ''
            }`}
          >
            <div className="space-card__top">
              <span className="space-card__icon">
                <SpaceIcon name={space.icon} size={20} />
              </span>
              <span
                className={`version-chip ${
                  space.status === 'active' ? 'version-chip--active' : ''
                }`}
              >
                {spaceBadgeMap[space.id] ?? 'Creative Space'}
              </span>
            </div>

            <h3 className="space-card__title">{space.title}</h3>
            <p className="space-card__tagline">{space.tagline}</p>

            <span className="space-card__cta">
              <span>{space.status === 'active' ? 'Enter space' : 'Preview space'}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
