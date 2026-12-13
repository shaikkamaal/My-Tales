import { WelcomeHero } from '../components/dashboard/WelcomeHero';
import { InspirationCard } from '../components/dashboard/InspirationCard';
import { CreativeSpacesGrid } from '../components/dashboard/CreativeSpacesGrid';
import { UpcomingRoadmap } from '../components/dashboard/UpcomingRoadmap';
import '../components/dashboard/Dashboard.css';

export function DashboardPage() {
  return (
    <div className="dashboard">
      <WelcomeHero />
      <InspirationCard />
      <CreativeSpacesGrid />
      <UpcomingRoadmap />
    </div>
  );
}
