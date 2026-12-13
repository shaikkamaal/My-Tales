import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SpaceDefinition } from '../config/navigation';
import { SpaceIcon } from '../components/layout/SpaceIcon';
import './SpacePreviewPage.css';

interface SpacePreviewPageProps {
  space: SpaceDefinition;
}

export function SpacePreviewPage({ space }: SpacePreviewPageProps) {
  return (
    <article className="space-preview animate-enter" aria-labelledby="space-preview-title">
      <div className="space-preview__top-bar">
        <Link to="/" className="space-preview__back">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Return to Sanctuary</span>
        </Link>

        <span className="space-preview__badge">
          <Sparkles size={13} aria-hidden="true" />
          <span>{space.versionLabel}</span>
        </span>
      </div>

      <div className="space-preview__hero">
        <div className="space-preview__icon-wrap">
          <SpaceIcon name={space.icon} size={28} />
        </div>

        <h1 id="space-preview-title" className="space-preview__title">
          {space.title}
        </h1>
        <p className="space-preview__tagline">{space.tagline}</p>
        <p className="space-preview__description">{space.description}</p>
      </div>

      <div className="space-preview__panel">
        <h2 className="space-preview__panel-title">What this space will offer</h2>
        <ul className="space-preview__list">
          {space.highlights.map((item) => (
            <li key={item} className="space-preview__list-item">
              <CheckCircle2 size={17} className="space-preview__check" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p className="space-preview__honest-note">
          This space is intentionally presented as a roadmap preview in <strong>Version 1.0</strong>.
          Its interactive tools will be built directly onto this foundation when its assigned
          version is approved.
        </p>
      </div>
    </article>
  );
}
