import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { Check, CloudOff, Eye, EyeOff, Feather, Loader2, Mic, Palette, PanelLeft, Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useSettings } from '../context/SettingsContext';
import { ALL_THEMES, type StoryThemeId } from '../config/themes';
import { ExportMenu } from '../components/shared/ExportMenu';
import { ThemeAtmosphere } from '../components/themes/ThemeAtmosphere';
import {
  CATEGORY_META_MAP,
  countCharacters,
  countParagraphs,
  countWords,
  estimateReadingMinutes,
  plainTextToHtml,
  type LibraryCategory,
} from '../types/library';
import { DocumentSidebar } from '../components/studio/DocumentSidebar';
import { StudioToolbar } from '../components/studio/StudioToolbar';
import { DocumentInfoPanel } from '../components/studio/DocumentInfoPanel';
import {
  WhisperDictationPanel,
  type InsertionPlacement,
  type TranscriptionMode,
} from '../components/studio/WhisperDictationPanel';
import './WritingStudio.css';

type SaveStatus = 'saved' | 'dirty' | 'saving' | 'error';

const AUTOSAVE_DELAY_MS = 650;

interface PendingDraft {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  richContent: string;
}

export function WritingStudioPage() {
  const { entryId } = useParams<{ entryId?: string }>();
  const navigate = useNavigate();
  const {
    entries,
    loading,
    createEntry,
    updateEntry,
    removeEntry,
    markEntryOpened,
  } = useLibrary();
  const { preferences, setCleanWritingMode, triggerThemeTransition } = useSettings();

  const [focusMode, setFocusMode] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [dictationOpen, setDictationOpen] = useState(false);
  const [mobileDocsOpen, setMobileDocsOpen] = useState(false);

  const [titleDraft, setTitleDraft] = useState('');
  const [excerptDraft, setExcerptDraft] = useState('');
  const [plainTextDraft, setPlainTextDraft] = useState('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  const autosaveTimerRef = useRef<number | null>(null);
  const pendingDraftRef = useRef<PendingDraft | null>(null);
  const loadedEntryIdRef = useRef<string | null>(null);

  // Resolve the active document: explicit URL param -> most recently opened document
  const activeEntry = useMemo(() => {
    if (entryId) {
      const match = entries.find((item) => item.id === entryId);
      if (match) return match;
    }
    if (entries.length === 0) return null;
    return [...entries].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt))[0];
  }, [entries, entryId]);

  const flushPendingSave = useCallback(async () => {
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    const draft = pendingDraftRef.current;
    if (!draft) return;

    pendingDraftRef.current = null;
    setSaveStatus('saving');
    try {
      await updateEntry(draft.id, {
        title: draft.title,
        excerpt: draft.excerpt,
        content: draft.content,
        richContent: draft.richContent,
      });
      setSaveStatus('saved');
      setLastSavedTime(
        new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
      );
    } catch {
      setSaveStatus('error');
    }
  }, [updateEntry]);

  const scheduleAutosave = useCallback(
    (draft: PendingDraft) => {
      pendingDraftRef.current = draft;
      setSaveStatus('dirty');
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current);
      }
      autosaveTimerRef.current = window.setTimeout(() => {
        void flushPendingSave();
      }, AUTOSAVE_DELAY_MS);
    },
    [flushPendingSave]
  );

  const editorExtensions = useMemo(
    () => [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Placeholder.configure({
        placeholder: 'Begin writing your story, scene, or reflection…',
      }),
    ],
    []
  );

  const editor = useEditor({
    extensions: editorExtensions,
    content: '<p></p>',
    editorProps: {
      attributes: {
        class: 'studio-prose',
        'aria-label': 'Manuscript rich-text editor',
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const currentId = loadedEntryIdRef.current;
      if (!currentId) return;
      const html = currentEditor.getHTML();
      const plain = currentEditor.getText({ blockSeparator: '\n\n' });
      setPlainTextDraft(plain);
      scheduleAutosave({
        id: currentId,
        title: titleDraftRef.current,
        excerpt: excerptDraftRef.current,
        content: plain,
        richContent: html,
      });
    },
  });

  // Keep refs of title & excerpt so TipTap's onUpdate always reads fresh values
  const titleDraftRef = useRef(titleDraft);
  const excerptDraftRef = useRef(excerptDraft);
  useEffect(() => {
    titleDraftRef.current = titleDraft;
  }, [titleDraft]);
  useEffect(() => {
    excerptDraftRef.current = excerptDraft;
  }, [excerptDraft]);

  // Flush any pending save on unmount
  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current);
      }
      const draft = pendingDraftRef.current;
      if (draft) {
        pendingDraftRef.current = null;
        void updateEntry(draft.id, {
          title: draft.title,
          excerpt: draft.excerpt,
          content: draft.content,
          richContent: draft.richContent,
        });
      }
    };
  }, [updateEntry]);

  // Sync editor content whenever the selected document changes
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    if (!activeEntry) {
      loadedEntryIdRef.current = null;
      setTitleDraft('');
      setExcerptDraft('');
      setPlainTextDraft('');
      editor.chain().setContent('<p></p>', { emitUpdate: false }).run();
      return;
    }

    if (loadedEntryIdRef.current === activeEntry.id) return;

    loadedEntryIdRef.current = activeEntry.id;
    setTitleDraft(activeEntry.title);
    setExcerptDraft(activeEntry.excerpt);
    setPlainTextDraft(activeEntry.content);
    setSaveStatus('saved');
    setLastSavedTime(
      new Date(activeEntry.updatedAt).toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      })
    );

    const html = activeEntry.richContent ?? plainTextToHtml(activeEntry.content);
    editor.chain().setContent(html, { emitUpdate: false }).run();
    void markEntryOpened(activeEntry.id);
  }, [activeEntry, editor, markEntryOpened]);

  const handleSelectDocument = async (id: string) => {
    if (id === loadedEntryIdRef.current) {
      setMobileDocsOpen(false);
      return;
    }
    await flushPendingSave();
    setMobileDocsOpen(false);
    navigate(`/studio/${encodeURIComponent(id)}`);
  };

  const handleCreateDocument = async (category: LibraryCategory) => {
    await flushPendingSave();
    const created = await createEntry({
      category,
      title: 'Untitled Manuscript',
      excerpt: '',
      content: '',
      richContent: '<p></p>',
      tags: [],
    });
    setMobileDocsOpen(false);
    navigate(`/studio/${encodeURIComponent(created.id)}`);
    window.setTimeout(() => {
      if (editor && !editor.isDestroyed) {
        editor.chain().focus('start').run();
      }
    }, 60);
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitleDraft(nextTitle);
    titleDraftRef.current = nextTitle;
    if (!activeEntry || !editor) return;
    scheduleAutosave({
      id: activeEntry.id,
      title: nextTitle,
      excerpt: excerptDraftRef.current,
      content: editor.getText({ blockSeparator: '\n\n' }),
      richContent: editor.getHTML(),
    });
  };

  const handleExcerptChange = (nextExcerpt: string) => {
    setExcerptDraft(nextExcerpt);
    excerptDraftRef.current = nextExcerpt;
    if (!activeEntry || !editor) return;
    scheduleAutosave({
      id: activeEntry.id,
      title: titleDraftRef.current,
      excerpt: nextExcerpt,
      content: editor.getText({ blockSeparator: '\n\n' }),
      richContent: editor.getHTML(),
    });
  };

  const handleUpdateMeta = (patch: {
    category?: LibraryCategory;
    tags?: string[];
    pinned?: boolean;
    themeId?: StoryThemeId;
  }) => {
    if (!activeEntry) return;
    void updateEntry(activeEntry.id, patch);
  };

  const handleStoryThemeChange = (nextTheme: StoryThemeId) => {
    if (!activeEntry) return;
    void updateEntry(activeEntry.id, { themeId: nextTheme });
    triggerThemeTransition(nextTheme);
  };

  // Keyboard shortcut: Alt+Shift+V toggles Voice Dictation inside Writing Studio
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'v' && activeEntry) {
        event.preventDefault();
        setDictationOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEntry]);

  const handleInsertDictation = (
    text: string,
    _mode: TranscriptionMode,
    placement: InsertionPlacement
  ) => {
    if (!editor || editor.isDestroyed || !activeEntry) return;
    const htmlChunk = plainTextToHtml(text);
    if (placement === 'cursor') {
      editor.chain().focus().insertContent(htmlChunk).run();
    } else {
      editor.chain().focus('end').insertContent(htmlChunk).run();
    }
  };

  const handleStartWithVoice = async () => {
    await handleCreateDocument('story');
    setDictationOpen(true);
  };

  const handleDeleteActive = async () => {
    if (!activeEntry) return;
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    pendingDraftRef.current = null;
    const deletedId = activeEntry.id;
    loadedEntryIdRef.current = null;
    await removeEntry(deletedId);
    setInfoOpen(false);
    navigate('/studio', { replace: true });
  };

  const wordCount = useMemo(() => countWords(plainTextDraft), [plainTextDraft]);
  const charCount = useMemo(() => countCharacters(plainTextDraft), [plainTextDraft]);
  const paragraphCount = useMemo(() => countParagraphs(plainTextDraft), [plainTextDraft]);
  const readingMinutes = useMemo(() => estimateReadingMinutes(wordCount), [wordCount]);

  const activeCategoryMeta = activeEntry ? CATEGORY_META_MAP[activeEntry.category] : null;

  return (
    <div
      className={`studio-layout animate-enter ${focusMode ? 'studio-layout--focus' : ''} ${
        infoOpen ? 'studio-layout--info-open' : ''
      }`}
    >
      {/* Mobile Drawer Backdrop */}
      {mobileDocsOpen && (
        <div
          className="studio-mobile-backdrop"
          onClick={() => setMobileDocsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Manuscript List */}
      {!focusMode && (
        <div className={`studio-sidebar-wrap ${mobileDocsOpen ? 'studio-sidebar-wrap--open' : ''}`}>
          <DocumentSidebar
            entries={entries}
            activeId={activeEntry?.id ?? null}
            onSelect={(id) => void handleSelectDocument(id)}
            onCreateNew={(cat) => void handleCreateDocument(cat)}
          />
        </div>
      )}

      {/* Center Writing Canvas */}
      <section className="studio-workspace" aria-label="Writing workspace">
        {loading ? (
          <div className="studio-empty">
            <p className="studio-empty__text">Preparing your writing desk…</p>
          </div>
        ) : !activeEntry ? (
          <div className="studio-empty">
            <span className="studio-empty__icon" aria-hidden="true">
              <Feather size={26} strokeWidth={1.6} />
            </span>
            <h1 className="studio-empty__title">Your Writing Desk Awaits</h1>
            <p className="studio-empty__text">
              Start a new manuscript with rich formatting, continuous local autosave, and live word
              counts — stored privately in IndexedDB.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => void handleCreateDocument('story')}
              >
                <Plus size={16} aria-hidden="true" />
                <span>Start New Manuscript</span>
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => void handleStartWithVoice()}
              >
                <Mic size={16} aria-hidden="true" />
                <span>Start with Voice Dictation</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Studio Header Bar */}
            <div className="studio-header">
              <div className="studio-header__left">
                {!focusMode && (
                  <button
                    type="button"
                    className="studio-mobile-docs-btn"
                    onClick={() => setMobileDocsOpen(true)}
                    aria-label="Open documents list"
                  >
                    <PanelLeft size={16} aria-hidden="true" />
                    <span>Docs</span>
                  </button>
                )}

                {activeCategoryMeta && (
                  <span className="studio-header__category">{activeCategoryMeta.label}</span>
                )}
              </div>

              <div className="studio-header__right">
                <button
                  type="button"
                  className={`studio-clean-btn ${dictationOpen ? 'studio-clean-btn--active' : ''}`}
                  onClick={() => setDictationOpen((open) => !open)}
                  aria-pressed={dictationOpen}
                  title="On-device Whisper Voice Dictation (Alt+Shift+V)"
                >
                  <Mic size={13} aria-hidden="true" />
                  <span>Voice</span>
                </button>

                <label className="studio-theme-picker" title="Story paper theme (never alters story text)">
                  <Palette size={13} aria-hidden="true" />
                  <select
                    className="studio-theme-select"
                    value={activeEntry.themeId ?? preferences.globalTheme}
                    aria-label="Story theme"
                    onChange={(e) => handleStoryThemeChange(e.target.value as StoryThemeId)}
                  >
                    {ALL_THEMES.map((theme) => (
                      <option key={theme.id} value={theme.id}>
                        {theme.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className={`studio-clean-btn ${
                    preferences.cleanWritingMode ? 'studio-clean-btn--active' : ''
                  }`}
                  onClick={() => setCleanWritingMode(!preferences.cleanWritingMode)}
                  aria-pressed={preferences.cleanWritingMode}
                  title={
                    preferences.cleanWritingMode
                      ? 'Show decorative theme watermarks'
                      : 'Clean Writing Mode: hide decorative watermarks'
                  }
                >
                  {preferences.cleanWritingMode ? (
                    <EyeOff size={13} aria-hidden="true" />
                  ) : (
                    <Eye size={13} aria-hidden="true" />
                  )}
                  <span>{preferences.cleanWritingMode ? 'Clean On' : 'Clean'}</span>
                </button>

                <ExportMenu
                  pdfLabel="Professional PDF"
                  pdfSubLabel="Clean literary .pdf"
                  designedPdfLabel="Designed Themed PDF"
                  designedPdfSubLabel="Story theme edition .pdf"
                  onExportPdf={async () => {
                    const { exportManuscriptToPdf } = await import('../utils/exportDocuments');
                    exportManuscriptToPdf({
                      title: titleDraft || activeEntry.title,
                      excerpt: excerptDraft,
                      plainText: plainTextDraft,
                      richHtml: editor?.getHTML(),
                      themeId: activeEntry.themeId ?? preferences.globalTheme,
                    });
                  }}
                  onExportDesignedPdf={async () => {
                    const { exportManuscriptToDesignedPdf } = await import(
                      '../utils/exportDocuments'
                    );
                    exportManuscriptToDesignedPdf({
                      title: titleDraft || activeEntry.title,
                      excerpt: excerptDraft,
                      plainText: plainTextDraft,
                      richHtml: editor?.getHTML(),
                      themeId: activeEntry.themeId ?? preferences.globalTheme,
                    });
                  }}
                  onExportDocx={async () => {
                    const { exportManuscriptToDocx } = await import('../utils/exportDocuments');
                    await exportManuscriptToDocx({
                      title: titleDraft || activeEntry.title,
                      excerpt: excerptDraft,
                      plainText: plainTextDraft,
                      richHtml: editor?.getHTML(),
                      themeId: activeEntry.themeId ?? preferences.globalTheme,
                    });
                  }}
                />

                <div className="studio-save-status" role="status" aria-live="polite">
                  {saveStatus === 'saving' && (
                    <>
                      <Loader2 size={13} className="spin" aria-hidden="true" />
                      <span>Saving locally…</span>
                    </>
                  )}
                  {saveStatus === 'dirty' && <span>Unsaved changes…</span>}
                  {saveStatus === 'saved' && (
                    <>
                      <Check size={13} className="studio-save-status__ok" aria-hidden="true" />
                      <span>Saved locally{lastSavedTime ? ` · ${lastSavedTime}` : ''}</span>
                    </>
                  )}
                  {saveStatus === 'error' && (
                    <>
                      <CloudOff size={13} className="studio-save-status__err" aria-hidden="true" />
                      <span>Save failed — retry by editing</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Formatting Toolbar */}
            <StudioToolbar
              editor={editor}
              focusMode={focusMode}
              infoOpen={infoOpen}
              onToggleFocusMode={() => setFocusMode((f) => !f)}
              onToggleInfo={() => setInfoOpen((open) => !open)}
            />

            {/* On-Device Whisper Voice Dictation Panel (Version 3.4 Integration) */}
            <WhisperDictationPanel
              open={dictationOpen}
              documentTitle={titleDraft || activeEntry.title}
              documentCategoryLabel={activeCategoryMeta?.label}
              onClose={() => setDictationOpen(false)}
              onInsertText={handleInsertDictation}
            />

            {/* Manuscript Page (supports independent per-story themes & watermarks without altering content) */}
            <div
              className="studio-paper"
              data-story-theme={activeEntry.themeId ?? 'neutral'}
            >
              <ThemeAtmosphere
                themeId={activeEntry.themeId ?? preferences.globalTheme}
                surface="paper"
                disabled={preferences.cleanWritingMode}
              />
              <input
                type="text"
                className="studio-title-input"
                value={titleDraft}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Untitled Manuscript"
                aria-label="Manuscript title"
              />

              <input
                type="text"
                className="studio-excerpt-input"
                value={excerptDraft}
                onChange={(e) => handleExcerptChange(e.target.value)}
                placeholder={activeCategoryMeta?.excerptPlaceholder ?? 'Add a subtitle or note…'}
                aria-label="Manuscript subtitle or premise"
              />

              <div className="studio-editor-container">
                <EditorContent editor={editor} />
              </div>
            </div>

            {/* Live Status Footer */}
            <footer className="studio-statusbar" aria-label="Document statistics">
              <div className="studio-statusbar__stats">
                <span>
                  <strong>{wordCount.toLocaleString()}</strong>{' '}
                  {wordCount === 1 ? 'word' : 'words'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong>{charCount.toLocaleString()}</strong> characters
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong>{paragraphCount}</strong>{' '}
                  {paragraphCount === 1 ? 'paragraph' : 'paragraphs'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {readingMinutes > 0 ? `~${readingMinutes} min read` : 'Less than 1 min'}
                </span>
              </div>

              <span className="studio-statusbar__hint">Autosave active</span>
            </footer>
          </>
        )}
      </section>

      {/* Right Document Info Panel */}
      {infoOpen && activeEntry && (
        <DocumentInfoPanel
          entry={activeEntry}
          wordCount={wordCount}
          charCount={charCount}
          paragraphCount={paragraphCount}
          readingMinutes={readingMinutes}
          onClose={() => setInfoOpen(false)}
          onUpdateMeta={handleUpdateMeta}
          onDelete={handleDeleteActive}
        />
      )}
    </div>
  );
}
