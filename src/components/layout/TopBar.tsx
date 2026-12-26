import { BookMarked, FileUp, Flame, Menu, Moon, Plus, Smartphone, Sun, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { useScanner } from '../../context/ScannerContext';
import { useSettings } from '../../context/SettingsContext';
import { useOfflineAndInstall } from '../../hooks/useOfflineAndInstall';

interface TopBarProps {
  currentTitle: string;
  onOpenMenu: () => void;
}

export function TopBar({ currentTitle, onOpenMenu }: TopBarProps) {
  const { openQuickCapture } = useLibrary();
  const { openScanner } = useScanner();
  const { preferences, toggleAppearance } = useSettings();
  const { isOnline, canInstall, isInstalled, promptInstall } = useOfflineAndInstall();
  const isLight = preferences.appearance === 'light';

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <Link to="/" className="topbar__mobile-brand" aria-label="My Tales Home">
          <Flame size={17} className="topbar__brand-flame" aria-hidden="true" />
          <span>MY TALES</span>
        </Link>

        <div className="topbar__context">
          <span className="topbar__context-label">{currentTitle}</span>
        </div>
      </div>

      <div className="topbar__right">
        {!isOnline && (
          <span
            className="topbar__offline-pill"
            role="status"
            title="Offline — edits continue saving to IndexedDB"
          >
            <WifiOff size={13} aria-hidden="true" />
            <span className="topbar__btn-label">Offline</span>
          </span>
        )}

        {canInstall && !isInstalled && (
          <button
            type="button"
            className="topbar__install-btn"
            onClick={() => void promptInstall()}
            title="Install My Tales on your home screen or desktop"
          >
            <Smartphone size={14} aria-hidden="true" />
            <span className="topbar__btn-label">Install</span>
          </button>
        )}

        <Link
          to="/bioscope"
          className="topbar__bioscope-btn"
          title="Enter Bioscope Edition — immersive vintage book experience"
        >
          <BookMarked size={14} aria-hidden="true" />
          <span className="topbar__btn-label">Bioscope Edition</span>
        </Link>

        <button
          type="button"
          className="topbar__appearance-btn"
          onClick={toggleAppearance}
          aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {isLight ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
          <span className="topbar__btn-label">{isLight ? 'Dark' : 'Light'}</span>
        </button>

        <button
          type="button"
          className="topbar__scan-btn"
          onClick={() => openScanner('story')}
          aria-label="Import PDF or Page"
          title="Import PDF or scan page locally (no API key needed)"
        >
          <FileUp size={14} aria-hidden="true" />
          <span className="topbar__btn-label">Import PDF</span>
        </button>

        <button
          type="button"
          className="topbar__capture-btn"
          onClick={() => openQuickCapture('idea')}
          aria-label="Quick Capture"
        >
          <Plus size={15} aria-hidden="true" />
          <span className="topbar__btn-label">Quick Capture</span>
        </button>
      </div>
    </header>
  );
}
