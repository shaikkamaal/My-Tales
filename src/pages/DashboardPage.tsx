import { Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WelcomeHero } from '../components/dashboard/WelcomeHero';
import { InspirationCard } from '../components/dashboard/InspirationCard';
import { CreativeSpacesGrid } from '../components/dashboard/CreativeSpacesGrid';
import '../components/dashboard/Dashboard.css';

export function DashboardPage() {
  return (
    <div className="dashboard">
      <WelcomeHero />
      <InspirationCard />
      <CreativeSpacesGrid />

      <footer className="sanctuary-footer" aria-label="Sanctuary summary">
        <div className="sanctuary-footer__brand">
          <span className="sanctuary-footer__sigil" aria-hidden="true">
            <Flame size={15} strokeWidth={1.7} />
          </span>
          <div>
            <p className="sanctuary-footer__title">MY TALES</p>
            <p className="sanctuary-footer__note">
              Every thought deserves a place · Stored privately on your device
            </p>
          </div>
        </div>

        <nav className="sanctuary-footer__links" aria-label="Quick sanctuary links">
          <Link to="/library">Creative Library</Link>
          <Link to="/studio">Writing Studio</Link>
          <Link to="/screenplay">Screenplay Studio</Link>
          <Link to="/themes">Themes</Link>
          <Link to="/settings">Settings</Link>
        </nav>
      </footer>
    </div>
  );
}
