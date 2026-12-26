import { useEffect, useState } from 'react';
import { ArrowLeft, FastForward } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BioscopeBookIntroProps {
  onComplete: () => void;
}

type IntroPhase = 'reel' | 'stick' | 'opening' | 'fading';

const OPENING_LEAF_QUOTES = [
  '“Every grand story begins with a single honest sentence.”',
  '“Write what lingers in your mind long after the room falls quiet.”',
  '“A blank page is not empty — it is waiting for your voice.”',
];

export function BioscopeBookIntro({ onComplete }: BioscopeBookIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>('reel');
  const logoUrl = `${import.meta.env.BASE_URL}bioscope/bioscope-logo.jpg`;

  useEffect(() => {
    // 1. Logo appears & outer film-strip reel revolves (0ms – 1750ms)
    // 2. Simple orange book emerges & logo sticks cleanly onto cover (1750ms – 2850ms)
    const tStick = window.setTimeout(() => {
      setPhase('stick');
    }, 1750);

    // 3. Orange book (with stuck Bioscope logo) opens smoothly & pages turn (2850ms – 5550ms)
    const tOpen = window.setTimeout(() => {
      setPhase('opening');
    }, 2850);

    // 4. Smooth transition into the open-book dashboard
    const tFade = window.setTimeout(() => {
      setPhase('fading');
    }, 5550);

    const tDone = window.setTimeout(() => {
      onComplete();
    }, 6100);

    return () => {
      window.clearTimeout(tStick);
      window.clearTimeout(tOpen);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, [onComplete]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onComplete]);

  return (
    <div
      className={`bioscope-desk bioscope-intro bioscope-intro--${phase}`}
      role="region"
      aria-label="Bioscope Edition opening sequence"
    >
      {/* Top Desk Bar (Silent, clean controls) */}
      <div className="bioscope-intro__controls">
        <Link to="/" className="bioscope-desk-pill">
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Standard My Tales</span>
        </Link>

        <div className="bioscope-intro__controls-right">
          <button
            type="button"
            className="bioscope-desk-pill bioscope-desk-pill--accent"
            onClick={onComplete}
          >
            <FastForward size={14} aria-hidden="true" />
            <span>Skip Animation</span>
          </button>
        </div>
      </div>

      {/* Wooden Desk Stage */}
      <div className="bioscope-stage">
        <div
          className="bioscope-book-3d"
          onClick={onComplete}
          title="Click to open immediately"
        >
          {/* Ambient shadow on wooden desk */}
          <div className="bioscope-book-3d__desk-shadow" aria-hidden="true" />

          {/* Simple Back Board & Ivory Page Block with Peeking Sticky Notes */}
          <div className="bioscope-book-3d__back">
            <div className="bioscope-intro-stickies" aria-hidden="true">
              <span className="bioscope-intro-sticky bioscope-intro-sticky--orange" />
              <span className="bioscope-intro-sticky bioscope-intro-sticky--yellow" />
              <span className="bioscope-intro-sticky bioscope-intro-sticky--blue" />
              <span className="bioscope-intro-sticky bioscope-intro-sticky--pink" />
              <span className="bioscope-intro-sticky bioscope-intro-sticky--green" />
              <span className="bioscope-intro-sticky bioscope-intro-sticky--red" />
            </div>

            <div className="bioscope-book-3d__inner-page">
              <span className="bioscope-inner-eyebrow">MY TALES · BIOSCOPE EDITION</span>
              <h2 className="bioscope-inner-heading">Every Page Holds a Story</h2>
            </div>
            <div className="bioscope-book-3d__page-edges" aria-hidden="true" />
          </div>

          {/* Three Turning Ivory Leaves with Inspirational Writer Quotes */}
          <div className="bioscope-book-3d__leaf bioscope-book-3d__leaf--1" aria-hidden="true">
            <p className="bioscope-leaf-quote">{OPENING_LEAF_QUOTES[0]}</p>
          </div>
          <div className="bioscope-book-3d__leaf bioscope-book-3d__leaf--2" aria-hidden="true">
            <p className="bioscope-leaf-quote">{OPENING_LEAF_QUOTES[1]}</p>
          </div>
          <div className="bioscope-book-3d__leaf bioscope-book-3d__leaf--3" aria-hidden="true">
            <p className="bioscope-leaf-quote">{OPENING_LEAF_QUOTES[2]}</p>
          </div>

          {/* Simple Clean Burnt-Orange Hardcover Cover */}
          <div className="bioscope-book-3d__cover">
            <div className="bioscope-book-3d__cover-front">
              <div className="bioscope-simple-spine" aria-hidden="true" />

              <div className="bioscope-simple-cover-body">
                {/* Official Bioscope Logo — Outer film-strip reel revolves, then sticks firmly onto cover */}
                <div className="bioscope-emblem-stage">
                  <div className="bioscope-emblem">
                    {/* Layer 1: Exact official logo — outer film-strip reel revolves smoothly */}
                    <img
                      src={logoUrl}
                      alt=""
                      aria-hidden="true"
                      className="bioscope-emblem__reel"
                    />
                    {/* Layer 2: Exact same official logo clipped to inner red disc — stays upright & steady */}
                    <img
                      src={logoUrl}
                      alt="Bioscope — The Broadway VIT-AP official logo"
                      className="bioscope-emblem__center"
                    />
                  </div>
                </div>

                <span className="bioscope-simple-cover-label">BIOSCOPE EDITION</span>
              </div>
            </div>

            {/* Clean Warm Ivory Inner Endpaper */}
            <div className="bioscope-book-3d__cover-back" aria-hidden="true">
              <div className="bioscope-endpaper-plate">
                <span>EX LIBRIS</span>
                <strong>MY TALES</strong>
              </div>
            </div>
          </div>
        </div>

        <p className="bioscope-stage__caption">
          {phase === 'reel'
            ? 'Bioscope Edition'
            : phase === 'stick'
              ? 'Preparing your book…'
              : 'Opening Bioscope Edition…'}{' '}
          <button type="button" onClick={onComplete}>
            Open now
          </button>
        </p>
      </div>
    </div>
  );
}
