import { Feather, Pin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORY_META_MAP, countWords, type LibraryEntry } from '../../types/library';
import { CategoryIcon } from './CategoryIcon';

interface EntryCardProps {
  entry: LibraryEntry;
  onOpen: (entry: LibraryEntry) => void;
  onTogglePin: (id: string) => void;
  onSelectTag: (tag: string) => void;
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

export function EntryCard({ entry, onOpen, onTogglePin, onSelectTag }: EntryCardProps) {
  const safeCategory = entry.category in CATEGORY_META_MAP ? entry.category : 'idea';
  const meta = CATEGORY_META_MAP[safeCategory];
  const tags = Array.isArray(entry.tags) ? entry.tags : [];
  const words = countWords(entry.content ?? '');

  return (
    <article className={`entry-card ${entry.pinned ? 'entry-card--pinned' : ''}`}>
      <div className="entry-card__top">
        <span className="entry-card__category">
          <CategoryIcon category={safeCategory} size={14} />
          <span>{meta.shortLabel}</span>
        </span>

        <button
          type="button"
          className={`entry-card__pin ${entry.pinned ? 'entry-card__pin--active' : ''}`}
          onClick={() => onTogglePin(entry.id)}
          aria-pressed={entry.pinned}
          aria-label={entry.pinned ? `Unpin ${entry.title}` : `Pin ${entry.title}`}
          title={entry.pinned ? 'Pinned' : 'Pin entry'}
        >
          <Pin size={14} aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        className="entry-card__main"
        onClick={() => onOpen(entry)}
        aria-label={`Open ${entry.title}`}
      >
        <h3 className="entry-card__title">{entry.title}</h3>

        {entry.excerpt && <p className="entry-card__excerpt">{entry.excerpt}</p>}

        {entry.content && (
          <p className="entry-card__preview">
            {entry.category === 'quote' ? `“${entry.content}”` : entry.content}
          </p>
        )}
      </button>

      {tags.length > 0 && (
        <div className="entry-card__tags" aria-label="Entry tags">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="entry-tag"
              onClick={() => onSelectTag(tag)}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      <footer className="entry-card__footer">
        <div className="entry-card__meta">
          <span>
            {words} {words === 1 ? 'word' : 'words'}
          </span>
          <span aria-hidden="true">·</span>
          <span>Updated {formatRelativeDate(entry.updatedAt)}</span>
        </div>

        <Link
          to={`/studio/${encodeURIComponent(entry.id)}`}
          className="entry-card__studio-link"
          title="Open in Writing Studio"
        >
          <Feather size={13} aria-hidden="true" />
          <span>Studio</span>
        </Link>
      </footer>
    </article>
  );
}
