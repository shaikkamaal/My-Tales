import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Clapperboard,
  Compass,
  GraduationCap,
  Image as ImageIcon,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  LEARN_TRACKS,
  SCREENPLAY_REFERENCE_NOTES,
  type LearnTrackId,
} from '../config/learnContent';
import './LearnPage.css';

function TrackIcon({ id, size = 16 }: { id: LearnTrackId; size?: number }) {
  switch (id) {
    case 'story-craft':
      return <BookOpen size={size} aria-hidden="true" />;
    case 'screenplay-craft':
      return <Clapperboard size={size} aria-hidden="true" />;
    case 'walkthrough':
      return <Compass size={size} aria-hidden="true" />;
    case 'backup-guide':
      return <ShieldCheck size={size} aria-hidden="true" />;
  }
}

export function LearnPage() {
  const [activeTrackId, setActiveTrackId] = useState<LearnTrackId>('story-craft');
  const [searchQuery, setSearchQuery] = useState('');

  const activeTrack = useMemo(
    () => LEARN_TRACKS.find((t) => t.id === activeTrackId) ?? LEARN_TRACKS[0],
    [activeTrackId]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleLessons = useMemo(() => {
    if (!normalizedQuery) return activeTrack.lessons;
    return activeTrack.lessons.filter((lesson) => {
      const haystack = [
        lesson.title,
        lesson.subtitle,
        lesson.summary,
        ...lesson.keyPoints,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activeTrack, normalizedQuery]);

  return (
    <div className="learn-page animate-enter">
      {/* Header */}
      <header className="learn-hero">
        <div className="learn-hero__eyebrow">
          <GraduationCap size={14} aria-hidden="true" />
          <span>My Tales Learning Centre</span>
        </div>
        <h1 className="learn-hero__title">Learn Storytelling, Screenplays &amp; Your Sanctuary</h1>
        <p className="learn-hero__lead">
          Beginner-friendly craft guides, formatted screenplay examples, a complete walkthrough of
          every room in My Tales, and a clear guide to keeping your local archive safe.
        </p>

        {/* Track Switcher Tabs */}
        <div className="learn-tabs" role="tablist" aria-label="Learning tracks">
          {LEARN_TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              role="tab"
              id={`tab-learn-${track.id}`}
              aria-controls="learn-track-panel"
              aria-selected={activeTrackId === track.id}
              className={`learn-tab ${activeTrackId === track.id ? 'learn-tab--active' : ''}`}
              onClick={() => {
                setActiveTrackId(track.id);
                setSearchQuery('');
              }}
            >
              <TrackIcon id={track.id} size={15} />
              <span>{track.label}</span>
              <span className="learn-tab__count">{track.lessons.length}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Active Track Panel */}
      <section
        id="learn-track-panel"
        role="tabpanel"
        aria-labelledby={`tab-learn-${activeTrack.id}`}
        className="learn-track-section"
      >
        <div className="learn-track-header">
          <div>
            <p className="learn-track-header__eyebrow">{activeTrack.eyebrow}</p>
            <h2 className="learn-track-header__title">{activeTrack.heading}</h2>
            <p className="learn-track-header__desc">{activeTrack.description}</p>
          </div>

          <div className="learn-search">
            <Search size={14} className="learn-search__icon" aria-hidden="true" />
            <input
              type="search"
              className="learn-search__input"
              placeholder={`Filter ${activeTrack.shortLabel.toLowerCase()}…`}
              aria-label={`Filter lessons in ${activeTrack.label}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="learn-search__clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear filter"
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Topic Jump Pills */}
        {!normalizedQuery && (
          <nav className="learn-jump-nav" aria-label={`Topics in ${activeTrack.label}`}>
            {activeTrack.lessons.map((lesson, idx) => (
              <a key={lesson.id} href={`#${lesson.id}`} className="learn-jump-pill">
                <span className="learn-jump-pill__num">{idx + 1}</span>
                <span>{lesson.title}</span>
              </a>
            ))}
          </nav>
        )}

        {/* Lesson Cards */}
        {visibleLessons.length === 0 ? (
          <div className="learn-empty">
            <p>No lessons matched “{searchQuery}” in {activeTrack.label}.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSearchQuery('')}
            >
              Show all lessons
            </button>
          </div>
        ) : (
          <div className="learn-lessons-grid">
            {visibleLessons.map((lesson, index) => (
              <article key={lesson.id} id={lesson.id} className="learn-card">
                <header className="learn-card__header">
                  <span className="learn-card__num">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="learn-card__title">{lesson.title}</h3>
                    <p className="learn-card__subtitle">{lesson.subtitle}</p>
                  </div>
                </header>

                <p className="learn-card__summary">{lesson.summary}</p>

                <ul className="learn-points">
                  {lesson.keyPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>

                {/* Visual Example 1: Literary Prose Callout */}
                {lesson.proseExample && (
                  <div className="learn-prose-example">
                    <span className="learn-example-label">{lesson.proseExample.label}</span>
                    <p className="learn-prose-example__text">“{lesson.proseExample.text}”</p>
                    {lesson.proseExample.note && (
                      <p className="learn-prose-example__note">{lesson.proseExample.note}</p>
                    )}
                  </div>
                )}

                {/* Visual Example 2: Formatted Courier Prime Screenplay Specimen */}
                {lesson.screenplaySpecimen && (
                  <div className="learn-script-specimen" aria-label="Screenplay formatting example">
                    <span className="learn-example-label">Formatted Screenplay Example</span>
                    <div className="learn-script-sheet">
                      {lesson.screenplaySpecimen.map((line, lineIdx) => (
                        <p
                          key={`${lesson.id}-line-${lineIdx}`}
                          className={`learn-script-line learn-script-line--${line.role}`}
                        >
                          {line.text}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Visual Example 3: Side-by-Side Comparison */}
                {lesson.comparison && (
                  <div className="learn-comparison">
                    <div className="learn-comparison__box">
                      <span className="learn-comparison__title">
                        {lesson.comparison.leftTitle}
                      </span>
                      <p className="learn-comparison__body">{lesson.comparison.leftBody}</p>
                    </div>
                    <div className="learn-comparison__box learn-comparison__box--accent">
                      <span className="learn-comparison__title">
                        {lesson.comparison.rightTitle}
                      </span>
                      <p className="learn-comparison__body">{lesson.comparison.rightBody}</p>
                    </div>
                  </div>
                )}

                {/* Visual Example 4: Numbered Step Flow */}
                {lesson.steps && (
                  <ol className="learn-steps">
                    {lesson.steps.map((step, stepIdx) => (
                      <li key={step} className="learn-steps__item">
                        <span className="learn-steps__badge">{stepIdx + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {lesson.actionLink && (
                  <footer className="learn-card__footer">
                    <Link to={lesson.actionLink.to} className="learn-card__cta">
                      <span>{lesson.actionLink.label}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </footer>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Modular Screenplay Reference Pictures & Notes Gallery */}
        {activeTrack.id === 'screenplay-craft' && (
          <section
            className="learn-references"
            aria-labelledby="screenplay-references-heading"
          >
            <div className="learn-references__header">
              <div className="learn-references__icon" aria-hidden="true">
                <ImageIcon size={18} />
              </div>
              <div>
                <h3 id="screenplay-references-heading" className="learn-references__title">
                  Screenplay Reference Pictures &amp; Personal Notes
                </h3>
                <p className="learn-references__desc">
                  This visual reference gallery is ready for your annotated screenplay reference
                  pictures and study notes. Images added to <code>public/learn/references/</code>{' '}
                  and linked in <code>learnContent.ts</code> appear here automatically.
                </p>
              </div>
            </div>

            <div className="learn-references__grid">
              {SCREENPLAY_REFERENCE_NOTES.map((ref) => (
                <figure key={ref.id} className="learn-ref-card">
                  {ref.imagePath ? (
                    <img
                      src={ref.imagePath}
                      alt={ref.title}
                      className="learn-ref-card__img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="learn-ref-card__placeholder" aria-hidden="true">
                      <ImageIcon size={24} strokeWidth={1.5} />
                      <span>{ref.tag}</span>
                    </div>
                  )}
                  <figcaption className="learn-ref-card__body">
                    <span className="learn-ref-card__tag">{ref.tag}</span>
                    <h4 className="learn-ref-card__title">{ref.title}</h4>
                    <p className="learn-ref-card__caption">{ref.caption}</p>
                    <p className="learn-ref-card__notes">{ref.notes}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </section>
    </div>
  );
}
