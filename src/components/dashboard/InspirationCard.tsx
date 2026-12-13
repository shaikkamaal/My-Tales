import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Feather, Quote } from 'lucide-react';
import { INSPIRATION_ITEMS, type InspirationKind } from '../../config/inspirations';

type InspirationFilter = InspirationKind;

export function InspirationCard() {
  const [activeKind, setActiveKind] = useState<InspirationFilter>('quote');
  const [indexByKind, setIndexByKind] = useState<Record<InspirationFilter, number>>({
    quote: 0,
    prompt: 0,
  });

  const filteredItems = useMemo(
    () => INSPIRATION_ITEMS.filter((item) => item.kind === activeKind),
    [activeKind]
  );

  const currentIndex = indexByKind[activeKind] % filteredItems.length;
  const currentItem = filteredItems[currentIndex];

  const handleStep = (delta: number) => {
    setIndexByKind((prev) => {
      const len = filteredItems.length;
      const next = (prev[activeKind] + delta + len) % len;
      return { ...prev, [activeKind]: next };
    });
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
            <h2 id="inspiration-heading" className="inspiration-card__heading">
              Featured Inspiration
            </h2>
            <p className="inspiration-card__sub">
              Switch between original reflections and writing prompts
            </p>
          </div>
        </div>

        <div className="inspiration-card__tabs" role="tablist" aria-label="Inspiration type">
          <button
            type="button"
            role="tab"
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

      <blockquote className="inspiration-card__quote" aria-live="polite">
        <p className="inspiration-card__text">“{currentItem.text}”</p>
        <footer className="inspiration-card__meta">
          <span className="inspiration-card__attribution">{currentItem.attribution}</span>
          <span className="inspiration-card__mood">{currentItem.mood}</span>
        </footer>
      </blockquote>

      <div className="inspiration-card__controls">
        <span className="inspiration-card__counter" aria-label="Current item number">
          {currentIndex + 1} / {filteredItems.length}
        </span>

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
