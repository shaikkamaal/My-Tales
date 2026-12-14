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


/* ==========================================================================
   BRAND-NEW UNIQUE COMPLEMENTARY WATERMARKS (No Mirrored Repeats!)
   ========================================================================== */

/* Dark Cinematic — Hanging Writer's Lantern & Unfurled Wax-Sealed Scroll */
export function DarkCinematicLanternSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 120 156" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M60 8V28" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="34" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M36 52C42 42 50 38 60 38C70 38 78 42 84 52H36Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.1"
        strokeLinejoin="round"
      />
      <path
        d="M38 52L32 114H88L82 52"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M48 52L46 114M72 52L74 114" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.6" />
      {/* Inner Ember Flame */}
      <path
        d="M60 68C54 78 52 86 56 94C58 98 62 98 64 94C68 86 66 78 60 68Z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <path
        d="M26 114H94L86 126H34L26 114Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.08"
        strokeLinejoin="round"
      />
      <path d="M52 126L60 142L68 126" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
      {/* Soft Light Rays */}
      <path
        d="M16 82H24M96 82H104M20 64L27 68M100 64L93 68"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

export function DarkCinematicScrollSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 210 130" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Left Rolled Scroll Edge */}
      <path
        d="M30 24C20 24 14 32 14 42V96C14 106 22 112 32 112C42 112 48 106 48 96V42"
        stroke="currentColor"
        strokeWidth="1.65"
        fill="currentColor"
        fillOpacity="0.08"
      />
      {/* Main Unfurled Parchment Body */}
      <path
        d="M30 24H168C178 24 186 32 186 42V88C186 98 178 104 168 104H48"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      {/* Right Curled Roll */}
      <path
        d="M168 24C159 24 154 31 154 40C154 48 160 54 168 54H186"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      {/* Manuscript Lines */}
      <path
        d="M64 46H138M64 60H144M64 74H126M64 88H106"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.68"
      />
      {/* Wax Seal & Ribbons */}
      <circle cx="144" cy="92" r="11" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.16" />
      <circle cx="144" cy="92" r="5" stroke="currentColor" strokeWidth="1.1" />
      <path d="M139 102L134 120L143 114L149 122L148 103" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
    </svg>
  );
}

/* Medieval Chronicles — Ceremonial Greatsword & Royal Compass Decree */
export function MedievalSwordBannerSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 130 156" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Pommel & Grip */}
      <circle cx="65" cy="18" r="6" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.12" />
      <path d="M65 24V44" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {/* Ornate Crossguard */}
      <path
        d="M34 44C44 48 54 48 65 48C76 48 86 48 96 44L88 52H42L34 44Z"
        stroke="currentColor"
        strokeWidth="1.55"
        fill="currentColor"
        fillOpacity="0.12"
        strokeLinejoin="round"
      />
      {/* Blade */}
      <path
        d="M58 52L60 124L65 144L70 124L72 52"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.08"
        strokeLinejoin="round"
      />
      <path d="M65 54V128" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.65" />
      {/* Draped Heraldic Banner */}
      <path
        d="M42 52V104L56 94L58 52M88 52V104L74 94L72 52"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeOpacity="0.72"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MedievalWaxScrollSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 210 140" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Antique Compass Rose */}
      <circle cx="62" cy="70" r="44" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.7" />
      <circle cx="62" cy="70" r="35" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.65" />
      <path
        d="M62 20L70 62L112 70L70 78L62 120L54 78L12 70L54 62L62 20Z"
        stroke="currentColor"
        strokeWidth="1.45"
        fill="currentColor"
        fillOpacity="0.12"
        strokeLinejoin="round"
      />
      <circle cx="62" cy="70" r="5" fill="currentColor" />
      {/* Royal Goblet & Scroll Ribbon Accent */}
      <path
        d="M132 34H184L176 68C174 78 166 84 158 84C150 84 142 78 140 68L132 34Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.1"
        strokeLinejoin="round"
      />
      <path d="M158 84V112M140 112H176" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M142 46H174" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.65" />
    </svg>
  );
}

