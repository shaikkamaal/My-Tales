import { useEffect, useState, type ReactNode } from 'react';
import { Flame, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { APP_SPACES, SETTINGS_SPACE } from '../../config/navigation';
import { THEME_MAP } from '../../config/themes';
import { useSettings } from '../../context/SettingsContext';
import { SpaceIcon } from './SpaceIcon';
import { TopBar } from './TopBar';
import { ThemeAtmosphere } from '../themes/ThemeAtmosphere';
import './AppShell.css';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [railHovered, setRailHovered] = useState(false);
  const location = useLocation();
  const { preferences } = useSettings();
  const activeThemeName = THEME_MAP[preferences.globalTheme].name;

  // Close mobile drawer whenever the user navigates
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const activeSpace =
    [...APP_SPACES, SETTINGS_SPACE].find((space) =>
      space.path === '/'
        ? location.pathname === '/'
        : location.pathname === space.path || location.pathname.startsWith(`${space.path}/`)
    ) ?? APP_SPACES[0];

  return (
    <div className="app-shell">
      <ThemeAtmosphere
        themeId={preferences.globalTheme}
        surface="workspace"
        disabled={preferences.cleanWritingMode}
      />

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Backdrop for mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          className="app-shell__backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sanctuary Navigation Rail (Hover-Expandable on Desktop, Drawer on Mobile) */}
      <aside
        className={`sanctuary-rail ${railHovered ? 'sanctuary-rail--expanded' : ''} ${
          mobileMenuOpen ? 'sanctuary-rail--open' : ''
        }`}
        aria-label="Primary navigation"
        onMouseEnter={() => setRailHovered(true)}
        onMouseLeave={() => setRailHovered(false)}
      >
        <div className="sanctuary-rail__header">
          <NavLink to="/" className="brand-lockup" aria-label="My Tales Home">
            <span className="brand-lockup__sigil" aria-hidden="true">
              <Flame size={18} strokeWidth={1.7} />
            </span>
            <span className="brand-lockup__text">
              <span className="brand-lockup__name">MY TALES</span>
              <span className="brand-lockup__tagline">Every thought deserves a place</span>
            </span>
          </NavLink>

          <button
            type="button"
            className="sanctuary-rail__close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="sanctuary-nav" aria-label="Creative spaces">
          <p className="sanctuary-nav__section-label">Creative Universe</p>
          <ul className="sanctuary-nav__list">
            {APP_SPACES.map((space) => (
              <li key={space.id}>
                <NavLink
                  to={space.path}
                  end={space.path === '/'}
                  title={space.title}
                  className={({ isActive }) =>
                    `sanctuary-nav__item ${isActive ? 'sanctuary-nav__item--active' : ''}`
                  }
                >
                  <span className="sanctuary-nav__icon">
                    <SpaceIcon name={space.icon} size={18} />
                  </span>
                  <span className="sanctuary-nav__label">{space.shortTitle}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sanctuary-rail__footer">
          <NavLink
            to={SETTINGS_SPACE.path}
            title={SETTINGS_SPACE.title}
            className={({ isActive }) =>
              `sanctuary-nav__item ${isActive ? 'sanctuary-nav__item--active' : ''}`
            }
          >
            <span className="sanctuary-nav__icon">
              <SpaceIcon name={SETTINGS_SPACE.icon} size={18} />
            </span>
            <span className="sanctuary-nav__label">{SETTINGS_SPACE.shortTitle}</span>
          </NavLink>

          <div className="sanctuary-rail__meta">
            <span className="sanctuary-rail__version">Sanctuary</span>
            <span className="sanctuary-rail__dot" aria-hidden="true" />
            <span>{activeThemeName}</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="app-shell__body">
        <TopBar
          currentTitle={activeSpace.title}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <main id="main-content" className="app-shell__main">
          {children}
        </main>
      </div>
    </div>
  );
}
