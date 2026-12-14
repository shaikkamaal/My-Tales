export type SpaceIconKey =
  | 'sanctuary'
  | 'library'
  | 'writing-studio'
  | 'screenplay'
  | 'themes'
  | 'connections'
  | 'learn'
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
 * Single source of truth for My Tales navigation, routes, and creative spaces.
 */
export const APP_SPACES: SpaceDefinition[] = [
  {
    id: 'dashboard',
    title: 'Sanctuary',
    shortTitle: 'Sanctuary',
    path: '/',
    icon: 'sanctuary',
    status: 'active',
    versionLabel: 'Sanctuary',
    tagline: 'Your creative home and daily spark',
    description:
      'A calm, atmospheric threshold into your personal writing universe — built to welcome every fleeting thought and grand narrative.',
    highlights: [
      'Daily original literary reflections and story prompts',
      'Direct doorway to every space in your creative universe',
      'Quick resume shelf for your most recent stories and screenplays',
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
      'A personal archive where every form of writing has its own shelf — from a single line of dialogue to a full short story or private memory.',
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
      'A calm, candlelit writing room for long-form stories — with clean typography, automatic local saving, and simple manuscript organization.',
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
      'A genuine structured screenplay editor — not plain text with manual spaces. Write sluglines, action, characters, parentheticals, dialogue, and transitions in industry-standard layout.',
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
      'Five bespoke themes: Medieval Chronicles, Love & Memories, Dark Fantasy, Vintage Cinema, Classic Writer',
      'Per-story theme assignment with theme-specific opening transitions',
      'Instant switching that never alters your manuscript text',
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
  {
    id: 'learn',
    title: 'Learn My Tales',
    shortTitle: 'Learn',
    path: '/learn',
    icon: 'learn',
    status: 'active',
    versionLabel: 'Version 2.4',
    tagline: 'Story craft, screenplay formatting, walkthrough & backup guide',
    description:
      'Beginner-friendly tutorials for storytelling and screenplays, visual formatting examples, a guided tour of My Tales, and a clear JSON backup guide.',
    highlights: [
      'Story-writing craft guides with clear visual examples',
      'Formatted screenplay tutorials and reference notes gallery',
      'Complete My Tales walkthrough and offline JSON backup safety guide',
    ],
    accentHue: 'gold',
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
