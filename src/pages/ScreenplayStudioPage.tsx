import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Clapperboard, CloudOff, FileUp, Loader2, Palette, PanelLeft, Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useScreenplays } from '../context/ScreenplayContext';
import { useScanner } from '../context/ScannerContext';
import { PAGE_THEMES, resolvePageTheme, type PageThemeId } from '../config/pageThemes';
import {
  SCREENPLAY_ELEMENT_MAP,
  countScreenplayWords,
  createBlockId,
  estimateScreenplayPages,
  extractCharacterNames,
  extractScenes,
  type ScreenplayBlock,
  type ScreenplayElementType,
} from '../types/screenplay';
import { SceneNavigator } from '../components/screenplay/SceneNavigator';
import { ScreenplayToolbar } from '../components/screenplay/ScreenplayToolbar';
import { ScreenplayEditor } from '../components/screenplay/ScreenplayEditor';
import { ExportMenu } from '../components/shared/ExportMenu';
import { PageSketch } from '../components/shared/PageSketch';
import './ScreenplayStudio.css';

type SaveStatus = 'saved' | 'dirty' | 'saving' | 'error';

const AUTOSAVE_DELAY_MS = 650;

interface PendingScriptDraft {
  id: string;
  title: string;
  author: string;
  logline: string;
  blocks: ScreenplayBlock[];
}

export interface ScreenplayStudioPageProps {
  /** Optional explicit screenplay ID override (used when embedded inside Bioscope Edition). */
  embeddedScriptId?: string | null;
  /** Optional callback when selecting/creating a screenplay in embedded mode. */
  onSelectEmbeddedScript?: (id: string | null) => void;
}

