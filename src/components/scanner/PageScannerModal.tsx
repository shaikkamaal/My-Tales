import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Camera,
  Clapperboard,
  KeyRound,
  Loader2,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useScanner, type ScanTarget } from '../../context/ScannerContext';
import { useLibrary } from '../../context/LibraryContext';
import { useScreenplays } from '../../context/ScreenplayContext';
import { LIBRARY_CATEGORIES, parseTagsInput } from '../../types/library';
import { SCREENPLAY_ELEMENT_MAP, type ScreenplayBlock } from '../../types/screenplay';
import {
  getGeminiApiKey,
  scanPageForLibrary,
  scanPageForScreenplay,
} from '../../utils/pageScanner';
import { CategoryIcon } from '../library/CategoryIcon';
import './PageScannerModal.css';

export function PageScannerModal() {
  const { scannerOpen, defaultTarget, closeScanner } = useScanner();
  const { createEntry } = useLibrary();
  const { createScreenplay, updateScreenplay } = useScreenplays();
  const navigate = useNavigate();

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const [target, setTarget] = useState<ScanTarget>(defaultTarget);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Extracted Library fields
  const [libDraft, setLibDraft] = useState<{
    title: string;
    excerpt: string;
    content: string;
    tagsInput: string;
  } | null>(null);

  // Extracted Screenplay fields
  const [scriptDraft, setScriptDraft] = useState<{
    title: string;
    author: string;
    logline: string;
    blocks: ScreenplayBlock[];
  } | null>(null);

  useEffect(() => {
    if (scannerOpen) {
      setTarget(defaultTarget);
      setSelectedFile(null);
      setPreviewUrl(null);
      setScanning(false);
      setSaving(false);
      setError(null);
      setLibDraft(null);
      setScriptDraft(null);
    }
  }, [scannerOpen, defaultTarget]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!scannerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeScanner();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scannerOpen, closeScanner]);

  if (!scannerOpen) return null;

  const hasApiKey = Boolean(getGeminiApiKey());

  const handleFileChosen = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError(null);
    setLibDraft(null);
    setScriptDraft(null);
  };

  const handleScan = async () => {
    if (!selectedFile) {
      setError('Please take a photo or upload an image of your page first.');
      return;
    }
    setScanning(true);
    setError(null);
    setLibDraft(null);
    setScriptDraft(null);

    try {
      if (target === 'screenplay') {
        const result = await scanPageForScreenplay(selectedFile);
        setScriptDraft(result);
      } else {
        const result = await scanPageForLibrary(selectedFile, target);
        setLibDraft({
          title: result.title,
          excerpt: result.excerpt,
          content: result.content,
          tagsInput: result.tags.join(', '),
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to scan this page.');
    } finally {
      setScanning(false);
    }
  };

  const handleSaveLibrary = async () => {
    if (!libDraft || target === 'screenplay') return;
    setSaving(true);
    setError(null);
    try {
      const created = await createEntry({
        category: target,
        title: libDraft.title.trim() || 'Scanned Page',
        excerpt: libDraft.excerpt.trim(),
        content: libDraft.content.trim(),
        tags: parseTagsInput(libDraft.tagsInput),
      });
      closeScanner();
      navigate(`/studio/${encodeURIComponent(created.id)}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save scanned entry.');
      setSaving(false);
    }
  };

  const handleSaveScreenplay = async () => {
    if (!scriptDraft) return;
    setSaving(true);
    setError(null);
    try {
      const created = await createScreenplay(scriptDraft.title || 'Scanned Screenplay');
      await updateScreenplay(created.id, {
        title: scriptDraft.title || 'Scanned Screenplay',
        author: scriptDraft.author,
        logline: scriptDraft.logline,
        blocks: scriptDraft.blocks,
      });
      closeScanner();
      navigate(`/screenplay/${encodeURIComponent(created.id)}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save scanned screenplay.');
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeScanner();
      }}
    >
      <div
        className="scanner-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scanner-modal-title"
      >
        <header className="scanner-modal__header">
          <div>
            <span className="scanner-modal__eyebrow">
              <Camera size={13} aria-hidden="true" />
              <span>Scan Written Page or Script</span>
            </span>
            <h2 id="scanner-modal-title" className="scanner-modal__title">
              Bring handwritten pages into My Tales
            </h2>
          </div>

          <button
            type="button"
            className="library-modal__close"
            onClick={closeScanner}
            aria-label="Close Page Scanner"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="scanner-modal__body">
          {!hasApiKey && (
            <div className="scanner-key-banner" role="status">
              <div className="scanner-key-banner__text">
                <KeyRound size={16} className="scanner-key-banner__icon" aria-hidden="true" />
                <div>
                  <strong>Gemini API Key Required</strong>
                  <p>
                    Add your personal Google Gemini API key in Settings to transcribe handwritten
                    pages and scripts. Your key stays strictly on your device.
                  </p>
                </div>
              </div>
              <Link to="/settings" className="btn-primary scanner-key-banner__cta" onClick={closeScanner}>
                Open Settings to Add API Key
              </Link>
            </div>
          )}

          {/* Destination Selector */}
          <fieldset className="category-picker">
            <legend className="field-label">Save scanned writing as</legend>
            <div className="category-picker__grid">
              {LIBRARY_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-pill ${target === cat.id ? 'category-pill--active' : ''}`}
                  onClick={() => {
                    setTarget(cat.id);
                    setLibDraft(null);
                    setScriptDraft(null);
                  }}
                  aria-pressed={target === cat.id}
                >
                  <CategoryIcon category={cat.id} size={14} />
                  <span>{cat.shortLabel}</span>
                </button>
              ))}
              <button
                type="button"
                className={`category-pill ${target === 'screenplay' ? 'category-pill--active' : ''}`}
                onClick={() => {
                  setTarget('screenplay');
                  setLibDraft(null);
                  setScriptDraft(null);
                }}
                aria-pressed={target === 'screenplay'}
              >
                <Clapperboard size={14} aria-hidden="true" />
                <span>Screenplay</span>
              </button>
            </div>
          </fieldset>

          {/* Camera / Image Upload */}
          <div className="scanner-upload-area">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              aria-label="Take photo with camera"
              onChange={handleFileChosen}
            />
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Upload image of written page"
              onChange={handleFileChosen}
            />

            {!previewUrl ? (
              <div className="scanner-dropzone">
                <p className="scanner-dropzone__text">
                  Take a clear photo of your notebook page, quote, or printed script — or upload an
                  image from your device.
                </p>
                <div className="scanner-dropzone__btns">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => cameraInputRef.current?.click()}
                  >
                    <Camera size={15} aria-hidden="true" />
                    <span>Take Photo</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => uploadInputRef.current?.click()}
                  >
                    <Upload size={15} aria-hidden="true" />
                    <span>Upload Image</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="scanner-preview-box">
                <img
                  src={previewUrl}
                  alt="Selected page preview"
                  className="scanner-preview-img"
                />
                <div className="scanner-preview-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={scanning}
                    onClick={() => uploadInputRef.current?.click()}
                  >
                    Change Image
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={scanning || !hasApiKey}
                    onClick={() => void handleScan()}
                  >
                    {scanning ? (
                      <>
                        <Loader2 size={15} className="spin" aria-hidden="true" />
                        <span>Reading page…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} aria-hidden="true" />
                        <span>Scan &amp; Extract Text</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}

          {/* Review Extracted Library Entry */}
          {libDraft && (
            <div className="scanner-result">
              <h3 className="scanner-result__heading">Review Extracted Writing</h3>
              <div className="field-group">
                <label htmlFor="scan-lib-title" className="field-label">
                  Title
                </label>
                <input
                  id="scan-lib-title"
                  type="text"
                  className="field-input"
                  value={libDraft.title}
                  onChange={(e) => setLibDraft({ ...libDraft, title: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="scan-lib-excerpt" className="field-label">
                  Subtitle / Note (optional)
                </label>
                <input
                  id="scan-lib-excerpt"
                  type="text"
                  className="field-input"
                  value={libDraft.excerpt}
                  onChange={(e) => setLibDraft({ ...libDraft, excerpt: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="scan-lib-content" className="field-label">
                  Transcribed Content
                </label>
                <textarea
                  id="scan-lib-content"
                  rows={7}
                  className="field-textarea"
                  value={libDraft.content}
                  onChange={(e) => setLibDraft({ ...libDraft, content: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="scan-lib-tags" className="field-label">
                  Tags
                </label>
                <input
                  id="scan-lib-tags"
                  type="text"
                  className="field-input"
                  value={libDraft.tagsInput}
                  onChange={(e) => setLibDraft({ ...libDraft, tagsInput: e.target.value })}
                />
              </div>

              <div className="scanner-result__footer">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={saving}
                  onClick={() => void handleSaveLibrary()}
                >
                  {saving ? 'Saving…' : 'Save & Open in Writing Studio'}
                </button>
              </div>
            </div>
          )}

          {/* Review Extracted Screenplay */}
          {scriptDraft && (
            <div className="scanner-result">
              <h3 className="scanner-result__heading">Review Structured Screenplay</h3>
              <div className="field-row">
                <div className="field-group field-group--grow">
                  <label htmlFor="scan-sp-title" className="field-label">
                    Script Title
                  </label>
                  <input
                    id="scan-sp-title"
                    type="text"
                    className="field-input"
                    value={scriptDraft.title}
                    onChange={(e) => setScriptDraft({ ...scriptDraft, title: e.target.value })}
                  />
                </div>
                <div className="field-group field-group--grow">
                  <label htmlFor="scan-sp-author" className="field-label">
                    Author (optional)
                  </label>
                  <input
                    id="scan-sp-author"
                    type="text"
                    className="field-input"
                    value={scriptDraft.author}
                    onChange={(e) => setScriptDraft({ ...scriptDraft, author: e.target.value })}
                  />
                </div>
              </div>

              <div className="scanner-blocks-preview">
                {scriptDraft.blocks.map((blk) => (
                  <div key={blk.id} className="scanner-block-row">
                    <span className="scanner-block-badge">
                      {SCREENPLAY_ELEMENT_MAP[blk.type].shortLabel}
                    </span>
                    <span className="scanner-block-text">{blk.text}</span>
                  </div>
                ))}
              </div>

              <div className="scanner-result__footer">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={saving}
                  onClick={() => void handleSaveScreenplay()}
                >
                  {saving ? 'Saving…' : 'Save & Open in Screenplay Studio'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
