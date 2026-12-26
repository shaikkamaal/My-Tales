export type LearnTrackId =
  | 'story-craft'
  | 'screenplay-craft'
  | 'walkthrough'
  | 'backup-guide';

export interface ScreenplaySpecimenLine {
  role: 'scene_heading' | 'action' | 'character' | 'parenthetical' | 'dialogue' | 'transition';
  text: string;
}

export interface ComparisonPair {
  leftTitle: string;
  leftBody: string;
  rightTitle: string;
  rightBody: string;
}

export interface LearnLesson {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  keyPoints: string[];
  proseExample?: {
    label: string;
    text: string;
    note?: string;
  };
  screenplaySpecimen?: ScreenplaySpecimenLine[];
  comparison?: ComparisonPair;
  steps?: string[];
  actionLink?: {
    label: string;
    to: string;
  };
}

export interface LearnTrack {
  id: LearnTrackId;
  label: string;
  shortLabel: string;
  eyebrow: string;
  heading: string;
  description: string;
  lessons: LearnLesson[];
}

/**
 * Owner Reference Gallery & Notes (Modular Extension Point)
 *
 * When adding screenplay reference pictures and personal study notes later:
 * 1. Place image files inside `public/learn/references/` (e.g. `scene-heading-sample.png`).
 * 2. Add or update an entry below with `imagePath: './learn/references/your-image.png'`,
 *    a title, caption, and optional notes.
 * The LearnPage gallery will automatically display the image and notes.
 */
export interface ScreenplayReferenceNote {
  id: string;
  title: string;
  tag: string;
  caption: string;
  notes: string;
  /** Optional relative path inside `public/`, e.g. `./learn/references/slugline-example.png` */
  imagePath?: string;
}

export const SCREENPLAY_REFERENCE_NOTES: ScreenplayReferenceNote[] = [
  {
    id: 'ref-page-layout',
    title: 'Standard Screenplay Page Layout',
    tag: 'Reference Slot 1',
    caption: 'Ready for your annotated screenplay page image and margin notes.',
    notes:
      'Use this slot for a full-page reference photo showing Courier 12pt margins, scene heading spacing, and centered dialogue columns.',
  },
  {
    id: 'ref-dialogue-beat',
    title: 'Character Cue, Parenthetical & Dialogue Flow',
    tag: 'Reference Slot 2',
    caption: 'Ready for your dialogue formatting reference picture and examples.',
    notes:
      'Ideal for illustrating when to use (V.O.), (O.S.), or a brief parenthetical beat without crowding the actor’s performance.',
  },
  {
    id: 'ref-scene-transitions',
    title: 'Scene Transitions & Action Pacing',
    tag: 'Reference Slot 3',
    caption: 'Ready for your personal cinema notes and transition examples.',
    notes:
      'Keep favorite transition patterns, shot rhythms, or personal notes from scripts you admire right here.',
  },
];

