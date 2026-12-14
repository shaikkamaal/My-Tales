import { useMemo } from 'react';
import { ArrowUpRight, BookMarked, Clapperboard, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_SPACES } from '../../config/navigation';
import { useLibrary } from '../../context/LibraryContext';
import { useScreenplays } from '../../context/ScreenplayContext';
import { CATEGORY_META_MAP, countWords } from '../../types/library';
import { SpaceIcon } from '../layout/SpaceIcon';
import { CategoryIcon } from '../library/CategoryIcon';

interface RecentWorkItem {
  id: string;
  kind: 'entry' | 'screenplay';
  title: string;
  to: string;
  categoryLabel: string;
  entryCategory?: keyof typeof CATEGORY_META_MAP;
  metaText: string;
  sortTime: number;
}

export function CreativeSpacesGrid() {
  const { entries, recentEntries, openQuickCapture } = useLibrary();
  const { screenplays } = useScreenplays();
  const creativeSpaces = APP_SPACES.filter((space) => space.id !== 'dashboard');

  const recentWorks = useMemo<RecentWorkItem[]>(() => {
    const entryItems: RecentWorkItem[] = recentEntries.map((entry) => {
      const meta = CATEGORY_META_MAP[entry.category];
      const words = countWords(entry.content);
      return {
        id: `entry-${entry.id}`,
        kind: 'entry',
        title: entry.title,
        to: `/studio/${encodeURIComponent(entry.id)}`,
        categoryLabel: meta.shortLabel,
        entryCategory: entry.category,
        metaText: `${words} ${words === 1 ? 'word' : 'words'}`,
        sortTime: Date.parse(entry.lastOpenedAt || entry.updatedAt) || 0,
      };
    });

    const scriptItems: RecentWorkItem[] = screenplays.map((script) => {
      const sceneCount = (script.blocks ?? []).filter((el) => el.type === 'scene_heading').length;
      return {
        id: `script-${script.id}`,
        kind: 'screenplay',
        title: script.title || 'Untitled Screenplay',
        to: `/screenplay/${encodeURIComponent(script.id)}`,
        categoryLabel: 'Screenplay',
        metaText: `${sceneCount} ${sceneCount === 1 ? 'scene' : 'scenes'}`,
        sortTime: Date.parse(script.lastOpenedAt || script.updatedAt) || 0,
      };
    });

    return [...entryItems, ...scriptItems]
      .sort((a, b) => b.sortTime - a.sortTime)
      .slice(0, 4);
  }, [recentEntries, screenplays]);

  const spaceBadgeMap: Record<string, string> = {
    library: entries.length > 0 ? `${entries.length} ${entries.length === 1 ? 'work' : 'works'}` : 'Vault',
    'writing-studio': 'Manuscripts',
    'screenplay-studio':
      screenplays.length > 0
        ? `${screenplays.length} ${screenplays.length === 1 ? 'script' : 'scripts'}`
        : 'Cinema',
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
            Each room in My Tales is crafted for a distinct stage of storytelling. Choose a space
            below to begin or continue your work.
          </p>
        </div>
      </div>

      {/* Live Recent Works Shelf */}
      <div className="recent-alcove">
        <div className="recent-alcove__header">
          <div className="recent-alcove__title-group">
            <div className="recent-alcove__icon" aria-hidden="true">
              <BookMarked size={20} strokeWidth={1.6} />
            </div>
            <div className="recent-alcove__body">
              <div className="recent-alcove__title-row">
                <h3 className="recent-alcove__title">Recently Opened Works</h3>
                <span className="version-chip">Personal Archive</span>
              </div>
              <p className="recent-alcove__text">
                {recentWorks.length > 0
                  ? 'Return directly to the stories, scripts, quotes, or memories you touched most recently.'
                  : 'Your archive is ready. Capture a single line, story spark, or journal memory to see it appear here.'}
              </p>
            </div>
          </div>

          {recentWorks.length > 0 ? (
            <Link to="/library" className="recent-alcove__link">
              <span>View library</span>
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

        {recentWorks.length > 0 && (
          <div className="recent-works-grid">
            {recentWorks.map((item) => (
              <Link key={item.id} to={item.to} className="recent-work-item">
                <span className="recent-work-item__cat">
                  {item.kind === 'screenplay' ? (
                    <Clapperboard size={13} aria-hidden="true" />
                  ) : (
                    item.entryCategory && <CategoryIcon category={item.entryCategory} size={13} />
                  )}
                  <span>{item.categoryLabel}</span>
                </span>
                <span className="recent-work-item__title">{item.title}</span>
                <span className="recent-work-item__meta">{item.metaText}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="spaces-grid">
        {creativeSpaces.map((space) => (
          <Link
            key={space.id}
            to={space.path}
            className={`space-card space-card--${space.accentHue} space-card--active`}
          >
            <div className="space-card__top">
              <span className="space-card__icon">
                <SpaceIcon name={space.icon} size={20} />
              </span>
              <span className="version-chip version-chip--active">
                {spaceBadgeMap[space.id] ?? 'Creative Space'}
              </span>
            </div>

            <h3 className="space-card__title">{space.title}</h3>
            <p className="space-card__tagline">{space.tagline}</p>

            <span className="space-card__cta">
              <span>Enter space</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
