import { ROADMAP_MILESTONES } from '../../config/navigation';

export function UpcomingRoadmap() {
  return (
    <section
      className="roadmap-section animate-enter animate-delay-3"
      aria-labelledby="roadmap-heading"
    >
      <div className="section-header">
        <div>
          <h2 id="roadmap-heading" className="section-header__title">
            The Universe Ahead
          </h2>
          <p className="section-header__subtitle">
            My Tales evolves one carefully crafted version at a time, preserving your work at every
            milestone.
          </p>
        </div>
      </div>

      <ol className="roadmap-list">
        {ROADMAP_MILESTONES.map((milestone) => (
          <li
            key={milestone.version}
            className={`roadmap-item ${
              milestone.status === 'current'
                ? 'roadmap-item--current'
                : milestone.status === 'completed'
                  ? 'roadmap-item--completed'
                  : ''
            }`}
          >
            <div className="roadmap-item__badge">
              <span>{milestone.version}</span>
            </div>
            <div className="roadmap-item__content">
              <div className="roadmap-item__header">
                <h3 className="roadmap-item__title">{milestone.title}</h3>
                <span className="roadmap-item__state">
                  {milestone.status === 'current'
                    ? 'Current Version'
                    : milestone.status === 'completed'
                      ? 'Completed'
                      : 'Planned'}
                </span>
              </div>
              <p className="roadmap-item__summary">{milestone.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
