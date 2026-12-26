import { useEffect, useState } from 'react';
import { ArrowLeft, FastForward, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { playPageTurnSound, unlockPageTurnAudio } from '../../utils/pageTurnSound';

interface BioscopeBookIntroProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}

type IntroPhase = 'approach' | 'opening' | 'fading';

export function BioscopeBookIntro({
  soundEnabled,
  onToggleSound,
  onComplete,
}: BioscopeBookIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>('approach');
  const logoUrl = `${import.meta.env.BASE_URL}bioscope/bioscope-logo.jpg`;

  useEffect(() => {
    // Unhurried, cinematic book-opening timeline (~4.5s total, skippable anytime)
    const t1 = window.setTimeout(() => {
      setPhase('opening');
      if (soundEnabled) playPageTurnSound('cover');
    }, 1050);

    const t2 = window.setTimeout(() => {
      if (soundEnabled) playPageTurnSound('page');
    }, 2250);

    const t3 = window.setTimeout(() => {
      if (soundEnabled) playPageTurnSound('page');
    }, 2950);

    const t4 = window.setTimeout(() => {
      setPhase('fading');
    }, 3950);

    const t5 = window.setTimeout(() => {
      onComplete();
    }, 4550);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [onComplete, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        unlockPageTurnAudio();
        if (soundEnabled) playPageTurnSound('page');
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onComplete, soundEnabled]);

  const handleToggleSoundClick = () => {
    unlockPageTurnAudio();
    if (!soundEnabled) {
      playPageTurnSound('page');
    }
    onToggleSound();
  };

  const handleSkipNow = () => {
    unlockPageTurnAudio();
    if (soundEnabled) playPageTurnSound('page');
    onComplete();
  };

  return (
    <div
      className={`bioscope-desk bioscope-intro bioscope-intro--${phase}`}
      role="region"
      aria-label="Bioscope Edition book opening sequence"
    >
      {/* Subtle Top Desk Controls */}
      <div className="bioscope-intro__controls">
        <Link to="/" className="bioscope-desk-pill">
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Standard My Tales</span>
        </Link>

        <div className="bioscope-intro__controls-right">
          <button
            type="button"
            className="bioscope-desk-pill"
            onClick={handleToggleSoundClick}
            aria-label={soundEnabled ? 'Mute page-turning sound' : 'Unmute page-turning sound'}
          >
            {soundEnabled ? (
              <Volume2 size={14} aria-hidden="true" />
            ) : (
              <VolumeX size={14} aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            className="bioscope-desk-pill bioscope-desk-pill--accent"
            onClick={handleSkipNow}
          >
            <FastForward size={14} aria-hidden="true" />
            <span>Skip Animation</span>
          </button>
        </div>
      </div>

      {/* Wooden Desk Spotlight & Vintage Hardcover Book Stage */}
      <div className="bioscope-stage">
        <div
          className="bioscope-book-3d"
          onClick={handleSkipNow}
          title="Click to open immediately"
        >
          {/* Book ambient desk shadow */}
          <div className="bioscope-book-3d__desk-shadow" aria-hidden="true" />

          {/* Back Cover & Right Page Block with peeking colourful sticky-note tabs */}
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
              <p className="bioscope-inner-note">Turning to your open desk…</p>
            </div>
            <div className="bioscope-book-3d__page-edges" aria-hidden="true" />
          </div>

          {/* Three Animated 3D Turning Ivory Leaves */}
          <div className="bioscope-book-3d__leaf bioscope-book-3d__leaf--1" aria-hidden="true" />
          <div className="bioscope-book-3d__leaf bioscope-book-3d__leaf--2" aria-hidden="true" />
          <div className="bioscope-book-3d__leaf bioscope-book-3d__leaf--3" aria-hidden="true" />

          {/* Burnt-Orange Hardcover Front Cover with Official Bioscope Logo */}
          <div className="bioscope-book-3d__cover">
            <div className="bioscope-book-3d__cover-front">
              <div className="bioscope-cover-spine" aria-hidden="true">
                <span className="bioscope-cover-spine__band" />
                <span className="bioscope-cover-spine__band" />
                <span className="bioscope-cover-spine__band" />
                <span className="bioscope-cover-spine__band" />
              </div>

              <div className="bioscope-cover-frame">
                <span className="bioscope-cover-top-label">MY TALES</span>

                {/* Official Supplied Bioscope Logo Medallion */}
                <div className="bioscope-cover-medallion">
                  <img
                    src={logoUrl}
                    alt="Bioscope — The Broadway VIT-AP official logo"
                    className="bioscope-cover-logo"
                  />
                </div>

                <div className="bioscope-cover-bottom">
                  <span className="bioscope-cover-edition">BIOSCOPE EDITION</span>
                  <span className="bioscope-cover-motto">Every page holds a story</span>
                </div>
              </div>
            </div>

            {/* Warm Ivory Inner Endpaper (visible as cover swings open) */}
            <div className="bioscope-book-3d__cover-back" aria-hidden="true">
              <div className="bioscope-endpaper-plate">
                <span>EX LIBRIS</span>
                <strong>MY TALES</strong>
              </div>
            </div>
          </div>
        </div>

        <p className="bioscope-stage__caption">
          Opening Bioscope Edition…{' '}
          <button type="button" onClick={handleSkipNow}>
            Open now
          </button>
        </p>
      </div>
    </div>
  );
}