/* Love & Memories — Wax-Sealed Love Letter & Delicate Crescent Flower Wreath */
export function LoveSealedLetterSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 160 130" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Envelope Body */}
      <rect
        x="18"
        y="34"
        width="116"
        height="76"
        rx="6"
        stroke="currentColor"
        strokeWidth="1.7"
        fill="currentColor"
        fillOpacity="0.09"
      />
      {/* Envelope Flap */}
      <path
        d="M20 38L76 78L132 38"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M22 106L58 76M130 106L94 76"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.6"
      />
      {/* Heart Wax Seal */}
      <path
        d="M76 86C76 86 64 78 64 70C64 65 68 62 72 64C74 65 75.5 67 76 68.5C76.5 67 78 65 80 64C84 62 88 65 88 70C88 78 76 86 76 86Z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.24"
      />
      {/* Tucked Lavender Sprig */}
      <path d="M114 34C122 22 132 14 144 10" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      <ellipse cx="127" cy="21" rx="4" ry="2.2" transform="rotate(-35 127 21)" fill="currentColor" fillOpacity="0.55" />
      <ellipse cx="136" cy="14" rx="4" ry="2.2" transform="rotate(-35 136 14)" fill="currentColor" fillOpacity="0.55" />
      <ellipse cx="134" cy="24" rx="3.8" ry="2" transform="rotate(20 134 24)" fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

export function LoveBlossomWreathSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 165 155" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Crescent Vine Arc */}
      <path
        d="M36 28C16 62 24 106 58 128C92 148 134 134 148 98"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path
        d="M44 36C28 66 35 102 64 120C92 136 124 125 136 96"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      {/* Five-Petal Wildflower Blossoms */}
      <g transform="translate(38 82)">
        <circle cx="0" cy="-9" r="5" stroke="currentColor" strokeWidth="1.25" fill="currentColor" fillOpacity="0.14" />
        <circle cx="8.5" cy="-3" r="5" stroke="currentColor" strokeWidth="1.25" fill="currentColor" fillOpacity="0.14" />
        <circle cx="5" cy="7" r="5" stroke="currentColor" strokeWidth="1.25" fill="currentColor" fillOpacity="0.14" />
        <circle cx="-5" cy="7" r="5" stroke="currentColor" strokeWidth="1.25" fill="currentColor" fillOpacity="0.14" />
        <circle cx="-8.5" cy="-3" r="5" stroke="currentColor" strokeWidth="1.25" fill="currentColor" fillOpacity="0.14" />
        <circle cx="0" cy="0" r="3" fill="currentColor" />
      </g>
      <g transform="translate(96 130)">
        <circle cx="0" cy="-7" r="4" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.14" />
        <circle cx="6.5" cy="-2" r="4" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.14" />
        <circle cx="4" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.14" />
        <circle cx="-4" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.14" />
        <circle cx="-6.5" cy="-2" r="4" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.14" />
        <circle cx="0" cy="0" r="2.4" fill="currentColor" />
      </g>
      {/* Delicate Leaves */}
      <path d="M56 116C48 106 54 96 66 98C68 108 64 114 56 116Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.12" />
      <path d="M126 112C122 100 130 92 140 96C140 106 134 112 126 112Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.12" />
    </svg>
  );
}

/* Dark Fantasy — Midnight Raven on Branch & Obsidian Arcane Spire */
export function DarkFantasyRavenSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 164 148" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Perched Raven Silhouette */}
      <path
        d="M52 46C62 34 78 32 88 42L104 40L92 50C98 62 96 80 86 96L54 118L44 114L62 92C50 84 44 64 52 46Z"
        stroke="currentColor"
        strokeWidth="1.7"
        fill="currentColor"
        fillOpacity="0.14"
        strokeLinejoin="round"
      />
      {/* Wing Feather Strokes */}
      <path d="M58 64C68 70 76 80 82 90M64 58C74 64 82 74 86 84" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.65" strokeLinecap="round" />
      <circle cx="80" cy="44" r="1.8" fill="currentColor" />
      {/* Gnarled Branch */}
      <path
        d="M14 114C44 104 82 102 146 112M106 107L124 94M40 107L26 96"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      {/* Night Stars */}
      <path d="M126 26L128 32L134 34L128 36L126 42L124 36L118 34L124 32L126 26Z" fill="currentColor" />
      <circle cx="34" cy="34" r="2" fill="currentColor" />
      <circle cx="142" cy="54" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function DarkFantasyCrystalTowerSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 210 154" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Floating Arcane Crystal */}
      <path
        d="M105 14L118 36L105 56L92 36L105 14Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.18"
        strokeLinejoin="round"
      />
      <path d="M105 14V56M92 36H118" stroke="currentColor" strokeWidth="1" strokeOpacity="0.65" />
      {/* Gothic Obsidian Spire */}
      <path
        d="M78 144L88 68L105 58L122 68L132 144"
        stroke="currentColor"
        strokeWidth="1.7"
        fill="currentColor"
        fillOpacity="0.1"
        strokeLinejoin="round"
      />
      {/* Flanking Crags */}
      <path
        d="M26 144L54 96L74 116L82 106M184 144L156 96L136 116L128 106"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Gothic Lancet Windows */}
      <path
        d="M105 78C101 82 101 92 101 102H109C109 92 109 82 105 78Z"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path d="M16 144H194" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/* Vintage Cinema — Director's Clapperboard & Admit-One Cinema Ticket */
