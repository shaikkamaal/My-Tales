import { useEffect, useState } from 'react';
import { ArrowLeft, FastForward } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BioscopeBookIntroProps {
  onComplete: () => void;
}

type IntroPhase = 'reel' | 'stick' | 'opening' | 'fading';

export function BioscopeBookIntro({ onComplete }: BioscopeBookIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>('reel');
  const logoUrl = `${import.meta.env.BASE_URL}bioscope/bioscope-logo.jpg`;

  useEffect(() => {
    // 1. Official Bioscope logo appears & outer film-strip reel revolves (0ms – 1750ms)
    // 2. Simple orange book rises & logo sticks firmly onto cover (1750ms – 2800ms)
    const tStick = window.setTimeout(() => {
      setPhase('stick');
    }, 1750);

    // 3. Orange cover swings open cleanly, one plain ivory page turns to reveal the motto page
    const tOpen = window.setTimeout(() => {
      setPhase('opening');
    }, 2800);

    // 4. Pause briefly on "Every page holds a story." then transition smoothly to dashboard
    const tFade = window.setTimeout(() => {
      setPhase('fading');
    }, 5550);

    const tDone = window.setTimeout(() => {
      onComplete();
    }, 6050);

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
      {/* Top Desk Bar */}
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

          {/* Back Board & Final Revealed Page with Bioscope's Main Quote */}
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
              <span className="bioscope-inner-eyebrow">BIOSCOPE EDITION</span>
              <p className="bioscope-inner-quote">“Every page holds a story.”</p>
              <span className="bioscope-inner-rule" aria-hidden="true" />
            </div>
            <div className="bioscope-book-3d__page-edges" aria-hidden="true" />
          </div>

          {/* Single Clean Plain Ivory Page that turns ONLY AFTER the cover clears */}
          <div className="bioscope-book-3d__leaf" aria-hidden="true" />

          {/* Simple Clean Burnt-Orange Hardcover Cover (sits strictly in front in 3D Z-space) */}
          <div className="bioscope-book-3d__cover">
            <div className="bioscope-book-3d__cover-front">
              <div className="bioscope-simple-spine" aria-hidden="true" />

              <div className="bioscope-simple-cover-body">
                {/* Official Bioscope Logo — Outer film-strip reel revolves, then sticks onto cover */}
                <div className="bioscope-emblem-stage">
                  <div className="bioscope-emblem">
                    <img
                      src={logoUrl}
                      alt=""
                      aria-hidden="true"
                      className="bioscope-emblem__reel"
                    />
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

            {/* Clean Plain Warm-Ivory Inner Endpaper */}
            <div className="bioscope-book-3d__cover-back" aria-hidden="true" />
          </div>
        </div>

        <p className="bioscope-stage__caption">
          {phase === 'reel'
            ? 'Bioscope Edition'
            : phase === 'stick'
              ? 'Preparing your book…'
              : 'Every page holds a story…'}{' '}
          <button type="button" onClick={onComplete}>
            Open now
          </button>
        </p>
      </div>
    </div>
  );
}
