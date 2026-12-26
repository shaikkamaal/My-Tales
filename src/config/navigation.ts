export type SpaceIconKey =
  | 'sanctuary'
  | 'library'
  | 'writing-studio'
  | 'screenplay'
  | 'bioscope'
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
 * Single source of truth for My Tales V4 navigation, routes, and creative spaces.
 */
export const APP_SPACES: SpaceDefinition[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    shortTitle: 'Dashboard',
    path: '/',
    icon: 'sanctuary',
    status: 'active',
    versionLabel: 'Standard',
    tagline: 'Your calm, distraction-free writing home',
    description:
      'A focused, professional creative workspace for stories, screenplays, characters, and daily inspiration.',
    highlights: [
      'Daily literary reflections and story prompts',
      'Direct access to recent stories and screenplays',
      'Optional doorway into Bioscope Edition',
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
    versionLabel: 'Library',
    tagline: 'Stories, loglines, quotes, ideas & personal journal',
    description:
      'Organize every form of writing in one local archive — from a single quote to a full manuscript.',
    highlights: [
      'Stories, Storylines & Loglines, Quotes, Ideas, and Personal Journal',
      'Quick capture for fleeting sparks',
      'Tags, pinning, and instant local search',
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
    versionLabel: 'Studio',
    tagline: 'Distraction-free rich-text manuscript editor with offline Whisper',
    description:
      'A crisp writing room for stories, journals, and notes — featuring local autosave, on-device Whisper dictation, and PDF/Word exports.',
    highlights: [
      'Clean rich-text prose formatting',
      'On-device Whisper speech-to-text dictation',
      'Continuous local IndexedDB autosave and live stats',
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
    versionLabel: 'Cinema',
    tagline: 'Structured cinema-grade screenplay editor',
    description:
      'Write sluglines, action, characters, parentheticals, dialogue, and transitions in industry-standard layout.',
    highlights: [
      'Smart automatic transitions (Scene Heading → Action → Character → Dialogue)',
      'Character autocomplete and Scene Navigator',
      'Industry Screenplay PDF and Word (.docx) export',
    ],
    accentHue: 'bronze',
  },
  {
    id: 'connections',
    title: 'Characters & Notes',
    shortTitle: 'Characters',
    path: '/connections',
    icon: 'connections',
    status: 'active',
    versionLabel: 'Worlds',
    tagline: 'Fictional worlds, characters & narrative links',
    description:
      'Track characters, fictional worlds, and story relationships across your entire personal archive.',
    highlights: [
      'Connect characters across stories and screenplays',
      'Build shared fictional worlds and lore notes',
      'Import cast names directly from Screenplay Studio',
    ],
    accentHue: 'slate',
  },
  {
    id: 'bioscope',
    title: 'Bioscope Edition',
    shortTitle: 'Bioscope Edition',
    path: '/bioscope',
    icon: 'bioscope',
    status: 'active',
    versionLabel: 'Edition',
    tagline: 'Immersive vintage-book writing experience on a wooden desk',
    description:
      'Step into an optional physical book-opening workspace inspired by Bioscope, with sticky-note navigation and page-turning transitions.',
    highlights: [
      'Burnt-orange vintage hardcover book with official Bioscope emblem',
      'Tactile sticky-note tab navigation across every studio',
      'Connected directly to your existing stories, scripts, and characters',
    ],
    accentHue: 'ember',
  },
  {
    id: 'learn',
    title: 'Learn My Tales',
    shortTitle: 'Learn',
    path: '/learn',
    icon: 'learn',
    status: 'active',
    versionLabel: 'Guides',
    tagline: 'Story craft, screenplay formatting, walkthrough & backup guide',
    description:
      'Beginner-friendly tutorials for storytelling and screenplays, walkthrough guides, and offline JSON backup practices.',
    highlights: [
      'Story-writing craft guides with clear examples',
      'Formatted screenplay tutorials',
      'Complete walkthrough and offline JSON backup guide',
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
  versionLabel: 'Settings',
  tagline: 'Appearance, Bioscope options, offline Whisper models & backups',
  description:
    'Control Light/Dark appearance, Bioscope Edition audio and intro preferences, offline Whisper models, PWA installation, and JSON backups.',
  highlights: [
    'Clean neutral Light Mode and Dark Mode',
    'Offline Whisper speech-to-text model manager',
    'Export and restore full JSON backups with recovery snapshots',
  ],
  accentHue: 'gold',
};
