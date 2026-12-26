import type { PageThemeId } from '../../config/pageThemes';
import './PageSketch.css';

interface PageSketchProps {
  themeId: PageThemeId;
}

/**
 * Renders ONE refined, minimalist fine-line ink sketch tucked quietly into the
 * bottom-right corner of the writing page. Never obstructs text or interactions.
 */
export function PageSketch({ themeId }: PageSketchProps) {
  if (themeId === 'clean') return null;

  return (
    <div className="page-sketch" aria-hidden="true">
      {themeId === 'love' && (
        /* Single delicate minimalist botanical rose-stem line sketch */
        <svg viewBox="0 0 180 210" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {/* Rose bloom — continuous minimalist ink strokes */}
          <path d="M98 62c0-9 10-15 18-10 8 5 7 18-2 23-10 6-24 1-27-11-3-13 8-26 22-27 16-1 28 12 27 28-1 19-18 32-37 31-20-1-34-18-32-38 2-17 15-31 32-34" strokeWidth="1.45" />
          <path d="M104 59c3-3 8-2 9 2 1 5-4 8-9 6" strokeWidth="1.25" />
          <path d="M77 88c8 12 26 17 42 10 11-5 19-16 20-28" strokeWidth="1.2" opacity="0.78" />
          {/* Calyx & slender curved stem */}
          <path d="M98 96c-2 8-8 14-14 17" strokeWidth="1.25" />
          <path d="M102 96c4 7 11 12 18 14" strokeWidth="1.25" />
          <path d="M100 96c-3 30-11 66-26 102" strokeWidth="1.5" />
          {/* Two fine botanical leaves */}
          <path d="M92 132c-16-6-31-3-41 8 13 8 29 7 41-8Z" strokeWidth="1.3" />
          <path d="M92 132c-14 1-25 4-36 8" strokeWidth="0.9" opacity="0.7" />
          <path d="M87 156c16-5 31-1 40 11-14 7-30 5-40-11Z" strokeWidth="1.3" />
          <path d="M87 156c13 2 24 6 34 11" strokeWidth="0.9" opacity="0.7" />
        </svg>
      )}

      {themeId === 'parchment' && (
        /* Single minimalist architectural archway & manuscript tower sketch */
        <svg viewBox="0 0 190 210" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 188h122" strokeWidth="1.4" />
          <path d="M52 188V96l45-58 45 58v92" strokeWidth="1.45" />
          <path d="M72 188v-54c0-16 11-28 25-28s25 12 25 28v54" strokeWidth="1.35" />
          <path d="M82 188v-52c0-10 7-18 15-18s15 8 15 18v52" strokeWidth="1" opacity="0.7" />
          {/* Tall slender central lancet & spire finial */}
          <path d="M97 38V16" strokeWidth="1.4" />
          <path d="M90 24h14" strokeWidth="1.2" />
          <circle cx="97" cy="76" r="8" strokeWidth="1.2" />
          {/* Quiet side buttress lines */}
          <path d="M52 114H36v74" strokeWidth="1.15" opacity="0.75" />
          <path d="M142 114h16v74" strokeWidth="1.15" opacity="0.75" />
          <path d="M36 114l16-14M158 114l-16-14" strokeWidth="1.1" opacity="0.75" />
        </svg>
      )}

      {themeId === 'cinema' && (
        /* Single minimalist vintage twin-reel cinema camera line sketch */
        <svg viewBox="0 0 200 185" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {/* Twin film reels */}
          <circle cx="76" cy="54" r="24" strokeWidth="1.45" />
          <circle cx="76" cy="54" r="7" strokeWidth="1.15" />
          <circle cx="128" cy="58" r="20" strokeWidth="1.45" />
          <circle cx="128" cy="58" r="6" strokeWidth="1.15" />
          {/* Camera body */}
          <rect x="54" y="82" width="88" height="52" rx="6" strokeWidth="1.45" />
          <path d="M68 96h34M68 108h24" strokeWidth="1.1" opacity="0.72" />
          {/* Matte-box lens */}
          <path d="M142 94l34-12v52l-34-12" strokeWidth="1.45" />
          <line x1="164" y1="86" x2="164" y2="130" strokeWidth="1" opacity="0.65" />
          {/* Tripod legs */}
          <path d="M98 134v36M98 134l-32 38M98 134l32 38" strokeWidth="1.35" />
        </svg>
      )}

      {themeId === 'midnight' && (
        /* Single minimalist crescent moon & fountain pen nib ink sketch */
        <svg viewBox="0 0 185 200" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {/* Crescent moon */}
          <path d="M116 34a46 46 0 1 0 38 72 36 36 0 1 1-38-72Z" strokeWidth="1.45" />
          {/* Delicate four-point star */}
          <path d="M138 44v16M130 52h16" strokeWidth="1.2" />
          {/* Minimal fountain pen nib angled quietly below */}
          <path d="M52 178l44-44 26-8-8 26-44 44" strokeWidth="1.4" />
          <path d="M122 126l-24 24" strokeWidth="1.1" opacity="0.78" />
          <circle cx="94" cy="154" r="3" strokeWidth="1.15" />
        </svg>
      )}
    </div>
  );
}
