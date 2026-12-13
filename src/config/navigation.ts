export type SpaceIconKey =
  | 'sanctuary'
  | 'library'
  | 'writing-studio'
  | 'screenplay'
  | 'themes'
  | 'connections'
  | 'settings';

export type SpaceStatus = 'active' | 'planned';

export interface SpaceDefinition {
  id: string;
  title: string;
  shortTitle: string;
  path: string;
  icon: SpaceIconKey;
  status: SpaceStatus;
  versionLabel: string;
  tagline: string;
  description: string;
  highlights: string[];
  accentHue: 'gold' | 'ember' | 'bronze' | 'amethyst' | 'slate';
}

/**
 * Single source of truth for My Tales navigation, routes, and roadmap spaces.
 * Future versions (v1.1–v1.8) activate each space by updating its status and
 * mounting its dedicated workspace component in App.tsx.
 */
export const APP_SPACES: SpaceDefinition[] = [
  {
    id: 'dashboard',
    title: 'Sanctuary',
    shortTitle: 'Sanctuary',
    path: '/',
    icon: 'sanctuary',
    status: 'active',
    versionLabel: 'Version 1.0',
    tagline: 'Your creative home and daily spark',
    description:
      'A calm, atmospheric threshold into your personal writing universe — built to welcome every fleeting thought and grand narrative.',
    highlights: [
      'Daily original literary reflections and story prompts',
      'Direct doorway to every space in your creative universe',
      'Recent works shelf ready for your library in Version 1.1',
    ],
    accentHue: 'gold',
  },
  {
    id: 'library',
    title: 'Creative Library',
    shortTitle: 'Library',
    path: '/library',
    icon: 'library',
    status: 'active',
    versionLabel: 'Version 1.1',
    tagline: 'Stories, loglines, quotes, ideas & personal journal',
    description:
      'A curated vault where every form of expression has its own shelf — from a single half-remembered line of dialogue to a full short story or private memory.',
    highlights: [
      'Dedicated spaces for Stories, Storylines & Loglines, Quotes, Ideas, and Personal Journal',
      'Quick capture for fleeting sparks before they vanish',
      'Categories, custom tags, and instant local search',
    ],
    accentHue: 'gold',
  },
  {
    id: 'writing-studio',
    title: 'Writing Studio',
    shortTitle: 'Writing Studio',
    path: '/studio',
    icon: 'writing-studio',
    status: 'active',
    versionLabel: 'Version 1.2',
    tagline: 'Distraction-free rich-text manuscript editor',
    description:
      'An intimate, candlelit writing room designed for long-form immersion — with thoughtful typography, quiet autosave, and effortless manuscript organization.',
    highlights: [
      'Rich-text formatting crafted for literary prose',
      'Continuous local autosave with live save-status clarity',
      'Live word count, reading time, and document metadata',
    ],
    accentHue: 'ember',
  },
  {
    id: 'screenplay-studio',
    title: 'Screenplay Studio',
    shortTitle: 'Screenplay',
    path: '/screenplay',
    icon: 'screenplay',
    status: 'active',
    versionLabel: 'Version 1.3',
    tagline: 'Structured cinema-grade screenplay engine',
    description:
      'A genuine structured screenplay editor — not plain text with manual spaces. Write sluglines, action, characters, parentheticals, dialogue, and transitions with studio precision.',
    highlights: [
      'Smart automatic transitions (Scene Heading → Action → Character → Dialogue)',
      'Proper screenplay indentation, alignment, and character name suggestions',
      'Scene navigator to organize and reorder sequences effortlessly',
    ],
    accentHue: 'bronze',
  },
  {
    id: 'theme-gallery',
    title: 'Theme Gallery',
    shortTitle: 'Themes',
    path: '/themes',
    icon: 'themes',
    status: 'active',
    versionLabel: 'Version 1.4',
    tagline: 'Five bespoke literary worlds for individual stories',
    description:
      'Dress each story in the atmosphere it deserves — without ever altering a single word of your manuscript.',
    highlights: [
      'Five initial themes: Medieval Chronicles, Love & Memories, Dark Fantasy, Vintage Cinema, Classic Writer',
      'Per-story theme assignment with theme-specific opening transitions',
      'Instant switching built directly on Version 1.0 design tokens',
    ],
    accentHue: 'amethyst',
  },
  {
    id: 'connections',
    title: 'Creative Connections',
    shortTitle: 'Connections',
    path: '/connections',
    icon: 'connections',
    status: 'active',
    versionLabel: 'Version 1.5',
    tagline: 'Weave characters, scenes, quotes & shared worlds',
    description:
      'Link the threads of your imagination so a single quote can anchor a character, a scene can belong to a screenplay, and separate tales can share one living world.',
    highlights: [
      'Connect characters across stories and screenplays',
      'Attach quotes and stray ideas directly to storylines',
      'Build shared fictional worlds with clear narrative relationships',
    ],
    accentHue: 'slate',
  },
];

export const SETTINGS_SPACE: SpaceDefinition = {
  id: 'settings',
  title: 'Settings',
  shortTitle: 'Settings',
  path: '/settings',
  icon: 'settings',
  status: 'active',
  versionLabel: 'Version 1.7',
  tagline: 'Sanctuary preferences, offline PWA & data backups',
  description:
    'Control your My Tales opening experience, accessibility settings, mobile PWA installation, and full JSON backup & recovery.',
  highlights: [
    'Enable or disable the Fire-Dragon opening reveal',
    'Export and restore full JSON backups with pre-replace recovery snapshots',
    'Offline status and mobile PWA installation',
  ],
  accentHue: 'gold',
};

export interface RoadmapMilestone {
  version: string;
  title: string;
  summary: string;
  status: 'completed' | 'current' | 'upcoming';
}

export const ROADMAP_MILESTONES: RoadmapMilestone[] = [
  {
    version: 'v1.0',
    title: 'Foundation',
    summary: 'Sanctuary dashboard, fire-dragon reveal, responsive navigation, and themeable design system.',
    status: 'completed',
  },
  {
    version: 'v1.1',
    title: 'Creative Library',
    summary: 'Stories, storylines, quotes, ideas, personal journal, tags, and search.',
    status: 'completed',
  },
  {
    version: 'v1.2',
    title: 'Writing Studio',
    summary: 'Rich-text writing editor, autosave, word count, and manuscript organization.',
    status: 'completed',
  },
  {
    version: 'v1.3',
    title: 'Screenplay Studio',
    summary: 'Structured screenplay engine with smart element transitions and scene management.',
    status: 'completed',
  },
  {
    version: 'v1.4',
    title: 'Theme Gallery',
    summary: 'Five atmospheric story themes with per-story styling, transitions, and PDF/Word export.',
    status: 'completed',
  },
  {
    version: 'v1.5',
    title: 'Creative Connections',
    summary: 'Link characters, scenes, quotes, and shared fictional worlds.',
    status: 'completed',
  },
  {
    version: 'v1.6',
    title: 'Offline & Data Protection',
    summary: 'PWA installation, offline resilience, JSON backup/restore, and data recovery.',
    status: 'completed',
  },
  {
    version: 'v1.7',
    title: 'Export & Final Polish',
    summary: 'Professional & designed PDF exports, code splitting, error recovery, and polish.',
    status: 'current',
  },
  {
    version: 'v1.8',
    title: 'Deployment & Verification',
    summary: 'Production GitHub Pages deployment, mobile PWA install, and verification.',
    status: 'upcoming',
  },
];
