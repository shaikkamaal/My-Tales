import { ArrowRight, BookMarked, Feather, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { useScreenplays } from '../../context/ScreenplayContext';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Late-night desk';
}

export function WelcomeHero() {
  const { entries } = useLibrary();
  const { screenplays } = useScreenplays();
  const greeting = getGreeting();
  const bioscopeLogoUrl = `${import.meta.env.BASE_URL}bioscope/bioscope-logo.jpg`;

  return (
    <section className="welcome-hero animate-enter" aria-labelledby="welcome-heading">
      <div className="welcome-hero__main">
        <div className="welcome-hero__eyebrow">
          <Feather size={14} aria-hidden="true" />
          <span>{greeting}</span>
        </div>

        <h1 id="welcome-heading" className="welcome-hero__title">
          Welcome to <span className="welcome-hero__brand">My Tales</span>
        </h1>

        <p className="welcome-hero__lead">
          Every thought deserves a place. Write stories, shape screenplays, record ideas offline
          with Whisper, and organize your characters — all stored privately on your device.
        </p>

        <div className="welcome-hero__footer">
          <div className="welcome-hero__status">
            <span className="welcome-hero__status-dot" aria-hidden="true" />
            <span>
              Local Workspace · {entries.length} {entries.length === 1 ? 'work' : 'works'} ·{' '}
              {screenplays.length} {screenplays.length === 1 ? 'script' : 'scripts'}
            </span>
          </div>

          <div className="welcome-hero__actions">
            <Link to="/studio" className="welcome-hero__primary">
              <Feather size={15} aria-hidden="true" />
              <span>Open Writing Studio</span>
            </Link>

            <Link to="/learn" className="welcome-hero__learn">
              <GraduationCap size={15} aria-hidden="true" />
              <span>Learn My Tales</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Optional Bioscope Edition Showcase Card */}
      <Link
        to="/bioscope"
        className="bioscope-promo"
        aria-label="Enter Bioscope Edition — immersive vintage book experience"
      >
        <div className="bioscope-promo__emblem-wrap">
          <img
            src={bioscopeLogoUrl}
            alt="Bioscope — The Broadway VIT-AP official emblem"
            className="bioscope-promo__emblem"
          />
        </div>
        <div className="bioscope-promo__body">
          <span className="bioscope-promo__eyebrow">
            <BookMarked size={12} aria-hidden="true" />
            <span>Special Experience</span>
          </span>
          <h2 className="bioscope-promo__title">BIOSCOPE EDITION</h2>
          <p className="bioscope-promo__desc">
            Open the vintage orange book on a wooden writing desk with sticky-note page navigation.
          </p>
          <span className="bioscope-promo__cta">
            <span>Open the Book</span>
            <ArrowRight size={14} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </section>
  );
}
