import type { SVGProps } from 'react';

type IconSvgProps = SVGProps<SVGSVGElement>;

/* ==========================================================================
   0. DARK CINEMATIC — Minimal Ember Flame-Quill & Subtle Dragon Silhouette
   ========================================================================== */

export function DarkCinematicQuillFlameSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Delicate Astrolabe Ring */}
      <circle cx="70" cy="70" r="52" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
      <circle
        cx="70"
        cy="70"
        r="42"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeDasharray="3 5"
        strokeOpacity="0.55"
      />
      {/* Stylized Feather Quill / Ember Flame */}
      <path
        d="M88 26C62 40 46 66 44 102C68 94 92 72 96 42C97 35 94 29 88 26Z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.08"
        strokeLinejoin="round"
      />
      <path
        d="M36 112C48 92 66 64 88 26"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M64 68L54 64M74 54L64 50M58 82L70 84"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

export function DarkCinematicDragonSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 240 150" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Minimalist Sweeping Dragon Crest */}
      <path
        d="M24 126C52 98 86 90 116 96C140 101 158 116 184 108C204 102 218 84 224 66"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M112 92C98 56 66 28 32 24C56 44 58 60 50 76C68 68 82 74 92 90"
        stroke="currentColor"
        strokeWidth="1.45"
        fill="currentColor"
        fillOpacity="0.09"
        strokeLinejoin="round"
      />
      <path
        d="M126 92C136 54 166 28 202 24C182 44 182 60 190 76C170 68 154 74 142 92"
        stroke="currentColor"
        strokeWidth="1.45"
        fill="currentColor"
        fillOpacity="0.07"
        strokeLinejoin="round"
      />
      <path
        d="M210 72L226 60L232 66L218 76M222 62L216 50"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ==========================================================================
   1. MEDIEVAL CHRONICLES — Castle Silhouette, Royal Crest & Illuminated Corner
   ========================================================================== */

export function MedievalCastleSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 280 160" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Rolling Citadel Hill */}
      <path
        d="M8 150C68 142 212 142 272 150"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Main Castle Silhouette */}
      <path
        d="M20 146V90H34V74H28V64H36V70H42V64H50V74H44V90H68V56H78V38L92 18L106 38V56H118V76H126V48L140 24L154 48V76H162V56H174V38L188 18L202 38V56H212V90H236V74H230V64H238V70H244V64H252V74H246V90H260V146H20Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.09"
      />
      {/* Central Keep Arched Gate & Portcullis */}
      <path
        d="M122 146V114C122 103 130 96 140 96C150 96 158 103 158 114V146"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <path
        d="M132 100V146M140 96V146M148 100V146M123 116H157M123 130H157"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeOpacity="0.65"
      />
      {/* Royal Pennant Banners */}
      <path
        d="M92 18V7M92 7L107 11L92 15M140 24V10M140 10L156 14L140 18M188 18V7M188 7L203 11L188 15"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arched Arrow Slits & Battlement Details */}
      <path
        d="M88 66V78M96 66V78M136 58V70M144 58V70M184 66V78M192 66V78M38 108V120M242 108V120"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M68 90H212"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

export function MedievalCrestSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 132 132" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Five-Point Royal Crown */}
      <path
        d="M38 36L44 18L56 29L66 13L76 29L88 18L94 36H38Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <circle cx="44" cy="15" r="2" fill="currentColor" />
      <circle cx="66" cy="10" r="2.3" fill="currentColor" />
      <circle cx="88" cy="15" r="2" fill="currentColor" />
      {/* Double-Rimmed Heraldic Shield */}
      <path
        d="M36 44H96V72C96 92 81 107 66 116C51 107 36 92 36 72V44Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <path
        d="M42 50H90V71C90 87 78 100 66 108C54 100 42 87 42 71V50Z"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeOpacity="0.65"
      />
      {/* Inner Heraldic Cross & Medallion */}
      <path
        d="M66 52V104M46 72H86"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <circle cx="66" cy="72" r="7" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="66" cy="72" r="2.2" fill="currentColor" />
      {/* Flanking Laurel Flourishes */}
      <path
        d="M28 58C20 72 22 92 36 104M104 58C112 72 110 92 96 104"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
    </svg>
  );
}

