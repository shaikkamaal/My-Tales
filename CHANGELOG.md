# Changelog

All notable changes to **My Tales** are documented in this file following its iterative versioned roadmap.

---

## [4.0.0] — 2026-12-26 (My Tales V4 — Professional Redesign & Bioscope Edition)

### Standard My Tales Redesign
- Redesigned Standard My Tales into a crisp, minimal, neutral SaaS-grade interface with **Light Mode** (default) and **Dark Mode** sharing identical layout and functionality.
- Removed the obsolete full-application decorative fantasy theme system (`ThemeGalleryPage`, `ThemeAtmosphere`, `ThemeWatermarks`, `ThemeTransitionOverlay`, `themes.ts`, and obsolete theme pickers) while preserving all existing IndexedDB entries, v1–v3 JSON backup compatibility (`schemaVersion: 1`), Writing Studio, Screenplay Studio, on-device Whisper dictation, PDF/OCR import, and PDF/DOCX exports.
- Preserved the official **My Tales** logo and updated the isolated Service Worker cache namespace to `my-tales-v4-cache-4.0`.

### Bioscope Edition (`/bioscope`)
- Added an optional **Bioscope Edition** immersive vintage-book experience accessible from the Dashboard, sidebar, TopBar, and Settings (Standard My Tales remains the default experience).
- Built **Scene 1 & 2 (Wooden Desk & 3D Book-Opening Animation):** Warm wooden writing desk with a tactile burnt-orange hardcover book featuring the exact supplied official **Bioscope** logo medallion, smooth CSS 3D cover-opening & page-turn animation, **Skip Animation**, automatic **Reduced Motion** support, and optional offline Web Audio synthesized page-turning sound with **Mute/Unmute**.
- Built **Scene 3 (Open-Book Dashboard) & Sticky-Note Navigation:** Two-page warm ivory open-book spread with 6 colourful physical sticky-note tabs (**Orange** Home, **Yellow** Writing Studio, **Blue** Screenplay Studio, **Pink** My Projects, **Green** Characters & Notes, **Red** Daily Inspiration), 3D page-turn flip transitions, responsive mobile horizontal sticky-tab strip, and direct connection to all existing IndexedDB stories, screenplays, characters, Whisper dictation, and refreshable inspiration exercises.

---

## [3.4.0] — 2026-12-16 (My Tales V3 — Whisper-Powered Offline Creative Writing Studio)

### v3.4 — Writing Studio Integration & Final Polish
- Deeply integrated **On-Device Whisper Voice Dictation** into **Writing Studio** for Stories, Quotes, Storylines, Ideas, and Personal Journals (`Alt+Shift+V` shortcut, active document title/category badge, `Start with Voice Dictation` empty-state trigger, `At Cursor` / `At End` insertion placement, live draft word count, `Re-clean from Raw`, and automatic local IndexedDB saving without altering per-document themes).
- Added a beginner-friendly **Voice Dictation (On-Device Whisper)** walkthrough lesson in **Learn My Tales**.
- Refined Light Mode contrast across Writing Studio controls, status bar, sidebar items, and delete confirmation prompts, and updated exported JSON backup metadata to `appVersion: "3.4.0"` while keeping `schemaVersion: 1` for 100% v1/v2 compatibility.
- Preserved Screenplay Studio untouched per explicit V3 scope boundaries.

### v3.3 — Offline Model Management & Optimization
- Added **Offline Whisper Models & Voice Engine** manager in **Settings** (`#whisper-models`) with explicit user-initiated downloads, real-time progress tracking, real browser `transformers-cache` inspection, `navigator.storage.estimate()` storage checks, WebGPU/WebAssembly/RAM diagnostics, cached offline reuse across reloads, and per-model deletion.
- Connected live cached-model status pills and offline uncached model guards directly inside Writing Studio's Voice Dictation panel.

### v3.2 — On-Device Whisper Speech-to-Text Engine
- Integrated `@huggingface/transformers` (ONNX Runtime Web) in a dedicated Vite module Web Worker (`src/workers/whisperWorker.ts`) with WebGPU acceleration and automatic WebAssembly fallback — requiring zero cloud APIs or COOP/COEP headers.
- Built local `MediaRecorder` audio capture + Web Audio API 16 kHz mono PCM resampling (`Start`, `Pause`/`Resume`, `Stop`, live timer, `Upload Audio`, `<audio>` playback, and `Save Audio` backup so recordings are never silently lost).
- Implemented Unicode-aware dual-mode transcription: **Raw Transcription** (verbatim spoken words and literary repetitions preserved) and **Cleaned Transcription** (script-aware punctuation `।`/`۔`/`.`, Unicode capitalization, and spacing without rewriting).

### v3.1 — Independent Visual Appearance & Theme System
- Introduced independent **Application Appearance** (`Light Mode` default + `Dark Mode` toggle in TopBar and Settings) completely decoupled from individual per-document themes (`data-story-theme`).
- Adapted all 12+ bespoke SVG theme watermarks, frosted glass surfaces, Creative Library, and Creative Connections for crisp readability in both Light and Dark modes.

