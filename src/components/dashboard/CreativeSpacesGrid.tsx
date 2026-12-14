import { useMemo } from 'react';
import { ArrowUpRight, BookMarked, Clapperboard, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { useScreenplays } from '../../context/ScreenplayContext';
import { CATEGORY_META_MAP, countWords } from '../../types/library';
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
  const { recentEntries, openQuickCapture } = useLibrary();
  const { screenplays } = useScreenplays();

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

  return (
    <section
      className="spaces-section animate-enter animate-delay-2"
      aria-labelledby="recent-works-heading"
    >
      <div className="recent-alcove">
        <div className="recent-alcove__header">
          <div className="recent-alcove__title-group">
            <div className="recent-alcove__icon" aria-hidden="true">
              <BookMarked size={20} strokeWidth={1.6} />
            </div>
            <div className="recent-alcove__body">
              <div className="recent-alcove__title-row">
                <h2 id="recent-works-heading" className="recent-alcove__title">
                  Recently Opened Works
                </h2>
                <span className="version-chip">Personal Archive</span>
              </div>
              <p className="recent-alcove__text">
                {recentWorks.length > 0
                  ? 'Pick up right where you left off across your stories, scripts, quotes, and memories.'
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
    </section>
  );
}
