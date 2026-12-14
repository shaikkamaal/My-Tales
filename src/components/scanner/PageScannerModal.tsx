import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Camera,
  Clapperboard,
  FileText,
  FileUp,
  Image as ImageIcon,
  Loader2,
  Palette,
  Plus,
  ScanText,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useScanner, type ScanTarget } from '../../context/ScannerContext';
import { useLibrary } from '../../context/LibraryContext';
import { useScreenplays } from '../../context/ScreenplayContext';
import { useSettings } from '../../context/SettingsContext';
import { ALL_THEMES, type StoryThemeId } from '../../config/themes';
import { countWords, LIBRARY_CATEGORIES, parseTagsInput } from '../../types/library';
import {
  createBlockId,
  SCREENPLAY_ELEMENTS,
  type ScreenplayBlock,
  type ScreenplayElementType,
} from '../../types/screenplay';
import {
  extractPdfLocally,
  parseTextToScreenplayBlocks,
  plainTextToRichHtml,
  runLocalOcrOnImage,
  runLocalOcrOnPdf,
} from '../../utils/localPdfImport';
import {
  getGeminiApiKey,
  scanPageForLibrary,
  scanPageForScreenplay,
} from '../../utils/pageScanner';
import { CategoryIcon } from '../library/CategoryIcon';
import './PageScannerModal.css';

interface LibraryDraft {
  title: string;
  excerpt: string;
  content: string;
  tagsInput: string;
}

interface ScreenplayDraft {
  title: string;
  author: string;
  logline: string;
  blocks: ScreenplayBlock[];
}