export function ScreenplayStudioPage({
  embeddedScriptId,
  onSelectEmbeddedScript,
}: ScreenplayStudioPageProps = {}) {
  const { scriptId: routeScriptId } = useParams<{ scriptId?: string }>();
  const scriptId = embeddedScriptId !== undefined ? embeddedScriptId ?? undefined : routeScriptId;
  const isEmbedded = embeddedScriptId !== undefined;
  const navigate = useNavigate();
  const {
    screenplays,
    loading,
    createScreenplay,
    updateScreenplay,
    removeScreenplay,
    markScreenplayOpened,
  } = useScreenplays();
  const { openScanner } = useScanner();

  const [focusMode, setFocusMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [titleDraft, setTitleDraft] = useState('');
  const [authorDraft, setAuthorDraft] = useState('');
  const [loglineDraft, setLoglineDraft] = useState('');
  const [blocksDraft, setBlocksDraft] = useState<ScreenplayBlock[]>([]);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<{
    blockId: string;
    caret: 'start' | 'end';
    nonce: number;
  } | null>(null);

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  const loadedScriptIdRef = useRef<string | null>(null);
  const autosaveTimerRef = useRef<number | null>(null);
  const pendingDraftRef = useRef<PendingScriptDraft | null>(null);

  const activeScript = useMemo(() => {
    if (scriptId) {
      const match = screenplays.find((s) => s.id === scriptId);
      if (match) return match;
    }
    if (screenplays.length === 0) return null;
    return [...screenplays].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt))[0];
  }, [screenplays, scriptId]);

  const requestFocus = useCallback((blockId: string, caret: 'start' | 'end' = 'end') => {
    setFocusRequest((prev) => ({
      blockId,
      caret,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }, []);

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
      await updateScreenplay(draft.id, {
        title: draft.title,
        author: draft.author,
        logline: draft.logline,
        blocks: draft.blocks,
      });
      setSaveStatus('saved');
      setLastSavedTime(
        new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
      );
    } catch {
      setSaveStatus('error');
    }
  }, [updateScreenplay]);

  const scheduleAutosave = useCallback(
    (draft: PendingScriptDraft) => {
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

  // Flush pending save on unmount
  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current);
      }
      const draft = pendingDraftRef.current;
      if (draft) {
        pendingDraftRef.current = null;
        void updateScreenplay(draft.id, {
          title: draft.title,
          author: draft.author,
          logline: draft.logline,
          blocks: draft.blocks,
        });
      }
    };
  }, [updateScreenplay]);

  // Hydrate drafts whenever activeScript switches
  useEffect(() => {
    if (!activeScript) {
      loadedScriptIdRef.current = null;
      setTitleDraft('');
      setAuthorDraft('');
      setLoglineDraft('');
      setBlocksDraft([]);
      setActiveBlockId(null);
      return;
    }

    if (loadedScriptIdRef.current === activeScript.id) return;

    loadedScriptIdRef.current = activeScript.id;
    setTitleDraft(activeScript.title);
    setAuthorDraft(activeScript.author);
    setLoglineDraft(activeScript.logline);
    setBlocksDraft(activeScript.blocks);
    setActiveBlockId(activeScript.blocks[0]?.id ?? null);
    setSaveStatus('saved');
    setLastSavedTime(
      new Date(activeScript.updatedAt).toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      })
    );
    void markScreenplayOpened(activeScript.id);
  }, [activeScript, markScreenplayOpened]);

  const commitDraft = (next: Partial<PendingScriptDraft>) => {
    if (!activeScript) return;
    const merged: PendingScriptDraft = {
      id: activeScript.id,
      title: next.title ?? titleDraft,
      author: next.author ?? authorDraft,
      logline: next.logline ?? loglineDraft,
      blocks: next.blocks ?? blocksDraft,
    };
    if (next.title !== undefined) setTitleDraft(next.title);
    if (next.author !== undefined) setAuthorDraft(next.author);
    if (next.logline !== undefined) setLoglineDraft(next.logline);
    if (next.blocks !== undefined) setBlocksDraft(next.blocks);
    scheduleAutosave(merged);
  };

  const handleCreateScript = async () => {
    await flushPendingSave();
    const created = await createScreenplay('Untitled Screenplay');
    setMobileNavOpen(false);
    if (isEmbedded && onSelectEmbeddedScript) {
      onSelectEmbeddedScript(created.id);
    } else {
      navigate(`/screenplay/${encodeURIComponent(created.id)}`);
    }
    if (created.blocks[0]) {
      setTimeout(() => requestFocus(created.blocks[0].id, 'end'), 60);
    }
  };

  const handleSelectScript = async (id: string) => {
    if (id === loadedScriptIdRef.current) {
      setMobileNavOpen(false);
      return;
    }
    await flushPendingSave();
    setMobileNavOpen(false);
    if (isEmbedded && onSelectEmbeddedScript) {
      onSelectEmbeddedScript(id);
    } else {
      navigate(`/screenplay/${encodeURIComponent(id)}`);
    }
  };

  const handleDeleteScript = async (id: string) => {
    if (id === loadedScriptIdRef.current) {
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
      pendingDraftRef.current = null;
      loadedScriptIdRef.current = null;
    }
    await removeScreenplay(id);
    if (id === scriptId) {
      if (isEmbedded && onSelectEmbeddedScript) {
        onSelectEmbeddedScript(null);
      } else {
        navigate('/screenplay', { replace: true });
      }
    }
  };

  const activeBlock = useMemo(
    () => blocksDraft.find((b) => b.id === activeBlockId) ?? blocksDraft[0] ?? null,
    [blocksDraft, activeBlockId]
  );

  const activeType: ScreenplayElementType = activeBlock?.type ?? 'scene_heading';

  const handleSelectElementType = (nextType: ScreenplayElementType) => {
    if (!activeBlock) return;
    const meta = SCREENPLAY_ELEMENT_MAP[nextType];
    const nextBlocks = blocksDraft.map((b) =>
      b.id === activeBlock.id
        ? { ...b, type: nextType, text: meta.uppercase ? b.text.toUpperCase() : b.text }
        : b
    );
    commitDraft({ blocks: nextBlocks });
    requestFocus(activeBlock.id, 'end');
  };

  const handleInsertSnippet = (snippet: string) => {
    if (!activeBlock) return;
    const nextBlocks = blocksDraft.map((b) => {
      if (b.id !== activeBlock.id) return b;
      const trimmed = b.text.trim();
      const updatedText =
        b.type === 'transition'
          ? snippet
          : trimmed.startsWith('INT.') || trimmed.startsWith('EXT.')
            ? b.text.replace(/^(INT\.\/EXT\.|INT\.|EXT\.)\s*/i, snippet)
            : `${snippet}${b.text}`;
      return { ...b, text: updatedText.toUpperCase() };
    });
    commitDraft({ blocks: nextBlocks });
    requestFocus(activeBlock.id, 'end');
  };

  const handleAddScene = () => {
    if (!activeScript) return;
    const sceneHeadingBlock: ScreenplayBlock = {
      id: createBlockId(),
      type: 'scene_heading',
      text: 'INT. ',
    };
    const actionBlock: ScreenplayBlock = {
      id: createBlockId(),
      type: 'action',
      text: '',
    };
    const nextBlocks = [...blocksDraft, sceneHeadingBlock, actionBlock];
    commitDraft({ blocks: nextBlocks });
    setActiveBlockId(sceneHeadingBlock.id);
    setMobileNavOpen(false);
    setTimeout(() => requestFocus(sceneHeadingBlock.id, 'end'), 40);
  };

  const scenes = useMemo(() => extractScenes(blocksDraft), [blocksDraft]);
  const characters = useMemo(() => extractCharacterNames(blocksDraft), [blocksDraft]);
  const wordCount = useMemo(() => countScreenplayWords(blocksDraft), [blocksDraft]);
  const estimatedPages = useMemo(() => estimateScreenplayPages(blocksDraft), [blocksDraft]);

  const handleMoveScene = (sceneIndex: number, direction: -1 | 1) => {
    const targetIndex = sceneIndex + direction;
    if (targetIndex < 0 || targetIndex >= scenes.length) return;

    const firstIdx = Math.min(sceneIndex, targetIndex);
    const secondIdx = Math.max(sceneIndex, targetIndex);
    const firstScene = scenes[firstIdx];
    const secondScene = scenes[secondIdx];

    const before = blocksDraft.slice(0, firstScene.blockIndex);
    const firstChunk = blocksDraft.slice(firstScene.blockIndex, firstScene.endBlockIndex + 1);
    const secondChunk = blocksDraft.slice(secondScene.blockIndex, secondScene.endBlockIndex + 1);
    const after = blocksDraft.slice(secondScene.endBlockIndex + 1);

    const reordered = [...before, ...secondChunk, ...firstChunk, ...after];
    commitDraft({ blocks: reordered });
  };

  const activePageTheme: PageThemeId = resolvePageTheme(activeScript?.themeId);

  const handleScriptPageThemeChange = (nextTheme: PageThemeId) => {
    if (!activeScript) return;
    void updateScreenplay(activeScript.id, { themeId: nextTheme });
  };

  return (
    <div className={`sp-layout animate-enter ${focusMode ? 'sp-layout--focus' : ''}`}>
      {mobileNavOpen && (
        <div
          className="sp-mobile-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {!focusMode && (
        <div className={`sp-sidebar-wrap ${mobileNavOpen ? 'sp-sidebar-wrap--open' : ''}`}>
          <SceneNavigator
            screenplays={screenplays}
            activeScriptId={activeScript?.id ?? null}
            scenes={scenes}
            activeBlockId={activeBlockId}
            onSelectScript={(id) => void handleSelectScript(id)}
            onCreateScript={() => void handleCreateScript()}
            onDeleteScript={handleDeleteScript}
            onJumpToScene={(blockId) => {
              setActiveBlockId(blockId);
              setMobileNavOpen(false);
              requestFocus(blockId, 'end');
            }}
            onAddScene={handleAddScene}
            onMoveScene={handleMoveScene}
          />
        </div>
      )}

      <section className="sp-workspace" aria-label="Screenplay workspace">
        {loading ? (
          <div className="sp-empty">
            <p className="sp-empty__text">Opening Screenplay Studio…</p>
          </div>
        ) : !activeScript ? (
          <div className="sp-empty">
            <span className="sp-empty__icon" aria-hidden="true">
              <Clapperboard size={26} strokeWidth={1.6} />
            </span>
            <h1 className="sp-empty__title">Professional Screenplay Studio</h1>
            <p className="sp-empty__text">
              Write cinema-formatted scripts with structured Scene Headings, Action, Characters,
              Parentheticals, Dialogue, Transitions, and Shots — complete with automatic transitions,
              character suggestions, and scene navigation.
            </p>
            <div className="sp-empty__actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => void handleCreateScript()}
              >
                <Plus size={16} aria-hidden="true" />
                <span>Start New Screenplay</span>
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => openScanner('screenplay')}
              >
                <FileUp size={15} aria-hidden="true" />
                <span>Import PDF / Script</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="sp-header">
              <div className="sp-header__left">
                {!focusMode && (
                  <button
                    type="button"
                    className="sp-mobile-nav-btn"
                    onClick={() => setMobileNavOpen(true)}
                    aria-label="Open scenes and scripts navigator"
                  >
                    <PanelLeft size={15} aria-hidden="true" />
                    <span>Scenes</span>
                  </button>
                )}
                <span className="sp-header__badge">Structured Screenplay</span>
              </div>

              <div className="sp-header__right">
                <label
                  className="page-theme-picker"
                  title="Script page style (applies only to this screenplay page)"
                >
                  <Palette size={13} aria-hidden="true" />
                  <select
                    className="page-theme-picker__select"
                    aria-label="Screenplay page style"
                    value={activePageTheme}
                    onChange={(e) => handleScriptPageThemeChange(e.target.value as PageThemeId)}
                  >
                    {PAGE_THEMES.map((theme) => (
                      <option key={theme.id} value={theme.id}>
                        {theme.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="sp-action-btn"
                  onClick={() => openScanner('screenplay')}
                  title="Import PDF or scan script locally (no API key needed)"
                >
                  <FileUp size={14} aria-hidden="true" />
                  <span>Import PDF</span>
                </button>

                <ExportMenu
                  pdfLabel="Industry Screenplay PDF"
                  pdfSubLabel="Title page + Courier 12pt .pdf"
                  designedPdfLabel="Designed Cinema PDF"
                  designedPdfSubLabel="Vintage sepia edition .pdf"
                  onExportPdf={async () => {
                    const { exportScreenplayToPdf } = await import('../utils/exportDocuments');
                    exportScreenplayToPdf({
                      title: titleDraft || activeScript.title,
                      author: authorDraft,
                      logline: loglineDraft,
                      blocks: blocksDraft,
                    });
                  }}
                  onExportDesignedPdf={async () => {
                    const { exportScreenplayToDesignedPdf } = await import(
                      '../utils/exportDocuments'
                    );
                    exportScreenplayToDesignedPdf({
                      title: titleDraft || activeScript.title,
                      author: authorDraft,
                      logline: loglineDraft,
                      blocks: blocksDraft,
                    });
                  }}
                  onExportDocx={async () => {
                    const { exportScreenplayToDocx } = await import('../utils/exportDocuments');
                    await exportScreenplayToDocx({
                      title: titleDraft || activeScript.title,
                      author: authorDraft,
                      logline: loglineDraft,
                      blocks: blocksDraft,
                    });
                  }}
                />

                <div className="sp-save-status" role="status" aria-live="polite">
                  {saveStatus === 'saving' && (
                    <>
                      <Loader2 size={13} className="spin" aria-hidden="true" />
                      <span>Saving script…</span>
                    </>
                  )}
                  {saveStatus === 'dirty' && <span>Unsaved changes…</span>}
                  {saveStatus === 'saved' && (
                    <>
                      <Check size={13} className="sp-save-status__ok" aria-hidden="true" />
                      <span>Saved locally{lastSavedTime ? ` · ${lastSavedTime}` : ''}</span>
                    </>
                  )}
                  {saveStatus === 'error' && (
                    <>
                      <CloudOff size={13} className="sp-save-status__err" aria-hidden="true" />
                      <span>Save failed</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <ScreenplayToolbar
              activeType={activeType}
              focusMode={focusMode}
              onSelectType={handleSelectElementType}
              onInsertSnippet={handleInsertSnippet}
              onAddScene={handleAddScene}
              onToggleFocusMode={() => setFocusMode((f) => !f)}
            />

            {/* Screenplay Title Header + Structured Sheet (Optional minimal page-only style) */}
            <div className="sp-sheet-scroll">
              <div className="sp-sheet" data-page-theme={activePageTheme}>
                <PageSketch themeId={activePageTheme} />
                <div className="sp-title-block">
                  <input
                    type="text"
                    className="sp-title-input"
                    value={titleDraft}
                    onChange={(e) => commitDraft({ title: e.target.value })}
                    placeholder="UNTITLED SCREENPLAY"
                    aria-label="Screenplay title"
                  />
                  <div className="sp-title-meta">
                    <input
                      type="text"
                      className="sp-meta-input"
                      value={authorDraft}
                      onChange={(e) => commitDraft({ author: e.target.value })}
                      placeholder="Written by…"
                      aria-label="Screenplay author"
                    />
                    <input
                      type="text"
                      className="sp-meta-input sp-meta-input--logline"
                      value={loglineDraft}
                      onChange={(e) => commitDraft({ logline: e.target.value })}
                      placeholder="Logline (optional)…"
                      aria-label="Screenplay logline"
                    />
                  </div>
                </div>

                <ScreenplayEditor
                  blocks={blocksDraft}
                  activeBlockId={activeBlockId}
                  focusRequest={focusRequest}
                  onActiveBlockChange={setActiveBlockId}
                  onChangeBlocks={(nextBlocks) => commitDraft({ blocks: nextBlocks })}
                  onRequestFocus={requestFocus}
                />
              </div>
            </div>

            <footer className="sp-statusbar" aria-label="Screenplay metrics">
              <div className="sp-statusbar__stats">
                <span>
                  <strong>{scenes.length}</strong> {scenes.length === 1 ? 'scene' : 'scenes'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong>{characters.length}</strong>{' '}
                  {characters.length === 1 ? 'character' : 'characters'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong>{wordCount.toLocaleString()}</strong> words
                </span>
                <span aria-hidden="true">·</span>
                <span>~{estimatedPages} {estimatedPages === 1 ? 'page' : 'pages'}</span>
              </div>

              <span className="sp-statusbar__hint">
                Enter: Next element · Tab: Cycle type · Ctrl+1–7
              </span>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}
