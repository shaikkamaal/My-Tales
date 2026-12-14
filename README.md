<div align="center">

# MY TALES

**Every thought deserves a place.**

A personal, local-first creative writing sanctuary for stories, storylines, quotes, dialogues, ideas, personal journals, fictional worlds, and cinema-formatted screenplays.

[![CI](https://github.com/shaikkamaal/My-Tales/actions/workflows/ci.yml/badge.svg)](https://github.com/shaikkamaal/My-Tales/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/shaikkamaal/My-Tales/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/shaikkamaal/My-Tales/actions/workflows/deploy-pages.yml)
[![Version](https://img.shields.io/badge/version-2.0.0-d6a955?style=flat-square)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-996d38?style=flat-square)](LICENSE)

[**Open Live App on GitHub Pages**](https://shaikkamaal.github.io/My-Tales/) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

</div>

---

## Overview

**My Tales** is designed to feel like stepping into a writer's personal universe rather than an ordinary notes app or SaaS productivity dashboard. Every creative expression has its own dedicated space, stored privately on your device using IndexedDB — with zero mandatory accounts, zero tracking, and installable mobile home-screen support.

---

## Install on Your Phone (Mobile Home Screen PWA)

My Tales is a Progressive Web App (PWA) hosted on HTTPS via GitHub Pages. Once opened at **https://shaikkamaal.github.io/My-Tales/**:

- **Android (Chrome / Edge / Brave):**
  1. Open `https://shaikkamaal.github.io/My-Tales/` in your mobile browser.
  2. Tap the browser menu (`⋮`) and select **Install app** or **Add to Home screen**.
  3. Launch **My Tales** directly from your home screen in standalone full-screen mode.
- **iPhone / iPad (Safari):**
  1. Open `https://shaikkamaal.github.io/My-Tales/` in **Safari**.
  2. Tap the **Share** button (`□↑`) and choose **Add to Home Screen**.
  3. Tap **Add** — My Tales will launch with its obsidian & ember icon as a standalone app.

> All stories, library entries, screenplays, characters, and fictional worlds remain stored locally in your device's IndexedDB (`my-tales-db`).

---

## Core Creative Spaces

| Space | Version | Description |
| :--- | :--- | :--- |
| **Sanctuary Dashboard** | v2.1 / v2.2 | Fire-Dragon `MY TALES` opening reveal (skippable & reduced-motion aware), literary greeting, **Daily Inspiration** (14 original reflections & 10 prompts with daily seeding), unified **Recently Opened Works** (stories + scripts), and direct **Learn My Tales** access. |
| **Creative Library** | v1.1 / v2.3 | Personal archive for **Stories**, **Storylines & Loglines**, **Quotes & Dialogues**, **Ideas**, and **Personal Journal**, with **Quick Capture**, **Local PDF Import**, custom tags, pinning, instant search, and sorting. |
| **Writing Studio** | v1.2 / v2.2 | Distraction-free rich-text manuscript editor powered by TipTap, 650ms local autosave, live stats, Focus Mode, **per-story themes**, and **Professional PDF, Designed Themed PDF & Word (`.docx`) export**. |
| **Screenplay Studio** | v1.3 / v2.2 | Separate structured cinema screenplay engine supporting all 7 elements, smart `Enter` transitions, character autocomplete, scene reordering, **ThemeAtmosphere watermarks**, and **Industry Screenplay PDF (with Title Page), Designed Cinema PDF & Word (`.docx`) export**. |
| **Theme Gallery** | v1.4 / v2.2 | Six distinct literary atmospheres (**Dark Cinematic**, **Medieval Chronicles**, **Love & Memories**, **Dark Fantasy**, **Vintage Cinema**, **Classic Writer**) with enhanced custom SVG watermarks (`pointer-events: none`), **Clean Writing Mode**, and skippable transitions. |
| **Creative Connections** | v1.5 | Build **Character Profiles**, craft **Fictional Worlds**, import screenplay casts automatically, and weave cross-links between characters, worlds, library works, and screenplays. |
| **Local PDF Import Studio** | v2.3 | Extract text from multi-page PDFs 100% locally via **PDF.js** (and optional browser-local **Tesseract.js** OCR for scanned PDFs/photos) — zero mandatory API keys, editable screenplay classification, and theme assignment before saving. |
| **Learn My Tales** | v2.4 | Dashboard-accessible learning centre with beginner-friendly **Story Writing** & **Screenplay Writing** tutorials (Courier Prime visual examples + modular reference notes gallery), **My Tales Walkthrough**, and **JSON Backup & Safety Guide**. |
| **Offline & Backups** | v1.6 / v2.5 | Full portable JSON backup export & validated Merge/Replace restore (with pre-replace recovery snapshots and v1.8.0 compatibility), mobile PWA installability, and optional BYOK Gemini Vision in Settings. |

---

## Architecture & Tech Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, React Router 7
- **Rich Text Engine:** TipTap (`@tiptap/react`, `@tiptap/starter-kit`, Underline, Placeholder)
- **Local-First Persistence:** Native browser **IndexedDB** (`my-tales-db` v3 with `entries`, `screenplays`, `worlds`, `characters`, `connections` object stores) + `localStorage` strictly for lightweight UI preferences
- **Client-Side Document Import & Export:** `pdfjs-dist` (local PDF text extraction), `tesseract.js` (optional browser-local OCR), `jspdf` (PDF export) & `docx` (Microsoft Word `.docx` export) — all lazy-loaded on demand
- **Iconography & PWA:** `lucide-react`, hand-crafted inline SVG theme watermarks, Web App Manifest, and Service Worker (`public/sw.js`)

```text
my-tales/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                # Typecheck + production build verification on PRs
│   │   └── deploy-pages.yml      # Automated GitHub Pages build & deployment
│   └── PULL_REQUEST_TEMPLATE.md
├── public/
│   ├── icons/                    # PWA 192x192, 512x512, and Apple touch icons
│   ├── 404.html                  # GitHub Pages SPA route preservation
│   ├── favicon.svg
│   ├── manifest.webmanifest      # Standalone mobile install manifest
│   └── sw.js                     # Offline-capable Service Worker
├── src/
│   ├── components/
│   │   ├── dashboard/            # WelcomeHero, InspirationCard, CreativeSpacesGrid, UpcomingRoadmap
│   │   ├── intro/                # FireDragonIntro canvas + calligraphic reveal
│   │   ├── layout/               # AppShell, TopBar, SpaceIcon
│   │   ├── library/              # QuickCaptureModal, EntryCard, EntryDetailModal
│   │   ├── screenplay/           # ScreenplayEditor, ScreenplayToolbar, SceneNavigator
│   │   ├── shared/               # ExportMenu (PDF & Word)
│   │   ├── studio/               # StudioToolbar, DocumentSidebar, DocumentInfoPanel
│   │   └── themes/               # ThemeWatermarks (SVG), ThemeAtmosphere, ThemeTransitionOverlay
│   ├── config/                   # navigation.ts, inspirations.ts, themes.ts
│   ├── context/                  # SettingsContext, LibraryContext, ScreenplayContext, ConnectionsContext
│   ├── pages/                    # Dashboard, Library, WritingStudio, ScreenplayStudio, Themes, Connections, Settings
│   ├── storage/                  # db.ts (IndexedDB v3), libraryDb.ts, screenplayDb.ts, connectionsDb.ts
│   ├── styles/                   # tokens.css, global.css, animations.css
│   ├── types/                    # library.ts, screenplay.ts, connections.ts
│   └── utils/                    # exportDocuments.ts (PDF & DOCX exporters)
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
└── package.json
```

---

## Local Development

**Prerequisites:** Node.js 20+ and npm 10+

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Run strict TypeScript check
npm run typecheck

# Build for production (root base "/")
npm run build
```

For GitHub Pages subpath builds (`/My-Tales/`):

```powershell
$env:GITHUB_PAGES = "true"
npm run build
```

---

## Iterative Roadmap

| Version | Milestone | Status |
| :--- | :--- | :--- |
| **v1.0** | Foundation, Sanctuary Dashboard, Fire-Dragon Reveal, Design Tokens | Completed |
| **v1.1** | Creative Library (Stories, Storylines, Quotes, Ideas, Journal, Tags, Search) | Completed |
| **v1.2** | Normal Writing Studio (TipTap Rich-Text Editor, Autosave, Word Count) | Completed |
| **v1.3** | Professional Screenplay Studio (Structured Elements, Transitions, Scenes) | Completed |
| **v1.4** | Theme Gallery (5 Visual Worlds, Watermarks, Transitions, PDF & Word Export) | Completed |
| **v1.5** | Creative Connections (Characters, Fictional Worlds, Cross-Work Linking) + Mobile PWA | Completed |
| **v1.6** | Full Offline Backup, JSON Export/Import & Data Recovery | Completed |
| **v1.7** | Designed Themed PDF Export, Performance Code Splitting & Page Scanner (BYOK) | Completed |
| **v1.8** | Production Polish & Live GitHub Pages Release | Completed |

---

## License

Released under the [MIT License](LICENSE).
