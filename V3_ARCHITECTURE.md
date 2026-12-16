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

## 2. Planned V3 Stage Architecture

### Version 3.0 — Foundation & Project Analysis (Current Stage)
- Isolated `my-tales-v3` directory and `my-tales-v3-development` branch.
- Isolated Service Worker cache namespace (`my-tales-v3-cache-3.0`) that only prunes `my-tales-v3-cache-*` keys — never deleting v1/v2 caches or future Whisper model caches.
- Verified clean `npm ci`, `npm run typecheck`, `npm run build`, and live localhost preview at `http://localhost:5173/`.

### Version 3.1 — Visual Experience & Independent Appearance System
- Introduce independent **Application Appearance** (`data-appearance="light" | "dark"`), defaulting to a clean, neutral **Light Mode** on launch without forcing a creative story template.
- Keep **Individual Document Themes** (`data-story-theme="..."` on `.studio-paper`) completely independent of Application Appearance.
- Adapt all existing creative SVG watermarks (`ThemeWatermarks.tsx`, `ThemeAtmosphere.css`) and frosted glass surfaces so they maintain crisp contrast and never obstruct text in both Light and Dark modes.

### Version 3.2 — On-Device Whisper Speech-to-Text Engine
- Evaluate and integrate browser-compatible Whisper inference (`@huggingface/transformers` ONNX Runtime Web with WebGPU acceleration + WebAssembly fallback, requiring no COOP/COEP headers).
- Run Whisper inside a dedicated Web Worker (`src/workers/whisperWorker.ts`) so Writing Studio never freezes.
- Local audio recorder using `MediaRecorder` + Web Audio API 16 kHz mono resampling (`OfflineAudioContext`), supporting microphone permissions, Start / Pause / Resume / Stop, live duration timer, and preserving audio blobs on error so recordings are never silently lost.
- Provide two separate transcription modes:
  - **Raw Transcription:** Faithful spoken words without rewriting or removing literary repetition.
  - **Cleaned Transcription:** Light punctuation, spacing, and paragraph readability without altering the author's voice or meaning.
- Tested language selector and clear, honest error handling.

### Version 3.3 — Offline Model Management & Optimization
- Explicit, user-initiated model download (never auto-downloading large weights silently).
- Model picker (quantized tiny/base models), real-time download & load progress, storage availability checks (`navigator.storage.estimate()`), cached reuse across reloads/offline mode, failure recovery, and model delete/replace controls.
- Guaranteed cache separation so app updates never wipe downloaded Whisper models.

### Version 3.4 — Writing Studio Dictation Integration
- Seamless inline voice dictation panel inside **Writing Studio** for Stories, Quotes, Storylines, Journals, and Ideas:
  `Open Document → Record → Stop → Raw / Cleaned → Review & Edit → Insert into Document → Autosave`.
- Preserves selected document theme and all existing TipTap rich-text editing and export capabilities.