export function VintageClapperboardSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 160 144" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Hinged Top Clapper Stick (angled open) */}
      <g transform="rotate(-14 26 52)">
        <rect
          x="24"
          y="30"
          width="112"
          height="18"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.7"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <path
          d="M42 30L34 48M64 30L56 48M86 30L78 48M108 30L100 48M128 30L120 48"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </g>
      {/* Slate Board */}
      <rect
        x="24"
        y="54"
        width="112"
        height="72"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <path d="M24 74H136M24 98H136M78 74V126" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
      <circle cx="32" cy="64" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function VintageCinemaTicketSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 206 122" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Notched Vintage Ticket Outline */}
      <path
        d="M22 24H184V46C176 46 172 52 172 61C172 70 176 76 184 76V98H22V76C30 76 34 70 34 61C34 52 30 46 22 46V24Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.09"
        strokeLinejoin="round"
      />
      {/* Inner Double Frame */}
      <rect
        x="38"
        y="34"
        width="130"
        height="54"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.7"
      />
      {/* Perforation Line */}
      <path d="M138 34V88" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 4" />
      {/* Star Emblem & Classic Ticket Lines */}
      <path
        d="M68 48L71 55L79 56L73 61L75 69L68 65L61 69L63 61L57 56L65 55L68 48Z"
        stroke="currentColor"
        strokeWidth="1.35"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path d="M90 54H126M90 66H120" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M148 52V70M156 52V70" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.7" />
    </svg>
  );
}

/* Classic Writer — Glass Inkwell with Quill & Vintage Desk Typewriter */
export function ClassicInkwellSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 144 152" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Feather Quill Resting in Bottle */}
      <path
        d="M84 70C96 48 112 28 128 16C124 38 112 58 92 72"
        stroke="currentColor"
        strokeWidth="1.55"
        fill="currentColor"
        fillOpacity="0.1"
        strokeLinejoin="round"
      />
      <path d="M74 84L126 18" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      {/* Faceted Glass Ink Bottle */}
      <rect x="52" y="70" width="36" height="12" rx="3" stroke="currentColor" strokeWidth="1.65" />
      <path
        d="M46 82H94L104 102V130C104 134 100 138 96 138H44C40 138 36 134 36 130V102L46 82Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.09"
        strokeLinejoin="round"
      />
      {/* Ink Level Wave */}
      <path
        d="M38 114C52 110 66 118 80 114C90 111 98 112 102 114"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeOpacity="0.7"
      />
    </svg>
  );
}

export function ClassicTypewriterSvg(props: IconSvgProps) {
  return (
    <svg viewBox="0 0 206 138" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Emerging Manuscript Sheet */}
      <path
        d="M66 18H140V58H66V18Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <path d="M78 30H128M78 40H122M78 50H112" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeOpacity="0.7" />
      {/* Platen Roller & Knobs */}
      <rect x="44" y="54" width="118" height="14" rx="5" stroke="currentColor" strokeWidth="1.65" />
      <path d="M32 61H44M162 61H174" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Typewriter Chassis */}
      <path
        d="M42 68H164L180 112C182 118 178 124 172 124H34C28 124 24 118 26 112L42 68Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.1"
        strokeLinejoin="round"
      />
      {/* Key Rows */}
      <circle cx="62" cy="92" r="4" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="80" cy="92" r="4" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="98" cy="92" r="4" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="116" cy="92" r="4" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="134" cy="92" r="4" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="152" cy="92" r="4" stroke="currentColor" strokeWidth="1.25" />
      <rect x="74" y="106" width="58" height="7" rx="3" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  );
}