export function MedievalCornerSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 68 68" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M4 64V13C4 8 8 4 13 4H64"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M11 54V17C11 13.7 13.7 11 17 11H54"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.75"
      />
      <path
        d="M4 26C14 26 26 14 26 4"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M15 11L19 15L15 19L11 15L15 11Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* ==========================================================================
   2. LOVE & MEMORIES — Botanical Rose Branch, Detailed Butterfly & Petals
   ========================================================================== */

export function LoveButterflySvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 150 118" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Left Upper Wing */}
      <path
        d="M75 54C62 22 22 8 12 28C4 43 18 66 48 63C58 62 68 58 75 54Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.16"
      />
      {/* Right Upper Wing */}
      <path
        d="M75 54C88 22 128 8 138 28C146 43 132 66 102 63C92 62 82 58 75 54Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.16"
      />
      {/* Left Lower Wing */}
      <path
        d="M73 61C51 63 22 74 29 92C36 107 59 100 71 78"
        stroke="currentColor"
        strokeWidth="1.65"
        fill="currentColor"
        fillOpacity="0.13"
      />
      {/* Right Lower Wing */}
      <path
        d="M77 61C99 63 128 74 121 92C114 107 91 100 79 78"
        stroke="currentColor"
        strokeWidth="1.65"
        fill="currentColor"
        fillOpacity="0.13"
      />
      {/* Delicate Wing Veining */}
      <path
        d="M70 51C54 41 36 32 22 30M68 55C50 51 34 50 22 52M80 51C96 41 114 32 128 30M82 55C100 51 116 50 128 52"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M68 65C54 73 43 82 36 90M82 65C96 73 107 82 114 90"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      {/* Wing Pearl Spots */}
      <circle cx="40" cy="40" r="5.5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="110" cy="40" r="5.5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="48" cy="82" r="3.2" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="102" cy="82" r="3.2" stroke="currentColor" strokeWidth="1.1" />
      {/* Body & Curled Antennae */}
      <path
        d="M75 36V88"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M74 37C69 24 61 17 55 15C53 14.5 52 16.5 54 18M76 37C81 24 89 17 95 15C97 14.5 98 16.5 96 18"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LoveFloralBranchSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 196 164" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Sweeping Botanical Stem */}
      <path
        d="M16 148C54 120 96 88 158 34"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Secondary Twig */}
      <path
        d="M68 106C62 88 58 76 56 64"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Botanical Leaves with Center Veins */}
      <path
        d="M54 118C38 102 40 80 62 78C67 93 65 107 54 118Z"
        stroke="currentColor"
        strokeWidth="1.45"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M54 114L57 86" stroke="currentColor" strokeWidth="0.95" strokeOpacity="0.6" />

      <path
        d="M90 92C106 105 128 102 132 82C116 76 101 80 90 92Z"
        stroke="currentColor"
        strokeWidth="1.45"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M94 90L124 85" stroke="currentColor" strokeWidth="0.95" strokeOpacity="0.6" />

      <path
        d="M116 68C103 52 108 34 126 34C128 47 125 59 116 68Z"
        stroke="currentColor"
        strokeWidth="1.35"
        fill="currentColor"
        fillOpacity="0.12"
      />

      {/* Primary Layered Rose Blossom */}
      <g transform="translate(154 34)">
        <circle
          cx="0"
          cy="0"
          r="17"
          stroke="currentColor"
          strokeWidth="1.55"
          fill="currentColor"
          fillOpacity="0.15"
        />
        <path
          d="M-11 -4C-10 -12 4 -14 11 -6C15 2 7 12 -4 10C-13 8 -12 -5 -2 -7C5 -8 7 1 2 4C-2 6 -5 2 -2 -1"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </g>

      {/* Secondary Rose Bud */}
      <g transform="translate(55 58)">
        <circle
          cx="0"
          cy="0"
          r="9.5"
          stroke="currentColor"
          strokeWidth="1.35"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <path d="M-4 0C-3 -5 5 -5 5 1C5 5 -1 6 -4 2" stroke="currentColor" strokeWidth="1.2" />
      </g>

      {/* Drifting Detached Petals */}
      <path
        d="M168 82C175 76 184 78 182 86C179 92 170 90 168 82Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M98 134C104 128 112 130 110 137C108 142 100 140 98 134Z"
        stroke="currentColor"
        strokeWidth="1.15"
        fill="currentColor"
        fillOpacity="0.12"
      />
    </svg>
  );
}

