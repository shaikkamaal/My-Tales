import { useEffect, useState, type FormEvent } from 'react';
import { Feather, Pin, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CATEGORY_META_MAP,
  LIBRARY_CATEGORIES,
  countWords,
  parseTagsInput,
  type LibraryCategory,
  type LibraryEntry,
} from '../../types/library';
import { CategoryIcon } from './CategoryIcon';
import './LibraryModals.css';

interface EntryDetailModalProps {
  entry: LibraryEntry | null;
  onClose: () => void;
  onSave: (
    id: string,
    patch: {
      category: LibraryCategory;
      title: string;
      excerpt: string;
      content: string;
      tags: string[];
      pinned: boolean;
    }
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function EntryDetailModal({ entry, onClose, onSave, onDelete }: EntryDetailModalProps) {
  const [category, setCategory] = useState<LibraryCategory>('story');
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [pinned, setPinned] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!entry) return;
    setCategory(entry.category);
    setTitle(entry.title);
    setExcerpt(entry.excerpt);
    setContent(entry.content);
    setTagsInput(entry.tags.join(', '));
    setPinned(entry.pinned);
    setConfirmDelete(false);
    setSaving(false);
    setError(null);
  }, [entry]);

  useEffect(() => {
    if (!entry) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entry, onClose]);

  if (!entry) return null;

  const meta = CATEGORY_META_MAP[category];
  const words = countWords(content);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() && !content.trim()) {
      setError('An entry must contain at least a title or some text.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(entry.id, {
        category,
        title: title.trim() || 'Untitled Entry',
        excerpt,
        content,
        tags: parseTagsInput(tagsInput),
        pinned,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await onDelete(entry.id);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to delete entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="library-modal library-modal--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-detail-title"
      >
        <header className="library-modal__header">
          <div className="library-modal__title-wrap">
            <span className="library-modal__eyebrow">
              <CategoryIcon category={category} size={13} />
              <span>{meta.label}</span>
              <span aria-hidden="true">·</span>
              <span>
                {words} {words === 1 ? 'word' : 'words'}
              </span>
            </span>
            <h2 id="entry-detail-title" className="library-modal__title">
              Edit Library Entry
            </h2>
          </div>

          <div className="library-modal__header-actions">
            <Link
              to={`/studio/${encodeURIComponent(entry.id)}`}
              className="btn-secondary"
              onClick={onClose}
            >
              <Feather size={14} aria-hidden="true" />
              <span>Open in Studio</span>
            </Link>
            <button
              type="button"
              className={`icon-toggle-btn ${pinned ? 'icon-toggle-btn--active' : ''}`}
              onClick={() => setPinned((p) => !p)}
              aria-pressed={pinned}
              aria-label={pinned ? 'Unpin entry' : 'Pin entry'}
              title={pinned ? 'Pinned to top' : 'Pin to top'}
            >
              <Pin size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="library-modal__close"
              onClick={onClose}
              aria-label="Close entry editor"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <form className="library-modal__form" onSubmit={handleSubmit}>
          <fieldset className="category-picker">
            <legend className="field-label">Category</legend>
            <div className="category-picker__grid">
              {LIBRARY_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`category-pill ${
                    category === item.id ? 'category-pill--active' : ''
                  }`}
                  onClick={() => setCategory(item.id)}
                  aria-pressed={category === item.id}
                >
                  <CategoryIcon category={item.id} size={15} />
                  <span>{item.shortLabel}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="field-group">
            <label htmlFor="ed-title" className="field-label">
              Title
            </label>
            <input
              id="ed-title"
              type="text"
              className="field-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={meta.titlePlaceholder}
            />
          </div>

          <div className="field-group">
            <label htmlFor="ed-excerpt" className="field-label">
              {meta.excerptLabel}
            </label>
            <input
              id="ed-excerpt"
              type="text"
              className="field-input"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder={meta.excerptPlaceholder}
            />
          </div>

          <div className="field-group">
            <label htmlFor="ed-content" className="field-label">
              Writing
            </label>
            <textarea
              id="ed-content"
              className="field-textarea field-textarea--tall"
              rows={9}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={meta.contentPlaceholder}
            />
            <p className="field-note">
              Saved locally in IndexedDB. For rich formatting, headings, blockquotes, and live
              autosave,{' '}
              <Link to={`/studio/${encodeURIComponent(entry.id)}`} onClick={onClose}>
                open this work in the Writing Studio
              </Link>
              .
            </p>
          </div>

          <div className="field-group">
            <label htmlFor="ed-tags" className="field-label">
              Tags (comma-separated)
            </label>
            <input
              id="ed-tags"
              type="text"
              className="field-input"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="fantasy, dialogue, act-one"
            />
          </div>

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}

          <footer className="library-modal__footer library-modal__footer--split">
            <div className="delete-zone">
              {!confirmDelete ? (
                <button
                  type="button"
                  className="btn-danger-ghost"
                  onClick={() => setConfirmDelete(true)}
                  disabled={saving}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Delete</span>
                </button>
              ) : (
                <div className="delete-confirm">
                  <span>Delete permanently?</span>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={handleDelete}
                    disabled={saving}
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setConfirmDelete(false)}
                    disabled={saving}
                  >
                    Keep
                  </button>
                </div>
              )}
            </div>

            <div className="library-modal__footer-actions">
              <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}
