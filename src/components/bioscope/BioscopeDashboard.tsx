import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Compass,
  Feather,
  FileUp,
  FolderKanban,
  Lightbulb,
  Plus,
  RotateCcw,
  Shuffle,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { useScreenplays } from '../../context/ScreenplayContext';
import { useConnections } from '../../context/ConnectionsContext';
import { useScanner } from '../../context/ScannerContext';
import { useSettings } from '../../context/SettingsContext';
import { getDailyInspirationIndex, INSPIRATION_ITEMS } from '../../config/inspirations';
import { CATEGORY_META_MAP, countWords } from '../../types/library';
import { playPageTurnSound, unlockPageTurnAudio } from '../../utils/pageTurnSound';
import { WritingStudioPage } from '../../pages/WritingStudioPage';
import { ScreenplayStudioPage } from '../../pages/ScreenplayStudioPage';

export type BioscopeSectionId =
  | 'home'
  | 'writing'
  | 'screenplay'
  | 'projects'
  | 'characters'
  | 'inspiration';

interface StickyNoteTab {
  id: BioscopeSectionId;
  label: string;
  colorClass: string;
  folioLeft: string;
  folioRight: string;
}

const STICKY_TABS: StickyNoteTab[] = [
  { id: 'home', label: 'Home', colorClass: 'bioscope-sticky-tab--orange', folioLeft: '01', folioRight: '02' },
  { id: 'writing', label: 'Writing Studio', colorClass: 'bioscope-sticky-tab--yellow', folioLeft: '03', folioRight: '04' },
  { id: 'screenplay', label: 'Screenplay', colorClass: 'bioscope-sticky-tab--blue', folioLeft: '05', folioRight: '06' },
  { id: 'projects', label: 'My Projects', colorClass: 'bioscope-sticky-tab--pink', folioLeft: '07', folioRight: '08' },
  { id: 'characters', label: 'Characters & Notes', colorClass: 'bioscope-sticky-tab--green', folioLeft: '09', folioRight: '10' },
  { id: 'inspiration', label: 'Daily Inspiration', colorClass: 'bioscope-sticky-tab--red', folioLeft: '11', folioRight: '12' },
];

interface CraftExercise {
  title: string;
  focus: string;
  instruction: string;
  duration: string;
}

const CRAFT_EXERCISES: CraftExercise[] = [
  {
    title: 'The Unspoken Objection',
    focus: 'Dialogue & Subtext',
    instruction:
      'Write a 10-line dialogue between two people packing a suitcase. Neither character may mention why one of them is leaving.',
    duration: '8 min',
  },
  {
    title: 'Room Before the Character',
    focus: 'Visual Storytelling',
    instruction:
      'Describe an empty room in four concrete details so the reader immediately knows the occupant’s secret habit or recent loss.',
    duration: '6 min',
  },
  {
    title: 'One Object, Two Meanings',
    focus: 'Symbol & Echo',
    instruction:
      'Introduce an ordinary object in line one (a cracked watch, a folded bus ticket) and return to it at the end with completely changed emotional weight.',
    duration: '10 min',
  },
  {
    title: 'Enter Late, Leave Early',
    focus: 'Scene Pacing',
    instruction:
      'Open a scene thirty seconds after an argument has already ended. Let small gestures carry the remaining tension.',
    duration: '7 min',
  },
  {
    title: 'Three-Line Cinema Action',
    focus: 'Screenplay Clarity',
    instruction:
      'Rewrite an internal thought (“She regretted trusting him”) purely as visible physical action and sound a camera could capture.',
    duration: '5 min',
  },
  {
    title: 'The Wrong Ally',
    focus: 'Character Conflict',
    instruction:
      'Put your protagonist in a small locked space with the one person whose help they desperately need — and least want to ask for.',
    duration: '10 min',
  },
];

interface BioscopeDashboardProps {
  onReplayCover: () => void;
}