/* ==========================================================================
   3. DARK FANTASY — Refined Dragon Line Art, Crescent Moon & Arcane Sigil
   ========================================================================== */

export function DarkFantasyDragonSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 236 160" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Sinuous Dragon Spine & Body */}
      <path
        d="M22 132C48 102 80 91 110 98C131 103 148 120 174 115C198 110 212 91 221 72"
        stroke="currentColor"
        strokeWidth="2.05"
        strokeLinecap="round"
      />
      {/* Subtle Belly Contour */}
      <path
        d="M54 112C78 102 102 104 124 112C146 120 168 123 190 112"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      {/* Upper Wing with Membrane Ribs */}
      <path
        d="M104 94C91 55 58 25 22 18C46 40 48 58 40 77C59 68 73 75 82 92"
        stroke="currentColor"
        strokeWidth="1.7"
        fill="currentColor"
        fillOpacity="0.14"
        strokeLinejoin="round"
      />
      <path
        d="M93 88L46 38M85 89L47 58M78 91L56 72"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      {/* Rear Wing with Membrane Ribs */}
      <path
        d="M118 94C127 51 159 23 198 18C176 40 176 59 185 78C164 70 146 76 133 94"
        stroke="currentColor"
        strokeWidth="1.7"
        fill="currentColor"
        fillOpacity="0.11"
        strokeLinejoin="round"
      />
      <path
        d="M126 89L176 38M132 90L176 59M138 92L166 74"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      {/* Horned Dragon Head & Jaw */}
      <path
        d="M206 78L223 65L230 72L216 83M219 67L212 53M224 66L226 51M213 78L220 84"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Dorsal Ridge Accents */}
      <path
        d="M78 96L82 90L87 95M144 109L149 103L154 109M176 112L182 106L187 110"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Barbed Tail Spike */}
      <path
        d="M22 132L10 141L19 146L26 135"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.16"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DarkFantasyMoonRuneSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 136 136" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Concentric Arcane Circles */}
      <circle cx="68" cy="68" r="56" stroke="currentColor" strokeWidth="1.35" strokeDasharray="5 4" />
      <circle cx="68" cy="68" r="47" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.7" />
      {/* Crescent Moon */}
      <path
        d="M75 35C56 37 43 52 45 71C47 88 62 101 79 99C66 95 58 82 58 67C58 52 65 41 75 35Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.18"
      />
      {/* Astral Star */}
      <path
        d="M88 45L90.5 52.5L98 55L90.5 57.5L88 65L85.5 57.5L78 55L85.5 52.5L88 45Z"
        fill="currentColor"
      />
      <circle cx="96" cy="74" r="2.2" fill="currentColor" />
      {/* Cardinal Rune Markers */}
      <path
        d="M68 12V22M68 114V124M12 68H22M114 68H124"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ==========================================================================
   4. VINTAGE CINEMA — Film Reel & Classic 35mm Cinema Camera
   ========================================================================== */