export function PageScannerModal() {
  const { scannerOpen, defaultTarget, closeScanner } = useScanner();
  const { createEntry } = useLibrary();
  const { createScreenplay, updateScreenplay } = useScreenplays();
  const { preferences, setGlobalTheme } = useSettings();
  const navigate = useNavigate();

  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [target, setTarget] = useState<ScanTarget>(defaultTarget);
  const [selectedTheme, setSelectedTheme] = useState<StoryThemeId>(preferences.globalTheme);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileKind, setFileKind] = useState<'pdf' | 'image' | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [rawExtractedText, setRawExtractedText] = useState<string>('');
  const [suggestedTitle, setSuggestedTitle] = useState<string>('');
  const [pageCount, setPageCount] = useState<number>(0);
  const [extractionLabel, setExtractionLabel] = useState<string>('');
  const [isLikelyScannedPdf, setIsLikelyScannedPdf] = useState(false);

  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [libDraft, setLibDraft] = useState<LibraryDraft | null>(null);
  const [scriptDraft, setScriptDraft] = useState<ScreenplayDraft | null>(null);

  useEffect(() => {
    if (scannerOpen) {
      setTarget(defaultTarget);
      setSelectedTheme(preferences.globalTheme);
      setSelectedFile(null);
      setFileKind(null);
      setPreviewUrl(null);
      setRawExtractedText('');
      setSuggestedTitle('');
      setPageCount(0);
      setExtractionLabel('');
      setIsLikelyScannedPdf(false);
      setBusyMessage(null);
      setSaving(false);
      setError(null);
      setLibDraft(null);
      setScriptDraft(null);
    }
  }, [scannerOpen, defaultTarget, preferences.globalTheme]);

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

  const hasOptionalGeminiKey = Boolean(getGeminiApiKey());

  const populateDraftsFromText = (
    text: string,
    titleHint: string,
    nextTarget: ScanTarget
  ) => {
    const cleanTitle = titleHint.trim() || 'Imported Document';
    if (nextTarget === 'screenplay') {
      const parsed = parseTextToScreenplayBlocks(text, cleanTitle);
      setScriptDraft({
        title: parsed.title,
        author: parsed.author,
        logline: parsed.logline,
        blocks: parsed.blocks,
      });
      setLibDraft(null);
    } else {
      setLibDraft({
        title: cleanTitle,
        excerpt: '',
        content: text,
        tagsInput: 'imported',
      });
      setScriptDraft(null);
    }
  };

  const handleTargetChange = (nextTarget: ScanTarget) => {
    setTarget(nextTarget);
    if (rawExtractedText.trim()) {
      populateDraftsFromText(rawExtractedText, suggestedTitle, nextTarget);
    }
  };

  const handlePdfChosen = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setFileKind('pdf');
    setPreviewUrl(null);
    setError(null);
    setLibDraft(null);
    setScriptDraft(null);
    setIsLikelyScannedPdf(false);
    setBusyMessage('Reading PDF locally…');

    try {
      const result = await extractPdfLocally(file, (msg) => setBusyMessage(msg));
      setPageCount(result.pageCount);
      setSuggestedTitle(result.suggestedTitle);
      setRawExtractedText(result.fullText);
      setIsLikelyScannedPdf(result.isLikelyScanned);
      setExtractionLabel(
        `Local PDF.js · ${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}`
      );

      if (result.fullText.trim()) {
        populateDraftsFromText(result.fullText, result.suggestedTitle, target);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? `Could not read PDF locally: ${err.message}`
          : 'Could not read this PDF file locally.'
      );
    } finally {
      setBusyMessage(null);
    }
  };

  const handleImageChosen = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setFileKind('image');
    setPreviewUrl(URL.createObjectURL(file));
    setPageCount(1);
    setSuggestedTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim());
    setRawExtractedText('');
    setExtractionLabel('');
    setIsLikelyScannedPdf(false);
    setError(null);
    setLibDraft(null);
    setScriptDraft(null);
  };

  const handleRunLocalOcr = async () => {
    if (!selectedFile) return;
    setError(null);
    setLibDraft(null);
    setScriptDraft(null);

    try {
      if (fileKind === 'pdf') {
        setBusyMessage('Starting local OCR for scanned PDF…');
        const result = await runLocalOcrOnPdf(selectedFile, (msg) => setBusyMessage(msg));
        setPageCount(result.pageCount);
        setSuggestedTitle(result.suggestedTitle);
        setRawExtractedText(result.fullText);
        setIsLikelyScannedPdf(false);
        setExtractionLabel(
          `Local OCR (Tesseract.js) · ${Math.min(result.pageCount, 10)} ${
            result.pageCount === 1 ? 'page' : 'pages'
          }`
        );
        if (!result.fullText.trim()) {
          setError('Local OCR did not detect readable text in this PDF.');
        } else {
          populateDraftsFromText(result.fullText, result.suggestedTitle, target);
        }
      } else if (fileKind === 'image') {
        setBusyMessage('Running local OCR in browser…');
        const text = await runLocalOcrOnImage(selectedFile, (pct, status) => {
          setBusyMessage(`Local OCR (${pct}%) — ${status}`);
        });
        setRawExtractedText(text);
        setExtractionLabel('Local OCR (Tesseract.js)');
        if (!text.trim()) {
          setError(
            'Local OCR did not detect readable text in this image. Try a sharper, well-lit photo.'
          );
        } else {
          populateDraftsFromText(text, suggestedTitle || 'Scanned Page', target);
        }
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? `Local OCR failed: ${err.message}`
          : 'Unable to run local OCR on this file.'
      );
    } finally {
      setBusyMessage(null);
    }
  };

  const handleOptionalGeminiScan = async () => {
    if (!selectedFile || fileKind !== 'image') return;
    setError(null);
    setBusyMessage('Reading handwriting with your optional Gemini key…');
    try {
      if (target === 'screenplay') {
        const result = await scanPageForScreenplay(selectedFile);
        setRawExtractedText(result.blocks.map((b) => b.text).join('\n\n'));
        setSuggestedTitle(result.title);
        setExtractionLabel('Optional Gemini Vision');
        setScriptDraft(result);
        setLibDraft(null);
      } else {
        const result = await scanPageForLibrary(selectedFile, target);
        setRawExtractedText(result.content);
        setSuggestedTitle(result.title);
        setExtractionLabel('Optional Gemini Vision');
        setLibDraft({
          title: result.title,
          excerpt: result.excerpt,
          content: result.content,
          tagsInput: result.tags.join(', '),
        });
        setScriptDraft(null);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Optional Gemini scan failed.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleUpdateScriptBlock = (
    blockId: string,
    patch: Partial<Pick<ScreenplayBlock, 'type' | 'text'>>
  ) => {
    setScriptDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        blocks: prev.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
      };
    });
  };

  const handleRemoveScriptBlock = (blockId: string) => {
    setScriptDraft((prev) => {
      if (!prev || prev.blocks.length <= 1) return prev;
      return {
        ...prev,
        blocks: prev.blocks.filter((b) => b.id !== blockId),
      };
    });
  };

  const handleAddScriptBlock = () => {
    setScriptDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        blocks: [...prev.blocks, { id: createBlockId(), type: 'action', text: '' }],
      };
    });
  };

  const handleSaveLibrary = async () => {
    if (!libDraft || target === 'screenplay') return;
    setSaving(true);
    setError(null);
    try {
      const created = await createEntry({
        category: target,
        title: libDraft.title.trim() || 'Imported Document',
        excerpt: libDraft.excerpt.trim(),
        content: libDraft.content.trim(),
        richContent: plainTextToRichHtml(libDraft.content),
        themeId: selectedTheme,
        tags: parseTagsInput(libDraft.tagsInput),
      });
      closeScanner();
      navigate(`/studio/${encodeURIComponent(created.id)}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save imported entry.');
      setSaving(false);
    }
  };

  const handleSaveScreenplay = async () => {
    if (!scriptDraft) return;
    setSaving(true);
    setError(null);
    try {
      const cleanedBlocks = scriptDraft.blocks.filter((b) => b.text.trim().length > 0);
      const finalBlocks =
        cleanedBlocks.length > 0
          ? cleanedBlocks
          : [{ id: createBlockId(), type: 'scene_heading' as ScreenplayElementType, text: 'INT. LOCATION - DAY' }];

      const created = await createScreenplay(scriptDraft.title.trim() || 'Imported Screenplay');
      await updateScreenplay(created.id, {
        title: scriptDraft.title.trim() || 'Imported Screenplay',
        author: scriptDraft.author.trim(),
        logline: scriptDraft.logline.trim(),
        blocks: finalBlocks,
      });

      if (selectedTheme !== preferences.globalTheme) {
        setGlobalTheme(selectedTheme);
      }

      closeScanner();
      navigate(`/screenplay/${encodeURIComponent(created.id)}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save imported screenplay.');
      setSaving(false);
    }
  };

  const extractedWordCount = useMemo(
    () => (libDraft ? countWords(libDraft.content) : 0),
    [libDraft]
  );

  if (!scannerOpen) return null;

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
              <FileUp size={13} aria-hidden="true" />
              <span>Local PDF &amp; Document Import Studio</span>
            </span>
            <h2 id="scanner-modal-title" className="scanner-modal__title">
              Import PDFs &amp; Pages Locally
            </h2>
          </div>

          <button
            type="button"
            className="library-modal__close"
            onClick={closeScanner}
            aria-label="Close Import Studio"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="scanner-modal__body">
          {/* Privacy Assurance Banner */}
          <div className="import-privacy-bar">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              <strong>100% Local Processing:</strong> Ordinary PDFs and local OCR run directly in
              your browser — no API key required and your documents are never uploaded.
            </span>
          </div>

          {/* Step 1: Select PDF or Image */}
          <div className="scanner-upload-area">
            <input
              ref={pdfInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              aria-label="Select PDF document to import"
              onChange={(e) => void handlePdfChosen(e)}
            />
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Upload image for local OCR"
              onChange={handleImageChosen}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              aria-label="Take photo for local OCR"
              onChange={handleImageChosen}
            />

            <div className="scanner-dropzone">
              <p className="scanner-dropzone__text">
                Select a text-based PDF (including exported My Tales PDFs) for instant local
                extraction, or upload a scanned PDF / photo for browser-native OCR.
              </p>
              <div className="scanner-dropzone__btns">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={Boolean(busyMessage)}
                  onClick={() => pdfInputRef.current?.click()}
                >
                  <FileText size={15} aria-hidden="true" />
                  <span>Select PDF</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={Boolean(busyMessage)}
                  onClick={() => imageInputRef.current?.click()}
                >
                  <ImageIcon size={15} aria-hidden="true" />
                  <span>Upload Image</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={Boolean(busyMessage)}
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera size={15} aria-hidden="true" />
                  <span>Take Photo</span>
                </button>
              </div>
            </div>

            {/* Selected File Summary */}
            {selectedFile && (
              <div className="import-file-pill">
                <div className="import-file-pill__info">
                  <FileText size={15} aria-hidden="true" />
                  <span className="import-file-pill__name">{selectedFile.name}</span>
                  {extractionLabel && (
                    <span className="import-file-pill__badge">{extractionLabel}</span>
                  )}
                </div>
                {fileKind === 'image' && (
                  <div className="import-file-pill__actions">
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={Boolean(busyMessage)}
                      onClick={() => void handleRunLocalOcr()}
                    >
                      <ScanText size={14} aria-hidden="true" />
                      <span>Run Local OCR</span>
                    </button>
                    {hasOptionalGeminiKey && (
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={Boolean(busyMessage)}
                        onClick={() => void handleOptionalGeminiScan()}
                        title="Optional cloud vision using your personal Gemini key from Settings"
                      >
                        <Sparkles size={14} aria-hidden="true" />
                        <span>Optional Gemini Vision</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Image preview when uploading a photo */}
            {previewUrl && (
              <div className="scanner-preview-box">
                <img
                  src={previewUrl}
                  alt="Selected page preview"
                  className="scanner-preview-img"
                />
                <p className="import-ocr-hint">
                  Local OCR uses Tesseract.js in WebAssembly (first run caches the English language
                  model locally). Works best on printed text and clear handwriting.
                </p>
              </div>
            )}

            {/* Scanned / Image-Only PDF Detection Banner */}
            {isLikelyScannedPdf && !busyMessage && (
              <div className="scanner-key-banner" role="status">
                <div className="scanner-key-banner__text">
                  <AlertCircle size={16} className="scanner-key-banner__icon" aria-hidden="true" />
                  <div>
                    <strong>Scanned or Image-Only PDF Detected</strong>
                    <p>
                      This PDF contains little or no embedded text ({pageCount}{' '}
                      {pageCount === 1 ? 'page' : 'pages'}). Run browser-local OCR with Tesseract.js
                      to extract its text on your device.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-primary scanner-key-banner__cta"
                  onClick={() => void handleRunLocalOcr()}
                >
                  <ScanText size={14} aria-hidden="true" />
                  <span>Run Local OCR</span>
                </button>
              </div>
            )}

            {busyMessage && (
              <div className="import-progress-bar" role="status" aria-live="polite">
                <Loader2 size={15} className="spin" aria-hidden="true" />
                <span>{busyMessage}</span>
              </div>
            )}
          </div>

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}

          {/* Step 2: Choose Destination (Story / Library Category or Screenplay) */}
          <fieldset className="category-picker">
            <legend className="field-label">Import destination</legend>
            <div className="category-picker__grid">
              {LIBRARY_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-pill ${target === cat.id ? 'category-pill--active' : ''}`}
                  onClick={() => handleTargetChange(cat.id)}
                  aria-pressed={target === cat.id}
                >
                  <CategoryIcon category={cat.id} size={14} />
                  <span>{cat.shortLabel}</span>
                </button>
              ))}
              <button
                type="button"
                className={`category-pill ${target === 'screenplay' ? 'category-pill--active' : ''}`}
                onClick={() => handleTargetChange('screenplay')}
                aria-pressed={target === 'screenplay'}
              >
                <Clapperboard size={14} aria-hidden="true" />
                <span>Screenplay</span>
              </button>
            </div>
          </fieldset>

          {/* Step 3A: Preview & Edit Imported Library / Story Entry */}
          {libDraft && (
            <div className="scanner-result">
              <div className="scanner-result__header">
                <h3 className="scanner-result__heading">Preview &amp; Format Story</h3>
                <span className="import-meta-pill">
                  {extractedWordCount.toLocaleString()} words
                  {pageCount > 0 ? ` · ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : ''}
                </span>
              </div>

              <div className="field-group">
                <label htmlFor="import-lib-title" className="field-label">
                  Title
                </label>
                <input
                  id="import-lib-title"
                  type="text"
                  className="field-input"
                  value={libDraft.title}
                  onChange={(e) => setLibDraft({ ...libDraft, title: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="import-lib-excerpt" className="field-label">
                  Subtitle / Note (optional)
                </label>
                <input
                  id="import-lib-excerpt"
                  type="text"
                  className="field-input"
                  value={libDraft.excerpt}
                  onChange={(e) => setLibDraft({ ...libDraft, excerpt: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="import-lib-content" className="field-label">
                  Extracted Content (paragraph breaks preserved — edit freely before saving)
                </label>
                <textarea
                  id="import-lib-content"
                  rows={8}
                  className="field-textarea"
                  value={libDraft.content}
                  onChange={(e) => setLibDraft({ ...libDraft, content: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="import-lib-tags" className="field-label">
                  Tags
                </label>
                <input
                  id="import-lib-tags"
                  type="text"
                  className="field-input"
                  value={libDraft.tagsInput}
                  onChange={(e) => setLibDraft({ ...libDraft, tagsInput: e.target.value })}
                />
              </div>

              {/* Step 4: Theme Picker */}
              <fieldset className="import-theme-picker">
                <legend className="field-label">
                  <Palette size={13} aria-hidden="true" /> Apply story theme
                </legend>
                <div className="import-theme-grid">
                  {ALL_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      className={`import-theme-chip ${
                        selectedTheme === theme.id ? 'import-theme-chip--active' : ''
                      }`}
                      onClick={() => setSelectedTheme(theme.id)}
                      aria-pressed={selectedTheme === theme.id}
                    >
                      <span
                        className="import-theme-swatch"
                        style={{ backgroundColor: theme.swatches.accent }}
                        aria-hidden="true"
                      />
                      <span>{theme.name}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="scanner-result__footer">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={saving || !libDraft.content.trim()}
                  onClick={() => void handleSaveLibrary()}
                >
                  {saving ? 'Saving locally…' : 'Save & Open in Writing Studio'}
                </button>
              </div>
            </div>
          )}

          {/* Step 3B: Preview & Manually Correct Structured Screenplay */}
          {scriptDraft && (
            <div className="scanner-result">
              <div className="scanner-result__header">
                <h3 className="scanner-result__heading">Preview &amp; Correct Screenplay</h3>
                <span className="import-meta-pill">
                  {scriptDraft.blocks.length}{' '}
                  {scriptDraft.blocks.length === 1 ? 'block' : 'blocks'}
                </span>
              </div>

              <p className="import-sp-disclaimer">
                Automatic screenplay classification is a starting point — adjust any element type or
                line below before saving to Screenplay Studio.
              </p>

              <div className="field-row">
                <div className="field-group field-group--grow">
                  <label htmlFor="import-sp-title" className="field-label">
                    Script Title
                  </label>
                  <input
                    id="import-sp-title"
                    type="text"
                    className="field-input"
                    value={scriptDraft.title}
                    onChange={(e) => setScriptDraft({ ...scriptDraft, title: e.target.value })}
                  />
                </div>
                <div className="field-group field-group--grow">
                  <label htmlFor="import-sp-author" className="field-label">
                    Author (optional)
                  </label>
                  <input
                    id="import-sp-author"
                    type="text"
                    className="field-input"
                    value={scriptDraft.author}
                    onChange={(e) => setScriptDraft({ ...scriptDraft, author: e.target.value })}
                  />
                </div>
              </div>

              <div className="scanner-blocks-editor" aria-label="Editable screenplay blocks">
                {scriptDraft.blocks.map((block, index) => (
                  <div key={block.id} className="scanner-block-edit-row">
                    <select
                      className="scanner-block-select"
                      aria-label={`Element type for block ${index + 1}`}
                      value={block.type}
                      onChange={(e) =>
                        handleUpdateScriptBlock(block.id, {
                          type: e.target.value as ScreenplayElementType,
                        })
                      }
                    >
                      {SCREENPLAY_ELEMENTS.map((el) => (
                        <option key={el.type} value={el.type}>
                          {el.shortLabel}
                        </option>
                      ))}
                    </select>

                    <textarea
                      rows={block.text.length > 72 ? 2 : 1}
                      className="scanner-block-input"
                      aria-label={`Text for block ${index + 1}`}
                      value={block.text}
                      onChange={(e) =>
                        handleUpdateScriptBlock(block.id, { text: e.target.value })
                      }
                    />

                    <button
                      type="button"
                      className="scanner-block-del"
                      onClick={() => handleRemoveScriptBlock(block.id)}
                      disabled={scriptDraft.blocks.length <= 1}
                      aria-label={`Remove block ${index + 1}`}
                      title="Remove block"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleAddScriptBlock}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add Block</span>
                </button>
              </div>

              {/* Step 4: Theme Picker */}
              <fieldset className="import-theme-picker">
                <legend className="field-label">
                  <Palette size={13} aria-hidden="true" /> Apply studio theme
                </legend>
                <div className="import-theme-grid">
                  {ALL_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      className={`import-theme-chip ${
                        selectedTheme === theme.id ? 'import-theme-chip--active' : ''
                      }`}
                      onClick={() => setSelectedTheme(theme.id)}
                      aria-pressed={selectedTheme === theme.id}
                    >
                      <span
                        className="import-theme-swatch"
                        style={{ backgroundColor: theme.swatches.accent }}
                        aria-hidden="true"
                      />
                      <span>{theme.name}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="scanner-result__footer">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={saving}
                  onClick={() => void handleSaveScreenplay()}
                >
                  {saving ? 'Saving locally…' : 'Save & Open in Screenplay Studio'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