export function BioscopeDashboard({ onReplayCover }: BioscopeDashboardProps) {
  const { entries, createEntry, openQuickCapture } = useLibrary();
  const { screenplays, createScreenplay } = useScreenplays();
  const { worlds, characters, createCharacter } = useConnections();
  const { openScanner } = useScanner();
  const { preferences, prefersReducedMotion, setBioscopeSoundEnabled } = useSettings();

  const [activeTab, setActiveTab] = useState<BioscopeSectionId>('home');
  const [displayedTab, setDisplayedTab] = useState<BioscopeSectionId>('home');
  const [turnState, setTurnState] = useState<{
    key: number;
    direction: 'forward' | 'backward';
    active: boolean;
  }>({ key: 0, direction: 'forward', active: false });
  const swapTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (endTimerRef.current !== null) window.clearTimeout(endTimerRef.current);
    };
  }, []);

  // Active document pointers shared seamlessly between My Projects / Home and embedded studios
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [selectedScriptId, setSelectedScriptId] = useState<string | null>(null);

  // My Projects search filter
  const [projectQuery, setProjectQuery] = useState('');

  // Inline quick character form (saves to real IndexedDB via ConnectionsContext)
  const [charName, setCharName] = useState('');
  const [charRole, setCharRole] = useState('');
  const [charSaving, setCharSaving] = useState(false);

  // Refreshable Daily Inspiration state
  const quotes = useMemo(() => INSPIRATION_ITEMS.filter((i) => i.kind === 'quote'), []);
  const prompts = useMemo(() => INSPIRATION_ITEMS.filter((i) => i.kind === 'prompt'), []);
  const [quoteIdx, setQuoteIdx] = useState(() => getDailyInspirationIndex('quote', quotes.length));
  const [promptIdx, setPromptIdx] = useState(() => getDailyInspirationIndex('prompt', prompts.length));
  const [exerciseIdx, setExerciseIdx] = useState(() =>
    getDailyInspirationIndex('prompt', CRAFT_EXERCISES.length)
  );

  const logoUrl = `${import.meta.env.BASE_URL}bioscope/bioscope-logo.jpg`;

  const switchTab = (nextTab: BioscopeSectionId) => {
    if (nextTab === activeTab) return;
    unlockPageTurnAudio();

    const prevIndex = STICKY_TABS.findIndex((t) => t.id === activeTab);
    const nextIndex = STICKY_TABS.findIndex((t) => t.id === nextTab);
    const direction: 'forward' | 'backward' = nextIndex >= prevIndex ? 'forward' : 'backward';

    if (preferences.bioscopeSoundEnabled) {
      playPageTurnSound('page');
    }

    setActiveTab(nextTab);

    if (prefersReducedMotion) {
      setDisplayedTab(nextTab);
      return;
    }

    if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
    if (endTimerRef.current !== null) window.clearTimeout(endTimerRef.current);

    setTurnState((prev) => ({ key: prev.key + 1, direction, active: true }));

    // Swap visible spread at the exact vertical midpoint of the 3D turning page
    swapTimerRef.current = window.setTimeout(() => {
      setDisplayedTab(nextTab);
    }, 320);

    endTimerRef.current = window.setTimeout(() => {
      setTurnState((prev) => ({ ...prev, active: false }));
    }, 760);
  };

  const openStoryInBioscope = (id: string) => {
    setSelectedStoryId(id);
    switchTab('writing');
  };

  const openScriptInBioscope = (id: string) => {
    setSelectedScriptId(id);
    switchTab('screenplay');
  };

  const handleNewStory = async (initialExcerpt = '') => {
    const created = await createEntry({
      category: 'story',
      title: 'Untitled Story',
      excerpt: initialExcerpt,
      content: '',
      richContent: '<p></p>',
      tags: [],
    });
    setSelectedStoryId(created.id);
    switchTab('writing');
  };

  const handleNewScreenplay = async () => {
    const created = await createScreenplay('Untitled Screenplay');
    setSelectedScriptId(created.id);
    switchTab('screenplay');
  };

  const handleQuickAddCharacter = async (event: FormEvent) => {
    event.preventDefault();
    if (!charName.trim()) return;
    setCharSaving(true);
    try {
      await createCharacter({
        name: charName.trim(),
        role: charRole.trim() || 'Character',
        bio: '',
        traits: [],
      });
      setCharName('');
      setCharRole('');
    } finally {
      setCharSaving(false);
    }
  };

  const sortedStories = useMemo(
    () =>
      [...entries].sort((a, b) =>
        (b.lastOpenedAt || b.updatedAt).localeCompare(a.lastOpenedAt || a.updatedAt)
      ),
    [entries]
  );

  const sortedScreenplays = useMemo(
    () =>
      [...screenplays].sort((a, b) =>
        (b.lastOpenedAt || b.updatedAt).localeCompare(a.lastOpenedAt || a.updatedAt)
      ),
    [screenplays]
  );

  const mostRecentWork = useMemo(() => {
    const topStory = sortedStories[0];
    const topScript = sortedScreenplays[0];
    if (!topStory && !topScript) return null;
    if (topStory && !topScript) {
      return { kind: 'story' as const, id: topStory.id, title: topStory.title, meta: `${countWords(topStory.content)} words` };
    }
    if (!topStory && topScript) {
      const scenes = (topScript.blocks ?? []).filter((b) => b.type === 'scene_heading').length;
      return { kind: 'screenplay' as const, id: topScript.id, title: topScript.title || 'Untitled Screenplay', meta: `${scenes} scenes` };
    }
    const storyTime = Date.parse(topStory!.lastOpenedAt || topStory!.updatedAt) || 0;
    const scriptTime = Date.parse(topScript!.lastOpenedAt || topScript!.updatedAt) || 0;
    if (storyTime >= scriptTime) {
      return { kind: 'story' as const, id: topStory!.id, title: topStory!.title, meta: `${countWords(topStory!.content)} words` };
    }
    const scenes = (topScript!.blocks ?? []).filter((b) => b.type === 'scene_heading').length;
    return { kind: 'screenplay' as const, id: topScript!.id, title: topScript!.title || 'Untitled Screenplay', meta: `${scenes} scenes` };
  }, [sortedStories, sortedScreenplays]);

  const filteredStories = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();
    if (!q) return sortedStories;
    return sortedStories.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [sortedStories, projectQuery]);

  const filteredScreenplays = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();
    if (!q) return sortedScreenplays;
    return sortedScreenplays.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.logline ?? '').toLowerCase().includes(q)
    );
  }, [sortedScreenplays, projectQuery]);

  const notesEntries = useMemo(
    () => sortedStories.filter((e) => e.category === 'quote' || e.category === 'idea' || e.category === 'journal'),
    [sortedStories]
  );

  const currentTabMeta = STICKY_TABS.find((t) => t.id === displayedTab) ?? STICKY_TABS[0];
  const currentQuote = quotes[quoteIdx % quotes.length];
  const currentPrompt = prompts[promptIdx % prompts.length];
  const currentExercise = CRAFT_EXERCISES[exerciseIdx % CRAFT_EXERCISES.length];

  const handleShuffleInspiration = () => {
    setQuoteIdx((prev) => (prev + 1 + Math.floor(Math.random() * Math.max(1, quotes.length - 1))) % quotes.length);
    setPromptIdx((prev) => (prev + 1 + Math.floor(Math.random() * Math.max(1, prompts.length - 1))) % prompts.length);
    setExerciseIdx((prev) => (prev + 1) % CRAFT_EXERCISES.length);
  };

  const renderTabIcon = (id: BioscopeSectionId) => {
    switch (id) {
      case 'home':
        return <Compass size={14} aria-hidden="true" />;
      case 'writing':
        return <Feather size={14} aria-hidden="true" />;
      case 'screenplay':
        return <Clapperboard size={14} aria-hidden="true" />;
      case 'projects':
        return <FolderKanban size={14} aria-hidden="true" />;
      case 'characters':
        return <Users size={14} aria-hidden="true" />;
      case 'inspiration':
        return <Lightbulb size={14} aria-hidden="true" />;
    }
  };

  return (
    <div className="bioscope-desk bioscope-workspace">
      {/* Desk Utility Top Bar */}
      <header className="bioscope-topbar">
        <div className="bioscope-topbar__brand">
          <img
            src={logoUrl}
            alt="Bioscope official emblem"
            className="bioscope-topbar__seal"
          />
          <div>
            <div className="bioscope-topbar__title">MY TALES · BIOSCOPE EDITION</div>
            <div className="bioscope-topbar__sub">Every page holds a story · Local-first archive</div>
          </div>
        </div>

        <div className="bioscope-topbar__actions">
          <button
            type="button"
            className="bioscope-desk-pill"
            onClick={() => {
              unlockPageTurnAudio();
              onReplayCover();
            }}
            title="Replay the vintage book opening animation"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Book Cover</span>
          </button>

          <button
            type="button"
            className="bioscope-desk-pill"
            onClick={() => {
              unlockPageTurnAudio();
              const nextEnabled = !preferences.bioscopeSoundEnabled;
              setBioscopeSoundEnabled(nextEnabled);
              if (nextEnabled) {
                playPageTurnSound('page');
              }
            }}
            aria-label={preferences.bioscopeSoundEnabled ? 'Mute page turn sound' : 'Unmute page turn sound'}
          >
            {preferences.bioscopeSoundEnabled ? (
              <Volume2 size={13} aria-hidden="true" />
            ) : (
              <VolumeX size={13} aria-hidden="true" />
            )}
            <span>{preferences.bioscopeSoundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            className="bioscope-desk-pill"
            onClick={() => openScanner('story')}
          >
            <FileUp size={13} aria-hidden="true" />
            <span>Import PDF</span>
          </button>

          <button
            type="button"
            className="bioscope-desk-pill"
            onClick={() => openQuickCapture('idea')}
          >
            <Plus size={13} aria-hidden="true" />
            <span>Quick Note</span>
          </button>

          <Link to="/" className="bioscope-desk-pill bioscope-desk-pill--accent">
            <ArrowLeft size={13} aria-hidden="true" />
            <span>Standard My Tales</span>
          </Link>
        </div>
      </header>

      {/* Open Book + Colourful Physical Sticky-Note Navigation */}
      <div className="bioscope-book-shell">
        {/* Sticky-Note Tabs */}
        <nav className="bioscope-sticky-nav" aria-label="Bioscope sticky-note sections">
          {STICKY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`bioscope-sticky-tab ${tab.colorClass} ${
                activeTab === tab.id ? 'bioscope-sticky-tab--active' : ''
              }`}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              onClick={() => switchTab(tab.id)}
            >
              {renderTabIcon(tab.id)}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Open Vintage Hardcover Book */}
        <main className="bioscope-open-book" aria-label={`Bioscope Book — ${currentTabMeta.label}`}>
          <div className="bioscope-open-book__paper-stack">
            {turnState.active && (
              <div
                key={turnState.key}
                className={`bioscope-page-turn-stage bioscope-page-turn-stage--${turnState.direction}`}
                aria-hidden="true"
              >
                <div className="bioscope-page-turn-leaf bioscope-page-turn-leaf--primary" />
                <div className="bioscope-page-turn-leaf bioscope-page-turn-leaf--trail" />
              </div>
            )}

            {/* TAB 1: ORANGE — HOME / OPEN-BOOK DASHBOARD */}
            {displayedTab === 'home' && (
              <div className="bioscope-spread">
                {/* Left Ivory Page */}
                <section className="bioscope-page bioscope-page--left" aria-label="Daily Inspiration and Reminders">
                  <div className="bioscope-page__header">
                    <span className="bioscope-page__eyebrow">Bioscope Desk · Home</span>
                    <span className="bioscope-page__folio">Page {currentTabMeta.folioLeft}</span>
                  </div>

                  <div>
                    <h1 className="bioscope-page__title">Open Your Next Chapter</h1>
                    <p className="bioscope-page__lead">
                      Every story, script, and note in this book stays saved privately on your
                      device — shared seamlessly with Standard My Tales.
                    </p>
                  </div>

                  <div className="bio-card bio-card--highlight">
                    <span className="bio-card__label">Daily Inspiration</span>
                    <p className="bio-quote">“{currentQuote.text}”</p>
                    <span className="bio-quote-attr">
                      {currentQuote.attribution} · {currentQuote.mood}
                    </span>
                  </div>

                  <div className="bio-card">
                    <span className="bio-card__label">Today’s Writing Prompt</span>
                    <p className="bioscope-page__lead">{currentPrompt.text}</p>
                    <div className="bio-actions-row">
                      <button
                        type="button"
                        className="bio-btn bio-btn--primary"
                        onClick={() => void handleNewStory(currentPrompt.text)}
                      >
                        <Feather size={13} aria-hidden="true" />
                        <span>Write from Prompt</span>
                      </button>
                      <button
                        type="button"
                        className="bio-btn"
                        onClick={() => switchTab('inspiration')}
                      >
                        <span>More Prompts</span>
                      </button>
                    </div>
                  </div>

                  <div className="bio-card">
                    <span className="bio-card__label">Creative Reminders</span>
                    <p className="bioscope-page__lead">
                      • Press <strong>Alt+Shift+V</strong> inside Writing Studio to dictate offline
                      with Whisper.
                      <br />• Archive: <strong>{entries.length}</strong> writings,{' '}
                      <strong>{screenplays.length}</strong> screenplays,{' '}
                      <strong>{characters.length}</strong> characters saved locally.
                    </p>
                  </div>
                </section>

                {/* Right Ivory Page */}
                <section className="bioscope-page bioscope-page--right" aria-label="Continue Writing and Recent Works">
                  <div className="bioscope-page__header">
                    <span className="bioscope-page__eyebrow">Continue Writing</span>
                    <span className="bioscope-page__folio">Page {currentTabMeta.folioRight}</span>
                  </div>

                  {mostRecentWork ? (
                    <div className="bio-card bio-card--highlight">
                      <span className="bio-card__label">Pick Up Where You Left Off</span>
                      <div className="bio-list-item__title">{mostRecentWork.title}</div>
                      <span className="bio-list-item__meta">
                        {mostRecentWork.kind === 'screenplay' ? 'Screenplay' : 'Manuscript'} ·{' '}
                        {mostRecentWork.meta}
                      </span>
                      <div className="bio-actions-row">
                        <button
                          type="button"
                          className="bio-btn bio-btn--primary"
                          onClick={() =>
                            mostRecentWork.kind === 'screenplay'
                              ? openScriptInBioscope(mostRecentWork.id)
                              : openStoryInBioscope(mostRecentWork.id)
                          }
                        >
                          <span>Continue Writing</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bio-empty">
                      Your pages are blank and ready. Start a story or screenplay below.
                    </div>
                  )}

                  <div>
                    <span className="bio-card__label">Recently Edited Stories</span>
                    {sortedStories.length === 0 ? (
                      <p className="bio-empty" style={{ marginTop: 8 }}>
                        No stories saved yet.
                      </p>
                    ) : (
                      <ul className="bio-list" style={{ marginTop: 8 }}>
                        {sortedStories.slice(0, 3).map((entry) => (
                          <li key={entry.id}>
                            <button
                              type="button"
                              className="bio-list-item"
                              onClick={() => openStoryInBioscope(entry.id)}
                            >
                              <div className="bio-list-item__main">
                                <span className="bio-list-item__title">{entry.title}</span>
                                <span className="bio-list-item__meta">
                                  {CATEGORY_META_MAP[entry.category].shortLabel} ·{' '}
                                  {countWords(entry.content)} words
                                </span>
                              </div>
                              <ArrowRight size={14} aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <span className="bio-card__label">Recently Edited Screenplays</span>
                    {sortedScreenplays.length === 0 ? (
                      <p className="bio-empty" style={{ marginTop: 8 }}>
                        No screenplays saved yet.
                      </p>
                    ) : (
                      <ul className="bio-list" style={{ marginTop: 8 }}>
                        {sortedScreenplays.slice(0, 2).map((script) => {
                          const scenes = (script.blocks ?? []).filter(
                            (b) => b.type === 'scene_heading'
                          ).length;
                          return (
                            <li key={script.id}>
                              <button
                                type="button"
                                className="bio-list-item"
                                onClick={() => openScriptInBioscope(script.id)}
                              >
                                <div className="bio-list-item__main">
                                  <span className="bio-list-item__title">
                                    {script.title || 'Untitled Screenplay'}
                                  </span>
                                  <span className="bio-list-item__meta">
                                    {scenes} {scenes === 1 ? 'scene' : 'scenes'}
                                  </span>
                                </div>
                                <ArrowRight size={14} aria-hidden="true" />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <div className="bio-actions-row">
                    <button
                      type="button"
                      className="bio-btn bio-btn--primary"
                      onClick={() => void handleNewStory()}
                    >
                      <Plus size={14} aria-hidden="true" />
                      <span>New Story</span>
                    </button>
                    <button
                      type="button"
                      className="bio-btn"
                      onClick={() => void handleNewScreenplay()}
                    >
                      <Clapperboard size={14} aria-hidden="true" />
                      <span>New Screenplay</span>
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: YELLOW — DISTRACTION-FREE WRITING STUDIO */}
            {displayedTab === 'writing' && (
              <div className="bioscope-studio-host">
                <WritingStudioPage
                  embeddedEntryId={selectedStoryId}
                  onSelectEmbeddedEntry={setSelectedStoryId}
                />
              </div>
            )}

            {/* TAB 3: BLUE — DISTRACTION-FREE SCREENPLAY STUDIO */}
            {displayedTab === 'screenplay' && (
              <div className="bioscope-studio-host">
                <ScreenplayStudioPage
                  embeddedScriptId={selectedScriptId}
                  onSelectEmbeddedScript={setSelectedScriptId}
                />
              </div>
            )}

            {/* TAB 4: PINK — MY PROJECTS (SHARED INDEXEDDB) */}
            {displayedTab === 'projects' && (
              <div className="bioscope-spread">
                <section className="bioscope-page bioscope-page--left" aria-label="Stories and Library">
                  <div className="bioscope-page__header">
                    <span className="bioscope-page__eyebrow">My Projects · Stories &amp; Library</span>
                    <span className="bioscope-page__folio">Page {currentTabMeta.folioLeft}</span>
                  </div>

                  <div className="bio-actions-row">
                    <input
                      type="search"
                      className="bio-input"
                      value={projectQuery}
                      onChange={(e) => setProjectQuery(e.target.value)}
                      placeholder="Filter your stories and screenplays…"
                      aria-label="Filter projects"
                    />
                  </div>

                  {filteredStories.length === 0 ? (
                    <div className="bio-empty">
                      No matching stories found. Create a new manuscript to begin.
                    </div>
                  ) : (
                    <ul className="bio-list">
                      {filteredStories.map((entry) => (
                        <li key={entry.id}>
                          <button
                            type="button"
                            className="bio-list-item"
                            onClick={() => openStoryInBioscope(entry.id)}
                          >
                            <div className="bio-list-item__main">
                              <span className="bio-list-item__title">{entry.title}</span>
                              <span className="bio-list-item__meta">
                                {CATEGORY_META_MAP[entry.category].label} ·{' '}
                                {countWords(entry.content)} words
                              </span>
                            </div>
                            <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="bio-actions-row">
                    <button
                      type="button"
                      className="bio-btn bio-btn--primary"
                      onClick={() => void handleNewStory()}
                    >
                      <Plus size={14} aria-hidden="true" />
                      <span>New Story</span>
                    </button>
                    <Link to="/library" className="bio-btn">
                      <BookOpen size={14} aria-hidden="true" />
                      <span>Full Library</span>
                    </Link>
                  </div>
                </section>

                <section className="bioscope-page bioscope-page--right" aria-label="Screenplays">
                  <div className="bioscope-page__header">
                    <span className="bioscope-page__eyebrow">My Projects · Screenplays</span>
                    <span className="bioscope-page__folio">Page {currentTabMeta.folioRight}</span>
                  </div>

                  <h2 className="bioscope-page__title">Screenplay Shelf</h2>
                  <p className="bioscope-page__lead">
                    Every script saved in My Tales appears here directly from local IndexedDB
                    storage.
                  </p>

                  {filteredScreenplays.length === 0 ? (
                    <div className="bio-empty">
                      No screenplays found. Start a new script below.
                    </div>
                  ) : (
                    <ul className="bio-list">
                      {filteredScreenplays.map((script) => {
                        const scenes = (script.blocks ?? []).filter(
                          (b) => b.type === 'scene_heading'
                        ).length;
                        return (
                          <li key={script.id}>
                            <button
                              type="button"
                              className="bio-list-item"
                              onClick={() => openScriptInBioscope(script.id)}
                            >
                              <div className="bio-list-item__main">
                                <span className="bio-list-item__title">
                                  {script.title || 'Untitled Screenplay'}
                                </span>
                                <span className="bio-list-item__meta">
                                  {scenes} {scenes === 1 ? 'scene' : 'scenes'}
                                  {script.author ? ` · by ${script.author}` : ''}
                                </span>
                              </div>
                              <ArrowRight size={14} aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="bio-actions-row">
                    <button
                      type="button"
                      className="bio-btn bio-btn--primary"
                      onClick={() => void handleNewScreenplay()}
                    >
                      <Plus size={14} aria-hidden="true" />
                      <span>New Screenplay</span>
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 5: GREEN — CHARACTERS & NOTES */}
            {displayedTab === 'characters' && (
              <div className="bioscope-spread">
                <section className="bioscope-page bioscope-page--left" aria-label="Characters and Worlds">
                  <div className="bioscope-page__header">
                    <span className="bioscope-page__eyebrow">Characters &amp; Worlds</span>
                    <span className="bioscope-page__folio">Page {currentTabMeta.folioLeft}</span>
                  </div>

                  <h2 className="bioscope-page__title">Cast &amp; Worlds</h2>

                  <form className="bio-card" onSubmit={(e) => void handleQuickAddCharacter(e)}>
                    <span className="bio-card__label">Quick-Add Character (Saves Locally)</span>
                    <input
                      type="text"
                      className="bio-input"
                      value={charName}
                      onChange={(e) => setCharName(e.target.value)}
                      placeholder="Character name (e.g., Meera)"
                      aria-label="Character name"
                    />
                    <input
                      type="text"
                      className="bio-input"
                      value={charRole}
                      onChange={(e) => setCharRole(e.target.value)}
                      placeholder="Role or archetype (e.g., Reluctant archivist)"
                      aria-label="Character role"
                    />
                    <button
                      type="submit"
                      className="bio-btn bio-btn--primary"
                      disabled={charSaving || !charName.trim()}
                    >
                      <Plus size={14} aria-hidden="true" />
                      <span>{charSaving ? 'Saving…' : 'Add Character'}</span>
                    </button>
                  </form>

                  {characters.length === 0 ? (
                    <div className="bio-empty">
                      No characters added yet. Add one above or import cast members from Screenplay
                      Studio.
                    </div>
                  ) : (
                    <ul className="bio-list">
                      {characters.slice(0, 6).map((c) => (
                        <li key={c.id} className="bio-list-item" style={{ cursor: 'default' }}>
                          <div className="bio-list-item__main">
                            <span className="bio-list-item__title">{c.name}</span>
                            <span className="bio-list-item__meta">
                              {c.role || 'Character'}
                              {c.traits.length > 0 ? ` · ${c.traits.slice(0, 3).join(', ')}` : ''}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="bio-actions-row">
                    <Link to="/connections" className="bio-btn">
                      <Users size={14} aria-hidden="true" />
                      <span>
                        Open Full Characters &amp; Worlds ({worlds.length} worlds)
                      </span>
                    </Link>
                  </div>
                </section>

                <section className="bioscope-page bioscope-page--right" aria-label="Quotes, Ideas and Notes">
                  <div className="bioscope-page__header">
                    <span className="bioscope-page__eyebrow">Quotes, Ideas &amp; Journal Notes</span>
                    <span className="bioscope-page__folio">Page {currentTabMeta.folioRight}</span>
                  </div>

                  <h2 className="bioscope-page__title">Writer’s Notebook</h2>
                  <p className="bioscope-page__lead">
                    Your captured quotes, stray ideas, and personal journal notes — open any note
                    directly in Writing Studio.
                  </p>

                  {notesEntries.length === 0 ? (
                    <div className="bio-empty">
                      No quotes, ideas, or journal notes yet. Capture a thought below.
                    </div>
                  ) : (
                    <ul className="bio-list">
                      {notesEntries.slice(0, 6).map((note) => (
                        <li key={note.id}>
                          <button
                            type="button"
                            className="bio-list-item"
                            onClick={() => openStoryInBioscope(note.id)}
                          >
                            <div className="bio-list-item__main">
                              <span className="bio-list-item__title">{note.title}</span>
                              <span className="bio-list-item__meta">
                                {CATEGORY_META_MAP[note.category].shortLabel} ·{' '}
                                {countWords(note.content)} words
                              </span>
                            </div>
                            <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="bio-actions-row">
                    <button
                      type="button"
                      className="bio-btn bio-btn--primary"
                      onClick={() => openQuickCapture('idea')}
                    >
                      <Plus size={14} aria-hidden="true" />
                      <span>Capture Idea or Quote</span>
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 6: RED — DAILY INSPIRATION */}
            {displayedTab === 'inspiration' && (
              <div className="bioscope-spread">
                <section className="bioscope-page bioscope-page--left" aria-label="Creative Thought and Prompt">
                  <div className="bioscope-page__header">
                    <span className="bioscope-page__eyebrow">Daily Inspiration</span>
                    <span className="bioscope-page__folio">Page {currentTabMeta.folioLeft}</span>
                  </div>

                  <h2 className="bioscope-page__title">Spark for Today’s Page</h2>

                  <div className="bio-card bio-card--highlight">
                    <span className="bio-card__label">
                      Creative Thought ({(quoteIdx % quotes.length) + 1}/{quotes.length})
                    </span>
                    <p className="bio-quote">“{currentQuote.text}”</p>
                    <span className="bio-quote-attr">
                      {currentQuote.attribution} · {currentQuote.mood}
                    </span>
                    <div className="bio-actions-row">
                      <button
                        type="button"
                        className="bio-btn"
                        onClick={() => setQuoteIdx((i) => (i - 1 + quotes.length) % quotes.length)}
                      >
                        <ChevronLeft size={14} aria-hidden="true" />
                        <span>Previous</span>
                      </button>
                      <button
                        type="button"
                        className="bio-btn"
                        onClick={() => setQuoteIdx((i) => (i + 1) % quotes.length)}
                      >
                        <span>Next</span>
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="bio-card">
                    <span className="bio-card__label">
                      Writing Prompt ({(promptIdx % prompts.length) + 1}/{prompts.length})
                    </span>
                    <p className="bioscope-page__lead">{currentPrompt.text}</p>
                    <div className="bio-actions-row">
                      <button
                        type="button"
                        className="bio-btn bio-btn--primary"
                        onClick={() => void handleNewStory(currentPrompt.text)}
                      >
                        <Feather size={14} aria-hidden="true" />
                        <span>Start Story with Prompt</span>
                      </button>
                      <button
                        type="button"
                        className="bio-btn"
                        onClick={() => setPromptIdx((i) => (i + 1) % prompts.length)}
                      >
                        <span>Next Prompt</span>
                      </button>
                    </div>
                  </div>
                </section>

                <section className="bioscope-page bioscope-page--right" aria-label="Storytelling Craft Exercise">
                  <div className="bioscope-page__header">
                    <span className="bioscope-page__eyebrow">Storytelling Exercise</span>
                    <span className="bioscope-page__folio">Page {currentTabMeta.folioRight}</span>
                  </div>

                  <h2 className="bioscope-page__title">{currentExercise.title}</h2>
                  <p className="bioscope-page__lead">
                    <strong>Focus:</strong> {currentExercise.focus} ·{' '}
                    <strong>Suggested time:</strong> {currentExercise.duration}
                  </p>

                  <div className="bio-card bio-card--highlight">
                    <span className="bio-card__label">Exercise Brief</span>
                    <p className="bioscope-page__lead">{currentExercise.instruction}</p>
                  </div>

                  <div className="bio-actions-row">
                    <button
                      type="button"
                      className="bio-btn bio-btn--primary"
                      onClick={() =>
                        void handleNewStory(
                          `${currentExercise.title} — ${currentExercise.instruction}`
                        )
                      }
                    >
                      <Feather size={14} aria-hidden="true" />
                      <span>Try in Writing Studio</span>
                    </button>

                    <button
                      type="button"
                      className="bio-btn"
                      onClick={() => setExerciseIdx((i) => (i + 1) % CRAFT_EXERCISES.length)}
                    >
                      <span>Next Exercise</span>
                    </button>

                    <button
                      type="button"
                      className="bio-btn"
                      onClick={handleShuffleInspiration}
                    >
                      <Shuffle size={14} aria-hidden="true" />
                      <span>Shuffle All</span>
                    </button>
                  </div>
                </section>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