export const LEARN_TRACKS: LearnTrack[] = [
  /* ========================================================================
     A. STORY-WRITING TUTORIALS
     ======================================================================== */
  {
    id: 'story-craft',
    label: 'Story Writing',
    shortLabel: 'Story Craft',
    eyebrow: 'Track A · Story Writing',
    heading: 'Foundations of Storytelling',
    description:
      'Clear, practical lessons on shaping memorable characters, tension, dialogue, emotion, and satisfying endings — written for beginners and returning writers alike.',
    lessons: [
      {
        id: 'story-characters',
        title: 'Characters',
        subtitle: 'People readers remember long after the last page',
        summary:
          'A compelling character is built around three simple pillars: what they want, what holds them back, and how they speak or act under pressure.',
        keyPoints: [
          'Give your main character one clear desire at the start of the story.',
          'Pair a strength with a quiet flaw — perfection feels distant, vulnerability feels real.',
          'Reveal personality through small choices (what they protect, what they hide, what they notice).',
        ],
        proseExample: {
          label: 'Character in Action',
          text: 'Meera checked the brass lock three times before leaving the bookshop, yet still left the porch lantern burning for a brother who had not written in four winters.',
          note: 'In one sentence we sense caution, loyalty, and an unspoken ache — without a long biography.',
        },
        actionLink: { label: 'Create a Character in Connections', to: '/connections' },
      },
      {
        id: 'story-plot',
        title: 'Plot',
        subtitle: 'Cause and effect that pulls the story forward',
        summary:
          'Plot is not just "this happened, then that happened." Good plot is "this happened, THEREFORE that happened, BUT something stood in the way."',
        keyPoints: [
          'Beginning: Show ordinary life, then introduce the spark that disrupts it.',
          'Middle: Each attempt to solve the problem raises the stakes or creates a new complication.',
          'Turning Point: Force your character to make a choice they cannot easily undo.',
        ],
        steps: [
          'Ordinary World: Establish who the character is before change arrives.',
          'Inciting Spark: An event, letter, meeting, or loss sets the journey in motion.',
          'Rising Complications: Every step forward carries a cost or surprise.',
          'Climax & Resolution: The central question is answered through the character’s choice.',
        ],
        actionLink: { label: 'Outline a Storyline in Library', to: '/library' },
      },
      {
        id: 'story-conflict',
        title: 'Conflict',
        subtitle: 'The engine that keeps readers turning the page',
        summary:
          'Conflict does not require a sword fight or an explosion. It happens whenever a character wants something deeply and an obstacle — outside or inside — stands in the way.',
        keyPoints: [
          'External conflict: another person, a ticking clock, a rule, a storm, or a secret.',
          'Internal conflict: fear versus duty, pride versus forgiveness, safety versus truth.',
          'The richest stories weave external pressure and internal doubt together.',
        ],
        comparison: {
          leftTitle: 'External Conflict',
          leftBody: 'A courier must deliver a sealed royal letter before the city gates close at midnight.',
          rightTitle: 'Internal Conflict',
          rightBody: 'He suspects the letter condemns the only friend who ever trusted him.',
        },
      },
      {
        id: 'story-dialogue',
        title: 'Dialogue',
        subtitle: 'Real conversation with rhythm and subtext',
        summary:
          'Great dialogue rarely says everything directly. People interrupt, dodge hard questions, and reveal emotion through what they avoid saying.',
        keyPoints: [
          'Trim small talk ("Hi, how are you?") and enter the conversation one beat later.',
          'Give each speaker a distinct rhythm — short and guarded, or warm and wandering.',
          'Use simple dialogue tags ("said", "asked") or a brief physical action instead of noisy adverbs.',
        ],
        comparison: {
          leftTitle: 'On-the-Nose (Flat)',
          leftBody: '"I am angry that you lied to me yesterday and I do not trust you anymore."',
          rightTitle: 'With Subtext (Alive)',
          rightBody: '"Keep the spare key," she said, setting the teacup down too carefully. "You already know how to let yourself in."',
        },
      },
      {
        id: 'story-emotions',
        title: 'Emotions',
        subtitle: 'Let the reader feel it rather than just naming it',
        summary:
          'Telling the reader "he was heartbroken" informs them; showing a quiet physical detail invites them to feel the emotion themselves.',
        keyPoints: [
          'Anchor big feelings to small sensory details: a steady hand that trembles, an untouched meal, a sudden silence.',
          'Contrast works powerfully — quiet grief in a bright crowded room hits harder than melodrama.',
          'Give emotional moments room to breathe with shorter sentences or a paragraph break.',
        ],
        proseExample: {
          label: 'Showing Emotion',
          text: 'He folded the telegram along its old creases until the paper went soft at the corners, then slipped it beneath the saucer so the waitress would not ask why his tea had gone cold.',
          note: 'Restraint invites the reader’s imagination to supply the grief.',
        },
      },
      {
        id: 'story-scenes',
        title: 'Scenes',
        subtitle: 'The building blocks of every chapter',
        summary:
          'Think of each scene as a miniature story. Someone enters wanting something, meets friction, and leaves the scene in a slightly different place than when they arrived.',
        keyPoints: [
          'Ground the reader quickly: where are we, who is present, and what is the mood?',
          'Give the scene a clear shift — hope to doubt, calm to urgency, distance to trust.',
          'Enter late and leave early: start near the tension and end right after the emotional turn.',
        ],
        steps: [
          'Goal: What does the viewpoint character want in this exact moment?',
          'Obstacle: Who or what complicates that goal?',
          'Turn: What changes by the final line of the scene?',
        ],
        actionLink: { label: 'Draft a Scene in Writing Studio', to: '/studio' },
      },
      {
        id: 'story-climax-ending',
        title: 'Climax & Ending',
        subtitle: 'Delivering an honest payoff that lingers',
        summary:
          'The climax is the moment your character can no longer postpone the hardest choice. The ending shows the quiet echo of that choice.',
        keyPoints: [
          'Let the protagonist’s own decision — not random luck — resolve the core conflict.',
          'Echo an early image, line, or symbol in a new light to create emotional closure.',
          'Stop while the final image still resonates; avoid over-explaining the moral.',
        ],
        proseExample: {
          label: 'Echoing an Opening Image',
          text: 'At dawn, Meera unlatched the bookshop door without checking the lock. On the counter sat a single dry envelope — no return address, only her name in familiar blue ink.',
          note: 'Returning to the opening lock and lantern shows inner change in a single beat.',
        },
      },
    ],
  },

  /* ========================================================================
     B. SCREENPLAY-WRITING TUTORIALS
     ======================================================================== */
  {
    id: 'screenplay-craft',
    label: 'Screenplay Writing',
    shortLabel: 'Screenplay Craft',
    eyebrow: 'Track B · Screenplay Writing',
    heading: 'Cinema Formatting Made Clear',
    description:
      'Learn the building blocks of industry-standard screenplays with live Courier Prime examples — and practice them directly inside My Tales Screenplay Studio.',
    lessons: [
      {
        id: 'sp-scene-headings',
        title: 'Scene Headings (Sluglines)',
        subtitle: 'Telling the camera where and when the scene happens',
        summary:
          'Every new scene begins with an ALL-CAPS Scene Heading (also called a slugline). It has three clean parts: Interior/Exterior, Location, and Time of Day.',
        keyPoints: [
          'Format: INT. or EXT. + SPECIFIC LOCATION + - TIME OF DAY.',
          'Keep locations concrete and visual (e.g., OLD BOOKSHOP, RAINY PLATFORM).',
          'In My Tales Screenplay Studio, press Enter after a Scene Heading to move automatically to Action.',
        ],
        screenplaySpecimen: [
          { role: 'scene_heading', text: 'INT. OLD BOOKSHOP - NIGHT' },
          { role: 'action', text: 'Rain taps against tall arched windows. Dust drifts across a single glowing desk lamp.' },
        ],
        actionLink: { label: 'Try in Screenplay Studio', to: '/screenplay' },
      },
      {
        id: 'sp-int-ext',
        title: 'INT. and EXT.',
        subtitle: 'Inside, outside, or moving seamlessly between both',
        summary:
          'INT. means the camera is indoors; EXT. means the camera is outdoors. Use INT./EXT. when a scene straddles both spaces, such as a car window or an open doorway.',
        keyPoints: [
          'INT. — Interior location (bedroom, train cabin, courthouse).',
          'EXT. — Exterior location (street corner, rooftop, mountain trail).',
          'INT./EXT. — Continuous movement across a doorway, porch, or vehicle.',
        ],
        comparison: {
          leftTitle: 'INT. vs EXT.',
          leftBody: 'INT. TRAIN COMPARTMENT - NIGHT (inside the cabin) vs. EXT. RAILWAY STATION - NIGHT (on the open platform).',
          rightTitle: 'When to Use INT./EXT.',
          rightBody: 'INT./EXT. TAXI CAB - RAINING - NIGHT (camera moves between the passenger inside and the wet city street outside).',
        },
      },
      {
        id: 'sp-day-night',
        title: 'DAY and NIGHT',
        subtitle: 'Simple lighting cues for production and mood',
        summary:
          'The end of a slugline tells the reader and lighting crew the time of day. Stick to DAY or NIGHT most of the time, and use DAWN, DUSK, or CONTINUOUS only when it truly matters.',
        keyPoints: [
          'DAY and NIGHT cover 90% of scenes cleanly.',
          'Use DAWN or DUSK when the specific golden/twilight light shapes the mood.',
          'Use CONTINUOUS when the camera follows a character directly from the previous room without a time jump.',
        ],
        screenplaySpecimen: [
          { role: 'scene_heading', text: 'EXT. HARBOR PIER - DAWN' },
          { role: 'action', text: 'Pale orange light edges the fog. Fishing boats rock gently against the timber.' },
        ],
      },
      {
        id: 'sp-action',
        title: 'Action Lines',
        subtitle: 'Write only what the camera can see and the microphone can hear',
        summary:
          'Action describes the visual story in present tense. Keep paragraphs short (2 to 4 lines) so the page reads with cinematic pace.',
        keyPoints: [
          'Always use present tense ("Arjun opens the door", not "Arjun opened the door").',
          'Introduce a character’s name in ALL CAPS the very first time they appear on screen.',
          'Avoid unfilmable inner thoughts — translate feelings into visible gestures or sound.',
        ],
        screenplaySpecimen: [
          {
            role: 'action',
            text: 'ARJUN (30s), coat soaked from the storm, sets a weathered leather satchel on the counter. His eyes lock onto a framed photograph behind the register.',
          },
        ],
      },
      {
        id: 'sp-character',
        title: 'Character Cues',
        subtitle: 'Who is about to speak',
        summary:
          'A Character Cue appears in ALL CAPS above dialogue. Keep the character’s name consistent throughout the entire script.',
        keyPoints: [
          'Centered in uppercase (My Tales Screenplay Studio indents and uppercases it automatically).',
          'Add (V.O.) for Voice-Over (narration or phone voice not physically in the room).',
          'Add (O.S.) for Off-Screen (someone in the scene speaking from just outside the camera frame).',
        ],
        screenplaySpecimen: [
          { role: 'character', text: 'MEERA (O.S.)' },
          { role: 'dialogue', text: 'We closed ten minutes ago.' },
        ],
      },
      {
        id: 'sp-dialogue',
        title: 'Dialogue',
        subtitle: 'Spoken words crafted for the ear',
        summary:
          'Screenplay dialogue sits in a narrower center column so actors can scan lines quickly. Read dialogue aloud to test its natural breath and rhythm.',
        keyPoints: [
          'Keep most speeches concise — film communicates as much through faces and pauses as through words.',
          'Press Enter after Character in Screenplay Studio to flow straight into Dialogue.',
          'Press Enter after Dialogue to return naturally to Action.',
        ],
        screenplaySpecimen: [
          { role: 'character', text: 'ARJUN' },
          { role: 'dialogue', text: 'I only need two minutes. You kept my sister’s ledger.' },
          { role: 'character', text: 'MEERA' },
          { role: 'dialogue', text: 'I kept it safe. There is a difference.' },
        ],
      },
      {
        id: 'sp-parentheticals',
        title: 'Parentheticals',
        subtitle: 'Brief tone or beat cues — used sparingly',
        summary:
          'A Parenthetical sits in lowercase inside parentheses directly beneath a Character Cue to clarify an unexpected tone, whisper, or tiny physical beat.',
        keyPoints: [
          'Use only when the line could easily be misread without it (e.g., (whispering), (to Arjun), (beat)).',
          'Never write long action sentences inside parentheses — put movement in an Action block instead.',
          'Press Tab or Ctrl+4 in Screenplay Studio to switch a line to Parenthetical.',
        ],
        screenplaySpecimen: [
          { role: 'character', text: 'MEERA' },
          { role: 'parenthetical', text: '(quietly, unlocking the drawer)' },
          { role: 'dialogue', text: 'She told me you would come during a storm.' },
        ],
      },
      {
        id: 'sp-transitions',
        title: 'Transitions',
        subtitle: 'Right-aligned editorial shifts between scenes',
        summary:
          'Transitions like CUT TO:, FADE IN:, or DISSOLVE TO: appear on the right margin. Modern scripts use them selectively — mostly for dramatic emphasis, time jumps, or the opening and closing of the film.',
        keyPoints: [
          'FADE IN: opens a screenplay; FADE OUT. closes it.',
          'Use DISSOLVE TO: or MATCH CUT TO: when a visual bridge adds meaning.',
          'Ordinary scene changes do not require CUT TO: between every scene.',
        ],
        screenplaySpecimen: [
          { role: 'action', text: 'The lantern flame flickers out, plunging the shop into silver rainlight.' },
          { role: 'transition', text: 'DISSOLVE TO:' },
          { role: 'scene_heading', text: 'EXT. RAILWAY BRIDGE - MORNING' },
        ],
      },
    ],
  },

  /* ========================================================================
     C. MY TALES WALKTHROUGH
     ======================================================================== */
  {
    id: 'walkthrough',
    label: 'My Tales Walkthrough',
    shortLabel: 'Walkthrough',
    eyebrow: 'Track C · Workspace Guide',
    heading: 'How Every Space Works Together',
    description:
      'A clear tour of every room in My Tales so you always know where to capture a fleeting line, draft a chapter, format a screenplay, or style your world.',
    lessons: [
      {
        id: 'wt-dashboard',
        title: 'Sanctuary Dashboard',
        subtitle: 'Your quiet threshold and daily spark',
        summary:
          'The Dashboard welcomes you with a time-of-day greeting, a Daily Inspiration reflection or writing prompt, and your Recently Opened Works so you can jump back into any story or screenplay in one click.',
        keyPoints: [
          'Use the left sidebar (or mobile menu drawer) to move between every studio.',
          'Use Quick Capture or Import PDF from the top bar whenever an idea strikes.',
          'Replay or disable the Fire-Dragon brand reveal anytime from the hero or Settings.',
        ],
        actionLink: { label: 'Go to Sanctuary Dashboard', to: '/' },
      },
      {
        id: 'wt-writing-studio',
        title: 'Writing Studio',
        subtitle: 'Distraction-free rich-text manuscript room',
        summary:
          'Built for stories, chapters, essays, quotes, storylines, ideas, and journal entries. Enjoy clean formatting controls, on-device voice dictation, continuous local autosave, Focus Mode, per-story themes, and PDF/Word export.',
        keyPoints: [
          'Every edit saves locally to IndexedDB within a fraction of a second.',
          'Assign any story its own theme without changing a single word of your text.',
          'Export as Professional PDF, Designed Themed PDF, or Word (.docx).',
        ],
        actionLink: { label: 'Open Writing Studio', to: '/studio' },
      },
      {
        id: 'wt-voice-dictation',
        title: 'Voice Dictation (On-Device Whisper)',
        subtitle: 'Speak your thoughts and turn them into editable text offline',
        summary:
          'Inside Writing Studio, click Voice (or press Alt+Shift+V) to record your ideas, quotes, journal entries, storylines, or story paragraphs. Audio is transcribed privately on your device using Whisper — never uploaded to any cloud server.',
        keyPoints: [
          'Works completely offline after downloading a Whisper model once in Settings.',
          'Choose Raw Transcription to preserve exact spoken words and literary repetitions, or Cleaned Transcription for gentle punctuation and spacing.',
          'Review and edit the text freely, choose At Cursor or At End, and insert directly into your document without disturbing its theme.',
        ],
        steps: [
          'Open Settings → Offline Whisper Models and download a model once while online (e.g., Whisper Tiny for English or Whisper Base for multilingual writing).',
          'Open any Story, Quote, Storyline, Idea, or Journal in Writing Studio and click Voice (or press Alt+Shift+V).',
          'Click Start Recording (or Upload Audio), speak naturally, and click Stop.',
          'Click Transcribe Locally with Whisper, switch between Raw and Cleaned tabs, and edit freely.',
          'Choose At Cursor or At End, then click Insert into Document — My Tales autosaves locally right away.',
        ],
        actionLink: { label: 'Manage Offline Whisper Models', to: '/settings' },
      },
      {
        id: 'wt-screenplay-studio',
        title: 'Screenplay Studio',
        subtitle: 'Structured cinema-grade script editor',
        summary:
          'A dedicated screenplay workspace separate from normal prose. It handles Scene Headings, Action, Character cues, Parentheticals, Dialogue, Transitions, and Shots automatically.',
        keyPoints: [
          'Press Enter to flow naturally (Scene Heading → Action → Character → Dialogue → Action).',
          'Press Tab or Ctrl+1–7 to switch element types manually, with character name autocomplete.',
          'Reorder scenes in the Scene Navigator and export Industry Screenplay PDF, Designed Cinema PDF, or Word (.docx).',
        ],
        actionLink: { label: 'Open Screenplay Studio', to: '/screenplay' },
      },
      {
        id: 'wt-library',
        title: 'Creative Library',
        subtitle: 'Every kind of writing neatly shelved',
        summary:
          'Organize Stories, Storylines & Loglines, Quotes & Dialogues, Ideas, and Personal Journal entries with custom tags, pinning, instant local search, and sorting.',
        keyPoints: [
          'Filter by category or tag to find a half-remembered line in seconds.',
          'Pin active manuscripts to keep them at the top of your shelf.',
          'Import existing text PDFs directly into any category via Import PDF.',
        ],
        actionLink: { label: 'Open Creative Library', to: '/library' },
      },
      {
        id: 'wt-bioscope',
        title: 'Bioscope Edition',
        subtitle: 'An optional vintage-book creative experience on a wooden desk',
        summary:
          'Switch into Bioscope Edition anytime from the Dashboard, sidebar, or top bar. Open the burnt-orange vintage book with the official Bioscope emblem, flip pages using colourful sticky-note tabs, and access all your existing stories, screenplays, and characters without leaving the book.',
        keyPoints: [
          'Optional experience — Standard Light Mode and Dark Mode remain the clean default.',
          'Uses the exact same IndexedDB storage as Standard My Tales; switch back and forth anytime without losing work.',
          'Includes Skip Animation, Reduced Motion support, and silent inspirational writer quotes printed on every turning page.',
        ],
        actionLink: { label: 'Open Bioscope Edition', to: '/bioscope' },
      },
      {
        id: 'wt-connections',
        title: 'Creative Connections',
        subtitle: 'Weave worlds, characters, and links together',
        summary:
          'Build fictional worlds, keep character profiles (or import cast members straight from your screenplays), and link characters, quotes, ideas, and stories across a shared universe.',
        keyPoints: [
          'Create worlds with lore notes and attach stories or characters to them.',
          'Import character names automatically from your Screenplay Studio scripts.',
          'Track relationships so separate tales can share one living world.',
        ],
        actionLink: { label: 'Open Creative Connections', to: '/connections' },
      },
      {
        id: 'wt-settings',
        title: 'Settings & Local PDF Import',
        subtitle: 'Preferences, backups, and 100% local importing',
        summary:
          'Manage opening reveal preferences, motion accessibility, Clean Writing Mode, JSON backup/restore, PWA installation, and optional tools from one transparent page.',
        keyPoints: [
          'Import PDFs locally with PDF.js (and optional browser-local Tesseract.js OCR) — no API key required.',
          'Export and restore full JSON backups with automatic pre-replace recovery snapshots.',
          'Inspect live offline and IndexedDB storage status anytime.',
        ],
        actionLink: { label: 'Open Settings', to: '/settings' },
      },
      {
        id: 'wt-optional-api-key',
        title: 'Optional API Key for Handwritten Notes',
        subtitle: 'How to generate a personal Gemini key if you want cloud handwriting OCR',
        summary:
          'Ordinary PDF importing and local OCR (Tesseract.js) work 100% locally with no API key. If you want higher accuracy when turning photos of handwritten notebook pages into stories or screenplays, you can optionally add your own free Google Gemini API key in Settings.',
        keyPoints: [
          'Completely optional — never required for writing, PDFs, local OCR, exports, or backups.',
          'Your key is stored strictly on your own device and is never uploaded to GitHub or included in JSON backups.',
          'You can test, change, or clear your key anytime in Settings.',
        ],
        steps: [
          'Visit Google AI Studio (aistudio.google.com/apikey) and sign in with your Google account.',
          'Click "Create API key", choose a project (or create a new one), and copy the key starting with AIzaSy…',
          'Open My Tales → Settings → Optional Handwriting Vision API (Not Required).',
          'Paste your key, click "Save API Key", and click "Test Connection" to confirm it is ready.',
          'Open Import PDF, upload or photograph a handwritten page, and click "Optional Gemini Vision" to transcribe it into a story or screenplay.',
        ],
        actionLink: { label: 'Open Settings to Add Optional Key', to: '/settings' },
      },
      {
        id: 'wt-offline',
        title: 'Offline-First & Mobile PWA',
        subtitle: 'Write anywhere without internet or accounts',
        summary:
          'My Tales stores your work inside your browser’s IndexedDB database and caches app files via a Service Worker, so you can open and write even in airplane mode.',
        keyPoints: [
          'No login, no subscription, and no mandatory cloud server.',
          'Install on Android Chrome (⋮ → Install app) or iPhone Safari (Share → Add to Home Screen).',
          'Because data lives privately on your device, periodic JSON backups keep your archive safe across devices.',
        ],
      },
    ],
  },

  /* ========================================================================
     D. BACKUP & DATA PROTECTION GUIDE
     ======================================================================== */
  {
    id: 'backup-guide',
    label: 'Backup & Safety',
    shortLabel: 'Backup Guide',
    eyebrow: 'Track D · Data Protection',
    heading: 'Keeping Your Writing Safe Forever',
    description:
      'Because My Tales is private and offline-first, you own your archive completely. Learn how JSON backups work, how Merge differs from Replace, and how to move between devices safely.',
    lessons: [
      {
        id: 'bk-json',
        title: 'What Is a JSON Backup?',
        subtitle: 'A single portable file holding your entire creative universe',
        summary:
          'Think of a My Tales JSON backup as a neatly packed suitcase. One lightweight `.json` file stores all of your stories, storylines, quotes, ideas, journal entries, screenplays, worlds, characters, and links — readable and preserved cleanly.',
        keyPoints: [
          'Every backup is stamped with a schema version and date so My Tales can validate it before restoring.',
          'Optional personal API keys are intentionally excluded from backups for your security.',
          'Older backups (such as Version 1.8.0 exports) remain compatible with Version 2.0.',
        ],
      },
      {
        id: 'bk-export',
        title: 'Exporting a Full Backup',
        subtitle: 'Save a complete snapshot in two clicks',
        summary:
          'Exporting copies everything from your local IndexedDB database into a dated file like `my-tales-backup-2026-12-14.json` on your computer or phone.',
        keyPoints: [
          'Your original writing stays right where it is inside My Tales — exporting never removes anything.',
          'Save a copy to a second place (a USB drive, personal folder, or private drive) once a month or after finishing a big chapter.',
        ],
        steps: [
          'Open Settings from the left navigation rail.',
          'Scroll to Backup & Data Protection.',
          'Click Export Full JSON Backup — your browser downloads the complete `.json` file immediately.',
        ],
        actionLink: { label: 'Go to Backup Settings', to: '/settings' },
      },
      {
        id: 'bk-import',
        title: 'Importing a Backup',
        subtitle: 'Bringing saved work back safely',
        summary:
          'When you select a `.json` backup file in Settings, My Tales validates the file first and shows you a summary of how many stories, screenplays, worlds, and characters are inside before changing anything.',
        keyPoints: [
          'Invalid or corrupted files are rejected safely before touching your database.',
          'You choose between Merge or Replace after reviewing the backup contents.',
        ],
        steps: [
          'Open Settings → Backup & Data Protection.',
          'Click Restore from JSON Backup and select your `.json` file.',
          'Choose Merge (safe combine) or Replace (full restore), then confirm.',
        ],
      },
      {
        id: 'bk-merge-replace',
        title: 'Merge vs. Replace',
        subtitle: 'Choosing the right restore mode every time',
        summary:
          'Both restore modes are designed to protect you, and My Tales automatically saves an internal Recovery Snapshot before any Replace operation.',
        keyPoints: [
          'Use Merge when combining work from two devices — existing entries are preserved safely.',
          'Use Replace only when you want a device to match a specific backup snapshot exactly.',
          'If you ever change your mind after a Replace, use Restore Recovery Snapshot in Settings.',
        ],
        comparison: {
          leftTitle: 'Merge (Recommended for Most Cases)',
          leftBody: 'Adds items from the backup alongside your current writing without wiping existing stories or screenplays.',
          rightTitle: 'Replace (Exact Snapshot Restore)',
          rightBody: 'Replaces current local stores with the backup file after automatically saving a one-click pre-replace recovery snapshot.',
        },
      },
      {
        id: 'bk-devices',
        title: 'Moving Work Between Devices',
        subtitle: 'Phone to laptop, or laptop to a new computer',
        summary:
          'Since My Tales does not require an account or cloud server, moving your writing between devices takes less than a minute using a JSON backup.',
        keyPoints: [
          'Always use Merge on the destination device if both devices already have different stories.',
          'Verify your work counts in Settings after importing.',
        ],
        steps: [
          'On Device A (e.g., your laptop): open Settings and click Export Full JSON Backup.',
          'Send the `.json` file to Device B (via AirDrop, USB, email to yourself, or private folder).',
          'On Device B (e.g., your phone): open My Tales → Settings → Restore from JSON Backup → Merge.',
        ],
      },
      {
        id: 'bk-protection',
        title: 'Everyday Data Protection Habits',
        subtitle: 'Simple habits so you never lose a single line',
        summary:
          'Browser storage is reliable for daily offline writing, but clearing browser site data or losing a device can wipe local storage. A tiny backup habit makes your writing practically indestructible.',
        keyPoints: [
          'Export a JSON backup after finishing a major story, screenplay act, or once every few weeks.',
          'Avoid using "Clear all site data / cookies" for My Tales without exporting a backup first.',
          'Export important finished drafts as PDF or Word (.docx) for readable archival copies too.',
        ],
      },
    ],
  },
];
