import { Flame } from 'lucide-react';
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

        <p className="sanctuary-footer__privacy">Offline-first · Private local archive</p>
      </footer>
    </div>
  );
}
