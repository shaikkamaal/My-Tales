import { useEffect, useState } from 'react';
import { Pin, Trash2, X } from 'lucide-react';
import {
  LIBRARY_CATEGORIES,
  parseTagsInput,
  type LibraryCategory,
  type LibraryEntry,
} from '../../types/library';
import { CategoryIcon } from '../library/CategoryIcon';

interface DocumentInfoPanelProps {
  entry: LibraryEntry;
  wordCount: number;
  charCount: number;
  paragraphCount: number;
  readingMinutes: number;
  onClose: () => void;
  onUpdateMeta: (patch: {
    category?: LibraryCategory;
    tags?: string[];
    pinned?: boolean;
  }) => void;
  onDelete: () => Promise<void>;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function DocumentInfoPanel({
  entry,
  wordCount,
  charCount,
  paragraphCount,
  readingMinutes,
  onClose,
  onUpdateMeta,
  onDelete,
}: DocumentInfoPanelProps) {
  const [tagsDraft, setTagsDraft] = useState(entry.tags.join(', '));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setTagsDraft(entry.tags.join(', '));
    setConfirmDelete(false);
    setDeleting(false);
  }, [entry.id, entry.tags]);

  const handleApplyTags = () => {
    onUpdateMeta({ tags: parseTagsInput(tagsDraft) });
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <aside className="studio-info-panel" aria-label="Document information and management">
      <div className="studio-info-panel__header">
        <h2 className="studio-info-panel__title">Document Info</h2>
        <button
          type="button"
          className="studio-info-panel__close"
          onClick={onClose}
          aria-label="Close document info"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Live Manuscript Metrics */}
      <div className="studio-metrics-grid">
        <div className="studio-metric">
          <span className="studio-metric__value">{wordCount.toLocaleString()}</span>
          <span className="studio-metric__label">Words</span>
        </div>
        <div className="studio-metric">
          <span className="studio-metric__value">{charCount.toLocaleString()}</span>
          <span className="studio-metric__label">Characters</span>
        </div>
        <div className="studio-metric">
          <span className="studio-metric__value">{paragraphCount.toLocaleString()}</span>
          <span className="studio-metric__label">Paragraphs</span>
        </div>
        <div className="studio-metric">
          <span className="studio-metric__value">
            {readingMinutes > 0 ? `~${readingMinutes}m` : '0m'}
          </span>
          <span className="studio-metric__label">Read Time</span>
        </div>
      </div>

      {/* Category Switcher */}
      <div className="studio-info-section">
        <span className="studio-info-section__label">Category</span>
        <div className="studio-info-cats">
          {LIBRARY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`studio-info-cat-btn ${
                entry.category === cat.id ? 'studio-info-cat-btn--active' : ''
              }`}
              onClick={() => onUpdateMeta({ category: cat.id })}
              aria-pressed={entry.category === cat.id}
            >
              <CategoryIcon category={cat.id} size={13} />
              <span>{cat.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div className="studio-info-section">
        <label htmlFor="studio-info-tags" className="studio-info-section__label">
          Tags (comma-separated)
        </label>
        <input
          id="studio-info-tags"
          type="text"
          className="studio-info-input"
          value={tagsDraft}
          onChange={(e) => setTagsDraft(e.target.value)}
          onBlur={handleApplyTags}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleApplyTags();
            }
          }}
          placeholder="chapter-one, fantasy, draft"
        />
      </div>

      {/* Pin Toggle */}
      <div className="studio-info-section">
        <button
          type="button"
          className={`studio-info-pin-btn ${entry.pinned ? 'studio-info-pin-btn--active' : ''}`}
          onClick={() => onUpdateMeta({ pinned: !entry.pinned })}
          aria-pressed={entry.pinned}
        >
          <Pin size={14} aria-hidden="true" />
          <span>{entry.pinned ? 'Pinned in Library' : 'Pin Document'}</span>
        </button>
      </div>

      {/* Timestamps */}
      <dl className="studio-info-dates">
        <div>
          <dt>Created</dt>
          <dd>{formatDateTime(entry.createdAt)}</dd>
        </div>
        <div>
          <dt>Last Saved</dt>
          <dd>{formatDateTime(entry.updatedAt)}</dd>
        </div>
      </dl>

      {/* Guarded Delete */}
      <div className="studio-info-danger">
        {!confirmDelete ? (
          <button
            type="button"
            className="btn-danger-ghost"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 size={14} aria-hidden="true" />
            <span>Delete Document</span>
          </button>
        ) : (
          <div className="studio-info-danger__confirm">
            <p>Delete “{entry.title}” permanently?</p>
            <div className="studio-info-danger__btns">
              <button
                type="button"
                className="btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Confirm'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
              >
                Keep
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
