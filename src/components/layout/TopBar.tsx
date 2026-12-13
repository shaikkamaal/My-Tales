import { Flame, Menu, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';

interface TopBarProps {
  currentTitle: string;
  currentVersionBadge: string;
  onOpenMenu: () => void;
}

export function TopBar({ currentTitle, currentVersionBadge, onOpenMenu }: TopBarProps) {
  const { openQuickCapture } = useLibrary();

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

        <Link to="/" className="topbar__mobile-brand" aria-label="My Tales Sanctuary">
          <Flame size={17} className="topbar__brand-flame" aria-hidden="true" />
          <span>MY TALES</span>
        </Link>

        <div className="topbar__context">
          <span className="topbar__context-label">{currentTitle}</span>
          <span className="topbar__context-badge">{currentVersionBadge}</span>
        </div>
      </div>

      <div className="topbar__right">
        <button
          type="button"
          className="topbar__capture-btn"
          onClick={() => openQuickCapture('idea')}
        >
          <Plus size={15} aria-hidden="true" />
          <span>Quick Capture</span>
        </button>
      </div>
    </header>
  );
}
