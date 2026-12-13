export type StoryThemeId =
  | 'dark-cinematic'
  | 'medieval-chronicles'
  | 'love-memories'
  | 'dark-fantasy'
  | 'vintage-cinema'
  | 'classic-writer';

export interface ThemeDefinition {
  id: StoryThemeId;
  name: string;
  tagline: string;
  description: string;
  transitionLabel: string;
  isDefaultFoundation?: boolean;
  isLightSurface: boolean;
  swatches: {
    canvas: string;
    surface: string;
    accent: string;
    ink: string;
  };
  pdfAccentHex: string;
  previewQuote: string;
}

export const STORY_THEMES: ThemeDefinition[] = [
  {
    id: 'medieval-chronicles',
    name: 'Medieval Chronicles',
    tagline: 'Ancient parchment, kingdoms, and gilded borders',
    description:
      'Aged vellum tones, antique crimson wax and burnished gold accents, framed like a royal chronicle from a candlelit scriptorium.',
    transitionLabel: 'Unfurling ancient parchment…',
    isLightSurface: true,
    swatches: {
      canvas: '#1e1711',
      surface: '#f3e7cf',
      accent: '#9b6b2f',
      ink: '#2d2015',
    },
    pdfAccentHex: '#8b5e27',
    previewQuote: 'In the third winter of the Ash Crown, the bells of the citadel rang without wind.',
  },
  {
    id: 'love-memories',
    name: 'Love & Memories',
    tagline: 'Petals, warm cream, and tender romantic light',
    description:
      'Soft ivory parchment, dusty rose and warm blush-gold accents, accompanied by drifting blossoms for letters, romance, and cherished memories.',
    transitionLabel: 'Drifting petals & soft light…',
    isLightSurface: true,
    swatches: {
      canvas: '#24191e',
      surface: '#fbf3ef',
      accent: '#b86878',
      ink: '#3a242b',
    },
    pdfAccentHex: '#a35667',
    previewQuote: 'She kept the dried lavender inside the margins of the page where he had paused.',
  },
  {
    id: 'dark-fantasy',
    name: 'Dark Fantasy',
    tagline: 'Dark parchment, silver ornaments, and obsidian mystery',
    description:
      'Moonlit slate, midnight violet shadows, and cold burnished silver details crafted for gothic tales, thrillers, and arcane worlds.',
    transitionLabel: 'Entering the shadowed realm…',
    isLightSurface: false,
    swatches: {
      canvas: '#090a10',
      surface: '#121420',
      accent: '#a9b7d0',
      ink: '#e8ecf4',
    },
    pdfAccentHex: '#4f5d75',
    previewQuote: 'Every mirror in the silver tower remembered a face that no longer walked the halls.',
  },
  {
    id: 'vintage-cinema',
    name: 'Vintage Cinema',
    tagline: 'Sepia film grain, typewriter ink, and silver-screen glow',
    description:
      'Warm sepia studio lighting, amber projector glow, and crisp vintage typewriter accents inspired by classic cinema and noir scripts.',
    transitionLabel: 'Rolling sepia film reel…',
    isLightSurface: false,
    swatches: {
      canvas: '#14100c',
      surface: '#1f1812',
      accent: '#d49a52',
      ink: '#efe2ce',
    },
    pdfAccentHex: '#8c6239',
    previewQuote: 'Rain streaks across the diner window as the projector hums in the booth above.',
  },
  {
    id: 'classic-writer',
    name: 'Classic Writer',
    tagline: 'Clean ivory paper, timeless ink, and pure editorial focus',
    description:
      'An understated, refined literary workspace with crisp warm paper, deep charcoal ink, and zero visual distraction for long-form prose.',
    transitionLabel: 'Opening a fresh page…',
    isLightSurface: true,
    swatches: {
      canvas: '#18181b',
      surface: '#f9f8f4',
      accent: '#4a5568',
      ink: '#1f2328',
    },
    pdfAccentHex: '#334155',
    previewQuote: 'Clarity is the quietest form of elegance on a printed page.',
  },
];

export const DEFAULT_FOUNDATION_THEME: ThemeDefinition = {
  id: 'dark-cinematic',
  name: 'Dark Cinematic',
  tagline: 'Obsidian ink, warm ember, and antique gold (My Tales Default)',
  description:
    'The signature My Tales sanctuary palette — deep obsidian backgrounds, warm ember highlights, and antique gold typography.',
  transitionLabel: 'Entering My Tales Sanctuary…',
  isDefaultFoundation: true,
  isLightSurface: false,
  swatches: {
    canvas: '#08070b',
    surface: '#14111a',
    accent: '#d6a955',
    ink: '#f4ece1',
  },
  pdfAccentHex: '#9a6f2d',
  previewQuote: 'Every thought deserves a place.',
};

export const ALL_THEMES: ThemeDefinition[] = [DEFAULT_FOUNDATION_THEME, ...STORY_THEMES];

export const THEME_MAP: Record<StoryThemeId, ThemeDefinition> = ALL_THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme;
    return acc;
  },
  {} as Record<StoryThemeId, ThemeDefinition>
);