### v3.0 — Isolated V3 Foundation
- Established isolated `my-tales-v3` workspace (`my-tales-v3-development` branch), documented V3 architecture (`V3_ARCHITECTURE.md`), and isolated Service Worker cache namespace (`my-tales-v3-cache-*`) so downloaded Whisper models and v1/v2 caches are never cleared during updates.

---

## [2.0.0] — 2026-12-14 (Milestones v2.1 – v2.5)

### v2.5 — Final Testing, Documentation & Release Readiness
- Verified clean dependency installation (`npm ci`), strict TypeScript typecheck (`npm run typecheck`), and production builds for both localhost and GitHub Pages (`GITHUB_PAGES=true npm run build`).
- Verified Version 1.8.0 JSON backup compatibility (`schemaVersion: 1` / IndexedDB `my-tales-db` v3) alongside Merge/Replace restore and pre-replace recovery snapshots.
- Updated exported backup `appVersion` metadata to `2.0.0`, refreshed `README.md` and `CHANGELOG.md`, and finalized the isolated `my-tales-v2-cache-2.0` Service Worker namespace (never deleting production v1 caches).

### v2.4 — Learn My Tales & Tasteful Unslop Polish
- Added the dashboard-accessible **Learn My Tales** learning centre (`/learn`) with 4 interactive tracks and live lesson filtering:
  - **Story Writing (7 lessons):** Characters, Plot, Conflict, Dialogue, Emotions, Scenes, Climax & Ending.
  - **Screenplay Writing (8 lessons):** Scene Headings, `INT.`/`EXT.`, `DAY`/`NIGHT`, Action Lines, Character Cues, Dialogue, Parentheticals, Transitions — illustrated with live Courier Prime screenplay specimen sheets plus a modular **Screenplay Reference Pictures & Personal Notes** gallery (`public/learn/references/` + `src/config/learnContent.ts`).
  - **My Tales Walkthrough (8 guides):** Complete tour of every studio, Theme Gallery, Connections, Settings, Local PDF Import, and Offline PWA support.
  - **Backup & Safety Guide (6 guides):** JSON explanation, Export, Import, Merge vs. Replace comparison, moving work between devices, and everyday data protection habits.
- Applied tasteful unslop polish by replacing generic `Sparkles` icons on non-AI editorial controls with authentic literary/craft icons (`Feather`, `Bookmark`, `PenLine`, `Palette`, `BookMarked`, `Eye`, `Compass`, `SlidersHorizontal`) and tightening UI descriptions.

### v2.3 — Local PDF Import Studio
- Removed the mandatory Google Gemini API-key requirement for ordinary document importing.
- Added **Local PDF.js Extraction** (`pdfjs-dist`, lazy-loaded) supporting multi-page text PDFs, paragraph reconstruction, and exported My Tales PDFs — 100% locally in the browser with zero external document uploads.
- Added optional **Browser-Local OCR** (`tesseract.js`, lazy-loaded) for scanned/image-only PDFs and uploaded or photographed pages.
- Built the complete Import Studio workflow: **Select PDF/Image → Extract Locally → Preview → Choose Story/Library or Screenplay → Correct Formatting (including inline screenplay element-type dropdowns & block editing) → Apply Selected Theme → Save Locally**.
- Preserved optional BYOK Gemini Vision support in Settings for users who personally want cloud handwriting transcription.

### v2.2 — Creative Theme Enhancement & Landing Page Simplification
- Removed the duplicate 5-card navigation grid below **Recently Opened Works** on the landing page so all primary space navigation flows cleanly through the main Sanctuary sidebar/drawer.
- Upgraded custom inline SVG watermark artwork across all 5 themed worlds (**Medieval Chronicles**, **Love & Memories**, **Dark Fantasy**, **Vintage Cinema**, **Classic Writer**) with richer, slightly darker contrast while preserving **Dark Cinematic**'s minimal identity and keeping writing readability unobstructed (`pointer-events: none`).
- Extended `ThemeAtmosphere` and theme-aware paper surfaces directly into **Screenplay Studio** (respecting Clean Writing Mode) while preserving Writing Studio's existing per-story theme implementation.

### v2.1 — Professional User Experience & Production Safeguards
- Removed redundant footer navigation links and duplicate `Quick Capture` button from `WelcomeHero`; unified **Recently Opened Works** to surface both recent library entries and recent screenplays.
- Expanded **Daily Inspiration** to 14 original writer reflections and 10 writing prompts with deterministic calendar-date seeding (`Today's Pick`) and `Back to today's pick` navigation.
- Added a `main`-only branch guard (`if: github.ref == 'refs/heads/main'`) to `.github/workflows/deploy-pages.yml` and isolated v2 Service Worker caching (`my-tales-v2-cache-*`).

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
