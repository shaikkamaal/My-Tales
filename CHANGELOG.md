# Changelog

All notable changes to **My Tales** are documented in this file following its iterative versioned roadmap.

---

## [1.5.0] — 2026-12-13

### Added — Creative Connections & Mobile PWA
- **Creative Connections (`/connections`):**
  - Build **Character Profiles** (role, archetype, traits, biography, home world assignment) and **Fictional Worlds** (genre, overview, lore & rules).
  - **Import from Screenplays** action extracts unique character names from Screenplay Studio scripts and links them automatically.
  - **Relationship Builder** connects Characters, Fictional Worlds, Library Works, and Screenplays using preset narrative relationships (`Appears in`, `Belongs to world`, `Spoken by`, `Inspired by`, `Connected to`, `Scene of`, `Rival of`, `Ally of`, `Spin-off of`) with direct deep links into Writing Studio and Screenplay Studio.
- **Non-Destructive IndexedDB v3 (`my-tales-db`):** Added `worlds`, `characters`, and `connections` stores while preserving all existing `entries` and `screenplays` records.
- **Mobile-Installable PWA & GitHub Pages Support:**
  - Added Web App Manifest (`public/manifest.webmanifest`), PNG icons (`192x192`, `512x512`, `180x180` Apple touch icon), and offline-capable Service Worker (`public/sw.js`).
  - Added GitHub Pages SPA routing fallback (`public/404.html` + `index.html` restoration) and `GITHUB_PAGES` base path handling in `vite.config.ts`.
  - Added GitHub Actions CI (`ci.yml`), automated GitHub Pages deployment (`deploy-pages.yml`), `LICENSE`, `CONTRIBUTING.md`, `.gitignore`, and PR template.

---

## [1.4.0] — 2026-12-13

### Added — Theme Gallery, Watermark System & PDF/Word Export
- **Five Complete Visual Theme Experiences** with custom inline SVG watermarks (`pointer-events: none`), atmospheric backdrops, borders, and typography:
  - **Medieval Chronicles** (parchment texture, illuminated corners, castle & royal crest watermarks).
  - **Love & Memories** (warm blush cream, botanical rose branches & detailed butterfly illustrations).
  - **Dark Fantasy** (midnight slate, silver corners, moon-rune circle & dragon silhouette).
  - **Vintage Cinema** (sepia glow, film-strip sprocket borders, film reel & vintage camera watermarks).
  - **Classic Writer** (clean ivory desk surface, fountain pen nib & open-book watermarks).
- **Per-Story Themes & Clean Writing Mode:** Assign individual manuscript paper themes in Writing Studio without altering story content, and toggle **Clean Writing Mode** in Writing Studio or Settings to hide watermarks when desired.
- **PDF & Word (`.docx`) Export:** Export formatted manuscripts from Writing Studio and industry-standard Courier 12pt scripts from Screenplay Studio.

---

## [1.3.0] — 2026-12-13

### Added — Professional Screenplay Studio
- Separate structured cinema screenplay workspace (`/screenplay`) alongside Writing Studio (`/studio`).
- Seven structured screenplay elements (`Scene Heading`, `Action`, `Character`, `Parenthetical`, `Dialogue`, `Transition`, `Shot`) with automatic `Enter` flow, `Tab` cycling, `Ctrl+1–7` shortcuts, character autocomplete suggestions, scene numbering, and scene reordering.
- Non-destructive IndexedDB v2 upgrade adding the `screenplays` object store.

---

## [1.2.0] — 2026-12-13

### Added — Normal Writing Studio
- TipTap (ProseMirror) rich-text manuscript editor (`/studio`) with headings, inline formatting, blockquotes, lists, scene dividers, and undo/redo.
- Debounced 650ms local autosave to IndexedDB, Focus Mode, Document Info panel, and live word/character/paragraph/reading-time counters.

---

## [1.1.0] — 2026-12-13

### Added — Creative Library
- Creative Library (`/library`) for Stories, Storylines & Loglines, Quotes & Dialogues, Ideas, and Personal Journal.
- Global **Quick Capture** modal, custom tags, pinning, full-text search, sorting, and IndexedDB v1 storage (`my-tales-db`).

---

## [1.0.0] — 2026-12-13

### Added — Foundation
- Dark cinematic design token architecture, responsive Sanctuary rail/drawer navigation, lightweight Fire-Dragon `"MY TALES"` opening reveal, interactive **Featured Inspiration** card, honest roadmap preview pages, and Settings preferences.
