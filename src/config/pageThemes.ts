/**
 * Minimal, professional page-only themes for Writing Studio and Screenplay Studio papers.
 * Strictly scoped to the writing page sheet — NEVER alters the surrounding My Tales app UI.
 */

export type PageThemeId = 'clean' | 'love' | 'parchment' | 'cinema' | 'midnight';

export interface PageThemeMeta {
  id: PageThemeId;
  name: string;
  description: string;
}

export const PAGE_THEMES: PageThemeMeta[] = [
  {
    id: 'clean',
    name: 'Clean Paper',
    description: 'Pure, distraction-free paper with zero ornamentation.',
  },
  {
    id: 'love',
    name: 'Love & Letters',
    description: 'Warm blush-ivory stationery with one delicate botanical rose sketch.',
  },
  {
    id: 'parchment',
    name: 'Chronicle Parchment',
    description: 'Refined archival cream paper with one minimalist archway tower sketch.',
  },
  {
    id: 'cinema',
    name: 'Vintage Cinema',
    description: 'Warm sepia script stock with one minimalist twin-reel camera sketch.',
  },
  {
    id: 'midnight',
    name: 'Midnight Ink',
    description: 'Deep charcoal editorial paper with one minimalist crescent & nib sketch.',
  },
];

/**
 * Safely maps any stored or legacy v1–v3 themeId to a valid V4 PageThemeId
 * without losing or altering existing user documents.
 */
export function resolvePageTheme(raw?: string | null): PageThemeId {
  switch (raw) {
    case 'love':
    case 'love-memories':
      return 'love';
    case 'parchment':
    case 'medieval-chronicles':
      return 'parchment';
    case 'cinema':
    case 'vintage-cinema':
      return 'cinema';
    case 'midnight':
    case 'dark-fantasy':
      return 'midnight';
    case 'clean':
    case 'classic-writer':
    case 'dark-cinematic':
    default:
      return 'clean';
  }
}
