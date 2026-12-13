# Changelog

All notable changes to **My Tales** are documented in this file following its iterative versioned roadmap.

---

## [1.8.0] — 2026-12-13

### Changed — Production Polish & Deployment
- Removed internal development version badges and roadmap tables from the Sanctuary landing page, navigation bar, and workspace headers for a clean, finished consumer experience.
- Added a refined Sanctuary footer with quick workspace links and local-first privacy attribution.
- Updated Service Worker cache to `my-tales-pwa-v1.8` and deployed the complete v1.6–v1.8 release to GitHub Pages.

---

## [1.7.0] — 2026-12-13

### Added — Export, Page Scanner (BYOK) & Final Polish
- **Scan Written Pages & Scripts (`src/components/scanner/PageScannerModal.tsx` & `src/utils/pageScanner.ts`):**
  - Take a photo on mobile or upload an image of handwritten notes, quotes, storylines, journal pages, or printed/written scripts.
  - Uses your own local Google Gemini API key configured in **Settings → Page & Script Scanner (API Key)** (`localStorage`-only, never committed or included in JSON backups).
  - Transcribes and lets you review/edit before saving directly into **Creative Library / Writing Studio** or structured **Screenplay Studio** blocks.
- **Professional & Designed PDF Exports (`src/utils/exportDocuments.ts`):**
  - **Writing Studio:** Added **Designed Themed PDF** (`-designed.pdf`) alongside **Professional PDF** and **Export as Word (.docx)** — rendering full-page theme paper tints, double decorative borders, corner flourishes, ceremonial theme edition headers, and high-contrast literary typography.
  - **Screenplay Studio:** Upgraded **Industry Screenplay PDF** with a dedicated Title Page and added **Designed Cinema PDF** (`-cinema.pdf`) with vintage sepia framing and amber scene headings.
- **Performance & Bundle Splitting:**
  - Switched `jspdf` and `docx` to on-demand dynamic imports so export libraries never bloat initial page load.
  - Added `React.lazy()` + `Suspense` route splitting and Vite `manualChunks` (`vendor-react`, `vendor-editor`).
- **Reliability & Accessibility Polish:**
  - Added global `ErrorBoundary` recovery UI (`src/components/shared/ErrorBoundary.tsx`).
  - Added **Keyboard Shortcuts** reference card in Settings and updated Service Worker cache to `my-tales-pwa-v1.7`.

---

## [1.6.0] — 2026-12-13

### Added — Offline & Data Protection
- **Full JSON Backup & Restore (`src/utils/backup.ts` & `/settings`):**
  - Export the complete My Tales archive (`entries`, `screenplays`, `worlds`, `characters`, `connections`, plus UI preferences) as a portable `my-tales-backup-YYYY-MM-DD.json` file.
  - Upload & validate backup JSON files with a live pre-restore record count preview.
  - Supports **Merge** (safe upsert preserving existing local works) and **Replace** (automatically saves a pre-restore recovery snapshot before replacing IndexedDB stores).
  - Live context refresh (`refreshFromDb`) updates Library, Writing Studio, Screenplay Studio, and Creative Connections immediately without a manual reload.
- **Offline & Mobile App (PWA) Diagnostics (`src/hooks/useOfflineAndInstall.ts`):**
  - Real-time online/offline status pill in the TopBar (`Offline · Local Save`) and Settings.
  - Captures `beforeinstallprompt` for one-tap **Install App** when supported, detects standalone mode, reports estimated IndexedDB storage usage, and updates the Service Worker cache to `my-tales-pwa-v1.6`.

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
