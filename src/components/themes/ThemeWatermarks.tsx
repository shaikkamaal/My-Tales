import type { SVGProps } from 'react';

type IconSvgProps = SVGProps<SVGSVGElement>;

/* ==========================================================================
   1. MEDIEVAL CHRONICLES — Castle Silhouette, Royal Crest & Illuminated Corner
   ========================================================================== */

export function MedievalCastleSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 260 150" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M14 142H246M28 142V86H42V72H36V62H44V68H50V62H58V72H52V86H74V54H84V36L96 18L108 36V54H118V76H142V50H150V30L164 12L178 30V50H186V86H208V72H202V62H210V68H216V62H224V72H218V86H232V142"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M112 142V112C112 101 120 94 130 94C140 94 148 101 148 112V142"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M96 18V8M96 8L109 12L96 16M164 12V3M164 3L176 7L164 11"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M92 64V74M100 64V74M160 60V70M168 60V70M45 104V114M215 104V114"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MedievalCrestSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Crown */}
      <path
        d="M36 34L42 18L53 28L60 14L67 28L78 18L84 34H36Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Shield */}
      <path
        d="M34 42H86V68C86 86 73 99 60 106C47 99 34 86 34 68V42Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Inner Heraldic Cross & Fleur */}
      <path
        d="M60 48V98M42 66H78"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="60" cy="66" r="6" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function MedievalCornerSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M4 60V12C4 7.5 7.5 4 12 4H60"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M11 48V16C11 13.2 13.2 11 16 11H48"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.7"
      />
      <path
        d="M4 22C12 22 22 12 22 4"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="14" cy="14" r="2.2" fill="currentColor" />
    </svg>
  );
}

/* ==========================================================================
   2. LOVE & MEMORIES — Botanical Rose Branch, Detailed Butterfly & Heart Flourish
   ========================================================================== */

export function LoveButterflySvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 140 110" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Left Upper Wing */}
      <path
        d="M70 52C58 24 22 10 12 28C4 42 18 62 46 60C55 59 64 56 70 52Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.12"
      />
      {/* Right Upper Wing */}
      <path
        d="M70 52C82 24 118 10 128 28C136 42 122 62 94 60C85 59 76 56 70 52Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.12"
      />
      {/* Left Lower Wing */}
      <path
        d="M68 58C48 60 22 70 28 86C34 100 56 94 66 74"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.09"
      />
      {/* Right Lower Wing */}
      <path
        d="M72 58C92 60 118 70 112 86C106 100 84 94 74 74"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.09"
      />
      {/* Wing Details */}
      <circle cx="38" cy="39" r="5" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="102" cy="39" r="5" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M70 36V82"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Antennae */}
      <path
        d="M69 36C65 24 58 18 53 16M71 36C75 24 82 18 87 16"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LoveFloralBranchSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 180 150" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Main Stem */}
      <path
        d="M16 136C48 110 86 82 146 32"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <path
        d="M54 108C40 94 42 74 62 72C66 86 64 98 54 108Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M84 84C98 96 118 94 122 76C108 70 94 74 84 84Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M106 64C94 50 98 34 114 34C116 46 114 56 106 64Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      {/* Primary Rose Blossom */}
      <g transform="translate(142 30)">
        <circle cx="0" cy="0" r="14" stroke="currentColor" strokeWidth="1.4" fill="currentColor" fillOpacity="0.12" />
        <path
          d="M-6 -2C-6 -8 4 -10 8 -4C11 2 4 9 -3 7C-9 5 -8 -4 -1 -5C4 -5 5 1 1 3"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
      {/* Secondary Bud */}
      <g transform="translate(52 60)">
        <circle cx="0" cy="0" r="8" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" />
        <path d="M-3 0C-2 -4 4 -4 4 1C4 4 -1 5 -3 2" stroke="currentColor" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

/* ==========================================================================
   3. DARK FANTASY — Dragon Silhouette, Crescent Moon & Arcane Rune Circle
   ========================================================================== */

export function DarkFantasyDragonSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 220 150" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Sweeping Dragon Wings & Sinuous Body */}
      <path
        d="M20 124C44 96 74 86 102 92C122 96 138 112 162 108C184 104 198 86 206 68"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Upper Wing */}
      <path
        d="M96 88C84 52 54 24 22 18C44 38 46 54 38 72C56 64 68 70 76 86"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.1"
        strokeLinejoin="round"
      />
      {/* Rear Wing */}
      <path
        d="M110 88C118 48 148 22 184 18C164 38 164 56 172 74C152 66 136 72 124 88"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.08"
        strokeLinejoin="round"
      />
      {/* Dragon Head & Horns */}
      <path
        d="M192 74L208 62L214 68L202 78M204 64L198 52M208 63L210 50"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tail Spike */}
      <path
        d="M20 124L10 132L18 136L24 126"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DarkFantasyMoonRuneSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 130 130" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Arcane Outer Circle */}
      <circle cx="65" cy="65" r="52" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" />
      <circle cx="65" cy="65" r="44" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
      {/* Crescent Moon */}
      <path
        d="M72 34C54 36 42 50 44 68C46 84 60 96 76 94C64 90 56 78 56 64C56 50 62 40 72 34Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.14"
      />
      {/* Stars & Rune Diamond */}
      <path
        d="M84 44L86 50L92 52L86 54L84 60L82 54L76 52L82 50L84 44Z"
        fill="currentColor"
      />
      <path
        d="M65 13V21M65 109V117M13 65H21M109 65H117"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ==========================================================================
   4. VINTAGE CINEMA — Film Reel & Vintage Camera Silhouette
   ========================================================================== */

export function VintageFilmReelSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="70" cy="70" r="54" stroke="currentColor" strokeWidth="2" />
      <circle cx="70" cy="70" r="46" stroke="currentColor" strokeWidth="1" strokeOpacity="0.65" />
      <circle cx="70" cy="70" r="11" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="70" cy="36" r="11" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="70" cy="104" r="11" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="36" cy="70" r="11" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="104" cy="70" r="11" stroke="currentColor" strokeWidth="1.4" />
      {/* Trailing Film Tail */}
      <path
        d="M70 124H132"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function VintageCameraSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Dual Reels */}
      <circle cx="58" cy="34" r="18" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="58" cy="34" r="5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="102" cy="34" r="18" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="102" cy="34" r="5" stroke="currentColor" strokeWidth="1.2" />
      {/* Camera Body */}
      <rect x="38" y="54" width="84" height="44" rx="6" stroke="currentColor" strokeWidth="1.6" />
      {/* Lens Cone */}
      <path
        d="M122 64L154 52V100L122 88V64Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Viewfinder detail */}
      <rect x="52" y="66" width="22" height="14" rx="2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/* ==========================================================================
   5. CLASSIC WRITER — Fountain Pen Nib & Open Literary Book
   ========================================================================== */

export function ClassicFountainPenSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g transform="rotate(-38 70 70)">
        {/* Nib Tip */}
        <path
          d="M70 18L88 64L80 90H60L52 64L70 18Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.08"
        />
        {/* Slit & Breather Hole */}
        <path d="M70 18V56" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="70" cy="60" r="4" stroke="currentColor" strokeWidth="1.3" />
        {/* Pen Collar & Barrel */}
        <rect x="57" y="90" width="26" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M60 99V124M80 99V124" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function ClassicOpenBookSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M90 28C74 18 46 16 20 24V90C46 82 74 84 90 94C106 84 134 82 160 90V24C134 16 106 18 90 28Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M90 28V94" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M34 40H74M34 52H74M34 64H66M106 40H146M106 52H146M106 64H138"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
    </svg>
  );
}
