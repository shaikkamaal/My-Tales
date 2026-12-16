# My Tales V3 — Architecture & Development Plan

**Isolated Development Workspace:** `my-tales-v3` (branch `my-tales-v3-development`)  
**Baseline:** Cloned cleanly from My Tales 2.0.0 (`main` @ `bfeac98`). The main production repository (`my-tales`) remains completely untouched throughout V3.0–V3.4.

---

## 1. Core Principles

- **Offline-first creative writing sanctuary:** Writers own their work in local browser `IndexedDB` (`my-tales-db` v3). No mandatory accounts, no mandatory cloud APIs, and no paid subscriptions.
- **On-device Whisper speech-to-text:** Audio is recorded, resampled to 16 kHz mono PCM, and transcribed locally in the browser inside a dedicated Web Worker. Recordings are never uploaded to external servers.
- **Zero regressions:** All existing V1/V2 features (Dashboard, Creative Library, Writing Studio, Screenplay Studio, Theme Gallery, Creative Connections, Local PDF Import Studio, Learn My Tales, JSON Backup/Restore, PWA) are preserved.
- **Explicit V3 scope exclusion:** Screenplay Studio is preserved as-is; V3 focuses on general creative writing inside **Writing Studio** (Stories, Quotes, Storylines, Journals, Ideas, and personal notes).

---

## 2. Completed V3 Stage Architecture (V3.0 – V3.4)

### Version 3.0 — Foundation & Project Analysis (Completed)
- Isolated `my-tales-v3` directory and `my-tales-v3-development` branch.
- Isolated Service Worker cache namespace (`my-tales-v3-cache-3.x`) that only prunes `my-tales-v3-cache-*` keys — never deleting v1/v2 caches or downloaded Whisper model caches (`transformers-cache`).
- Verified clean `npm ci`, `npm run typecheck`, `npm run build`, and live localhost preview at `http://localhost:5173/`.

### Version 3.1 — Visual Experience & Independent Appearance System (Completed)
- Independent **Application Appearance** (`data-appearance="light" | "dark"`), defaulting to a clean, neutral **Light Mode** on launch without forcing a creative story template.
- **Individual Document Themes** (`data-story-theme="..."` on `.studio-paper`) remain completely independent of Application Appearance.
- Adapted all 12+ creative SVG watermarks (`ThemeWatermarks.tsx`, `ThemeAtmosphere.css`), frosted glass surfaces, Creative Library, and Connections boxes for crisp contrast in both Light and Dark modes.

### Version 3.2 — On-Device Whisper Speech-to-Text Engine (Completed)
- Integrated `@huggingface/transformers` (ONNX Runtime Web) with WebGPU acceleration + automatic WebAssembly fallback, requiring zero COOP/COEP headers.
- Dedicated Vite module Web Worker (`src/workers/whisperWorker.ts`) so Writing Studio stays smooth during transcription.
- Local audio recorder (`MediaRecorder` + Web Audio API 16 kHz mono PCM resampling) with Start / Pause / Resume / Stop, Upload Audio, live duration timer, `<audio>` playback, and Save Audio backup so recordings are never silently discarded.
- Dual-mode Unicode-aware transcription (`src/utils/transcriptionFormatter.ts`):
  - **Raw Transcription:** Faithful spoken words without rewriting or removing literary repetition.
  - **Cleaned Transcription:** Script-aware punctuation (`।`, `۔`, `.`), Unicode capitalization, and spacing while keeping the author's wording and repetitions intact.

### Version 3.3 — Offline Model Management & Optimization (Completed)
- Added `src/utils/whisperModelCache.ts` and `src/components/settings/WhisperModelManager.tsx` in Settings (`#whisper-models`).
- Explicit, user-initiated model download (never auto-downloading large weights silently), real-time progress bar, real `transformers-cache` inspection, `navigator.storage.estimate()` storage availability checks, device WebGPU/WASM/RAM diagnostics, cached reuse across reloads/offline mode, failure recovery, and per-model deletion.

### Version 3.4 — Writing Studio Dictation Integration (Completed)
- Deep inline voice dictation integration inside **Writing Studio** for Stories, Quotes, Storylines, Journals, and Ideas (`Alt+Shift+V` shortcut, document title & category badge, Start with Voice Dictation empty-state button, Re-clean from Raw, live word count, **At Cursor** vs **At End** insertion placement, and clear autosave feedback).
- Preserves each document's selected theme (`data-story-theme`), TipTap rich-text formatting, and PDF/Word exports.
- Added a beginner-friendly **Voice Dictation (On-Device Whisper)** walkthrough lesson in Learn My Tales.
- Screenplay Studio remains untouched per explicit V3 scope exclusion.
