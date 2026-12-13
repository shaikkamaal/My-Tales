import { useEffect, useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import {
  CATEGORY_META_MAP,
  LIBRARY_CATEGORIES,
  parseTagsInput,
  type LibraryCategory,
} from '../../types/library';
import { CategoryIcon } from './CategoryIcon';
import './LibraryModals.css';

export function QuickCaptureModal() {
  const {
    quickCaptureOpen,
    quickCaptureDefaultCategory,
    closeQuickCapture,
    createEntry,
  } = useLibrary();

  const [category, setCategory] = useState<LibraryCategory>(quickCaptureDefaultCategory);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (quickCaptureOpen) {
      setCategory(quickCaptureDefaultCategory);
      setTitle('');
      setExcerpt('');
      setContent('');
      setTagsInput('');
      setPinned(false);
      setFormError(null);
    }
  }, [quickCaptureOpen, quickCaptureDefaultCategory]);

  useEffect(() => {
    if (!quickCaptureOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeQuickCapture();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickCaptureOpen, closeQuickCapture]);

  if (!quickCaptureOpen) return null;

  const meta = CATEGORY_META_MAP[category];

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() && !content.trim()) {
      setFormError('Please add at least a title or some writing before saving.');
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      await createEntry({
        category,
        title: title.trim() || 'Untitled Entry',
        excerpt,
        content,
        tags: parseTagsInput(tagsInput),
        pinned,
      });
      closeQuickCapture();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Unable to save entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeQuickCapture();
      }}
    >
      <div
        className="library-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-capture-title"
      >
        <header className="library-modal__header">
          <div className="library-modal__title-wrap">
            <span className="library-modal__eyebrow">
              <Sparkles size={13} aria-hidden="true" />
              <span>Quick Capture</span>
            </span>
            <h2 id="quick-capture-title" className="library-modal__title">
              Give a thought its place
            </h2>
          </div>

          <button
            type="button"
            className="library-modal__close"
            onClick={closeQuickCapture}
            aria-label="Close Quick Capture"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <form className="library-modal__form" onSubmit={handleSubmit}>
          <fieldset className="category-picker">
            <legend className="field-label">Creative Space</legend>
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
            <label htmlFor="qc-title" className="field-label">
              Title
            </label>
            <input
              id="qc-title"
              type="text"
              className="field-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={meta.titlePlaceholder}
              autoFocus
            />
          </div>

          <div className="field-group">
            <label htmlFor="qc-excerpt" className="field-label">
              {meta.excerptLabel}
            </label>
            <input
              id="qc-excerpt"
              type="text"
              className="field-input"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder={meta.excerptPlaceholder}
            />
          </div>

          <div className="field-group">
            <label htmlFor="qc-content" className="field-label">
              Content
            </label>
            <textarea
              id="qc-content"
              className="field-textarea"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={meta.contentPlaceholder}
            />
          </div>

          <div className="field-row">
            <div className="field-group field-group--grow">
              <label htmlFor="qc-tags" className="field-label">
                Tags (comma-separated)
              </label>
              <input
                id="qc-tags"
                type="text"
                className="field-input"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="fantasy, dialogue, act-one"
              />
            </div>

            <label className="pin-checkbox">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
              />
              <span>Pin to top</span>
            </label>
          </div>

          {formError && (
            <p className="field-error" role="alert">
              {formError}
            </p>
          )}

          <footer className="library-modal__footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={closeQuickCapture}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save to Library'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
