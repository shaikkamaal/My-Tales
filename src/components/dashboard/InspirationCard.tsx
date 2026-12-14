import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Feather, Quote, Sparkles } from 'lucide-react';
import {
  getDailyInspirationIndex,
  INSPIRATION_ITEMS,
  type InspirationKind,
} from '../../config/inspirations';

type InspirationFilter = InspirationKind;

export function InspirationCard() {
  const quotes = useMemo(
    () => INSPIRATION_ITEMS.filter((item) => item.kind === 'quote'),
    []
  );
  const prompts = useMemo(
    () => INSPIRATION_ITEMS.filter((item) => item.kind === 'prompt'),
    []
  );

  const dailyIndexes = useMemo<Record<InspirationFilter, number>>(
    () => ({
      quote: getDailyInspirationIndex('quote', quotes.length),
      prompt: getDailyInspirationIndex('prompt', prompts.length),
    }),
    [quotes.length, prompts.length]
  );

  const [activeKind, setActiveKind] = useState<InspirationFilter>('quote');
  const [indexByKind, setIndexByKind] = useState<Record<InspirationFilter, number>>(dailyIndexes);

  const filteredItems = activeKind === 'quote' ? quotes : prompts;
  const currentIndex = indexByKind[activeKind] % filteredItems.length;
  const currentItem = filteredItems[currentIndex];
  const isTodaysPick = currentIndex === dailyIndexes[activeKind];

  const handleStep = (delta: number) => {
    setIndexByKind((prev) => {
      const len = filteredItems.length;
      const next = (prev[activeKind] + delta + len) % len;
      return { ...prev, [activeKind]: next };
    });
  };

  const handleJumpToday = () => {
    setIndexByKind((prev) => ({
      ...prev,
      [activeKind]: dailyIndexes[activeKind],
    }));
  };

  return (
    <section
      className="inspiration-card animate-enter animate-delay-1"
      aria-labelledby="inspiration-heading"
    >
      <div className="inspiration-card__header">
        <div className="inspiration-card__title-group">
          <span className="inspiration-card__icon" aria-hidden="true">
            {activeKind === 'quote' ? <Quote size={16} /> : <Feather size={16} />}
          </span>
          <div>
            <div className="inspiration-card__heading-row">
              <h2 id="inspiration-heading" className="inspiration-card__heading">
                Daily Inspiration
              </h2>
              {isTodaysPick && (
                <span className="inspiration-card__daily-badge">
                  <Sparkles size={11} aria-hidden="true" />
                  <span>Today&apos;s Pick</span>
                </span>
              )}
            </div>
            <p className="inspiration-card__sub">
              Original writer reflections and story prompts — refreshed each day
            </p>
          </div>
        </div>

        <div className="inspiration-card__tabs" role="tablist" aria-label="Inspiration type">
          <button
            type="button"
            role="tab"
            id="tab-inspiration-quote"
            aria-controls="panel-inspiration-content"
            aria-selected={activeKind === 'quote'}
            className={`inspiration-card__tab ${
              activeKind === 'quote' ? 'inspiration-card__tab--active' : ''
            }`}
            onClick={() => setActiveKind('quote')}
          >
            Original Quotes
          </button>
          <button
            type="button"
            role="tab"
            id="tab-inspiration-prompt"
            aria-controls="panel-inspiration-content"
            aria-selected={activeKind === 'prompt'}
            className={`inspiration-card__tab ${
              activeKind === 'prompt' ? 'inspiration-card__tab--active' : ''
            }`}
            onClick={() => setActiveKind('prompt')}
          >
            Writing Prompts
          </button>
        </div>
      </div>

      <blockquote
        id="panel-inspiration-content"
        role="tabpanel"
        aria-labelledby={
          activeKind === 'quote' ? 'tab-inspiration-quote' : 'tab-inspiration-prompt'
        }
        className="inspiration-card__quote"
        aria-live="polite"
      >
        <p className="inspiration-card__text">“{currentItem.text}”</p>
        <footer className="inspiration-card__meta">
          <span className="inspiration-card__attribution">{currentItem.attribution}</span>
          <span className="inspiration-card__mood">{currentItem.mood}</span>
        </footer>
      </blockquote>

      <div className="inspiration-card__controls">
        <div className="inspiration-card__counter-group">
          <span className="inspiration-card__counter" aria-label="Current item number">
            {currentIndex + 1} / {filteredItems.length}
          </span>
          {!isTodaysPick && (
            <button
              type="button"
              className="inspiration-card__today-btn"
              onClick={handleJumpToday}
            >
              Back to today&apos;s pick
            </button>
          )}
        </div>

        <div className="inspiration-card__nav">
          <button
            type="button"
            className="inspiration-card__nav-btn"
            onClick={() => handleStep(-1)}
            aria-label={`Previous ${activeKind === 'quote' ? 'quote' : 'writing prompt'}`}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            className="inspiration-card__nav-btn"
            onClick={() => handleStep(1)}
            aria-label={`Next ${activeKind === 'quote' ? 'quote' : 'writing prompt'}`}
          >
            <span>Next</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