export function VintageFilmReelSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 148 148" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="72" cy="72" r="56" stroke="currentColor" strokeWidth="2.1" />
      <circle cx="72" cy="72" r="48" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.7" />
      <circle cx="72" cy="72" r="12" stroke="currentColor" strokeWidth="1.9" fill="currentColor" fillOpacity="0.12" />
      <circle cx="72" cy="72" r="4" fill="currentColor" />
      {/* Five Reel Cutouts */}
      <circle cx="72" cy="37" r="11" stroke="currentColor" strokeWidth="1.55" />
      <circle cx="105" cy="61" r="11" stroke="currentColor" strokeWidth="1.55" />
      <circle cx="92" cy="100" r="11" stroke="currentColor" strokeWidth="1.55" />
      <circle cx="52" cy="100" r="11" stroke="currentColor" strokeWidth="1.55" />
      <circle cx="39" cy="61" r="11" stroke="currentColor" strokeWidth="1.55" />
      {/* Trailing Film Leader with Sprocket Marks */}
      <path d="M72 128H140M84 136H140" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M94 128V136M108 128V136M122 128V136M136 128V136"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.75"
      />
    </svg>
  );
}

export function VintageCameraSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 194 132" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Dual 35mm Film Magazines */}
      <circle cx="62" cy="36" r="20" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.09" />
      <circle cx="62" cy="36" r="6" stroke="currentColor" strokeWidth="1.35" />
      <circle cx="110" cy="36" r="20" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.09" />
      <circle cx="110" cy="36" r="6" stroke="currentColor" strokeWidth="1.35" />
      {/* Camera Body */}
      <rect
        x="40"
        y="58"
        width="92"
        height="48"
        rx="7"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.08"
      />
      {/* Matte Box Lens Hood */}
      <path
        d="M132 69L168 55V109L132 95V69Z"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.1"
        strokeLinejoin="round"
      />
      <path d="M158 59V105" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.65" />
      {/* Viewfinder & Side Crank */}
      <rect x="54" y="70" width="26" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.35" />
      <circle cx="102" cy="82" r="7" stroke="currentColor" strokeWidth="1.35" />
      <path d="M102 82L116 96" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Base Mount */}
      <path d="M62 106L52 122M108 106L118 122M85 106V122" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* ==========================================================================
   5. CLASSIC WRITER — Fountain Pen Nib, Ink Flourish & Open Manuscript Book
   ========================================================================== */

export function ClassicFountainPenSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 148 148" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g transform="rotate(-38 74 74)">
        {/* Nib Tip */}
        <path
          d="M74 16L93 65L84 93H64L55 65L74 16Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.11"
        />
        {/* Engraved Slit & Breather Hole */}
        <path d="M74 16V58" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="74" cy="62" r="4.3" stroke="currentColor" strokeWidth="1.4" />
        {/* Engraved Nib Wings */}
        <path
          d="M62 72C66 78 70 81 74 81C78 81 82 78 86 72"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeOpacity="0.65"
        />
        {/* Pen Collar & Barrel */}
        <rect x="60" y="93" width="28" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.65" />
        <path d="M63 103V130M85 103V130" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
      </g>
      {/* Subtle Ink Flourish Line */}
      <path
        d="M24 120C48 114 78 124 118 116"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
    </svg>
  );
}

export function ClassicOpenBookSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 192 120" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Open Manuscript Pages */}
      <path
        d="M96 28C79 17 48 15 20 24V92C48 83 79 85 96 96C113 85 144 83 172 92V24C144 15 113 17 96 28Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.08"
        strokeLinejoin="round"
      />
      {/* Layered Page Edges */}
      <path
        d="M20 96C48 88 79 90 96 101C113 90 144 88 172 96"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      {/* Center Spine & Bookmark Ribbon */}
      <path d="M96 28V96" stroke="currentColor" strokeWidth="1.55" />
      <path
        d="M93 96V114L96 110L99 114V96"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Manuscript Text Lines */}
      <path
        d="M34 40H78M34 52H78M34 64H72M34 76H62M114 40H158M114 52H158M114 64H152M114 76H142"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
    </svg>
  );
}
