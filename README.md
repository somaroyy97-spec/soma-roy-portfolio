# Soma Roy — Discipline Meets Code

Soma Roy — Discipline Meets Code is an interactive portfolio that connects Soma’s karate journey with her work as a Brainware University BCA student and software developer. It showcases **DOJO**, **KUMITE Scoreboard**, and **Review Desk** through project case studies and links to the live applications.

**Live Demo:** [soma-roy.vercel.app](https://soma-roy.vercel.app)

---

## Previews

### Desktop Hero (`1440px`)

![Desktop hero section showing Built With Discipline headline, monochrome karate portrait with vermilion sun, torii gate backdrop, and floating glass navigation capsule](docs/images/desktop-hero.png)

### Mobile Hero (`390px`)

![Mobile hero view at 390px featuring Discipline Meets Code heading, karate portrait, CTA button, and bottom quick-navigation capsule](docs/images/mobile-hero.png)

### Cinematic Intro Loader

![Cinematic loading screen with Discipline Meets Code title, vermilion enso sun portrait, vertical calligraphy, progress bar, and four loading milestones](docs/images/loading-screen.png)

### Projects Showcase & Case Study Gallery

![Projects section showcasing DOJO — The Interactive Learning Lab with preview card, stack summary, live app, GitHub, and case study controls](docs/images/projects-showcase.png)

![KUMITE Karate Scoreboard case study modal displaying the operator console screenshot, view switcher, stack metadata, and live links](docs/images/kumite-case-study.png)

---

## Key Features & Project Showcase

### Featured Case Studies (`src/data/projects.ts`)

| Project | Subtitle | Highlights | Links |
| --- | --- | --- | --- |
| **DOJO** | The Interactive Learning Lab | Subject-wise academic tracks, browser-based programming environment, offline-capable PWA | [Live App](https://dojo-interactive-learning-lab.vercel.app) · [Repository](https://github.com/somaroyy97-spec/dojo-interactive-learning-lab) |
| **KUMITE** | Karate Scoreboard | Local-first ring operator console, synchronized `/display` spectator route, tournament brackets, analytics, CSV export | [Live App](https://kumite-scoreboard.vercel.app) · [Spectator Display](https://kumite-scoreboard.vercel.app/display) · [Repository](https://github.com/somaroyy97-spec/kumite-scoreboard) |
| **REVIEW DESK** | Course Ledger | Chronological assignment timelines, visible revision history, structured academic feedback workflow | [Live App](https://review-desk-neon.vercel.app) · [Repository](https://github.com/somaroyy97-spec/review-desk) |

### Shipped Portfolio Capabilities

- **Cinematic Loading Sequence (`src/components/LoadingScreen.tsx`)**: Tracks real critical image and `document.fonts.ready` settlement across four stages (`INITIALIZING`, `LOADING ASSETS`, `PREPARING EXPERIENCE`, `ALMOST THERE`), supports `Skip Intro`, `?skipIntro=1` / `?autostart=1`, and intro replay via `?replayIntro=1` or the mobile menu.
- **Scroll Text Reveals & Atmospheric Motion (`src/components/TextReveal.tsx`, `src/components/VolumetricFogCanvas.tsx`, `src/components/AtmosphereCanvas.tsx`)**: `IntersectionObserver`-driven `ScrollTextReveal` with hash/focus fallbacks, WebGL FBM volumetric mountain/dojo fog, 2D Canvas sakura & crimson petal particles, and an in-app motion toggle synced with `prefers-reduced-motion`.
- **Adaptive Web Audio Soundscape (`src/lib/audioManager.ts`, `src/components/AudioController.tsx`)**: Strictly muted by default until user opt-in; lazy-loads four 78 BPM stems (`stem-melody.mp3`, `stem-strings.mp3`, `stem-taiko.mp3`, `stem-electronic.mp3`) plus `cue-loading.mp3`, crossfades stems by active section, synthesizes UI/cinematic SFX, drives a live `AnalyserNode` 4-bar waveform visualizer, and exposes per-bus volume/toggle sliders.
- **Interactive Developer Terminal (`src/components/DeveloperTerminal.tsx`, `src/lib/terminal.ts`)**: Lazy-loaded CLI modal (`Ctrl+K` / `Cmd+K` or header `>_` button) supporting `help`, `whoami`, `about`, `story`, `projects`, `open <id>`, `education`, `karate`, `skills`, `resume`, `contact`, `goto <section>`, `audio [on|off]`, `motion`, `clear`, and `exit`, with `Tab` autocomplete and `↑`/`↓` command history.
- **Live GitHub Repository Sync (`api/github/repos.ts`, `server.ts`, `src/lib/github.ts`)**: Fetches public repositories for `@somaroyy97-spec`, merges stars/topics/update dates onto curated projects without overwriting case-study prose, paginates newly discovered repos, and falls back gracefully when offline or rate-limited.
- **Conditional Resume / CV Viewer (`src/components/ResumeSection.tsx`, `api/resume-status.ts`)**: Checks `/api/resume-status` (with a static `HEAD /resume/soma-roy-cv.pdf` fallback) and reveals the PDF preview modal and download link only when `public/resume/soma-roy-cv.pdf` is present; otherwise offers a direct `Request my CV` email link.
- **Installable PWA (`vite.config.ts`, `src/components/PWAControls.tsx`)**: Standalone Web App Manifest with 5-petal Sakura blossom icons (`public/favicon.svg`, `public/icon-192.png`, `public/icon-512.png`, `public/maskable-icon-512.png`), Workbox precaching + Google Fonts runtime cache, offline status banner, and Chromium/iOS Safari install guidance.

---

## Tech Stack

Only dependencies actively imported and used by the application are listed below. Versions reflect `package.json` and the locked resolutions in `bun.lock`.

| Technology | Role | Version |
| --- | --- | --- |
| **React & React DOM** | UI component tree, lazy terminal loading, context state | `^19.0.1` (`19.3.1`) |
| **TypeScript** | Static typing across UI, data modules, and serverless handlers (`tsc --noEmit`) | `^7.0.2` (`7.0.2`) |
| **Vite & `@vitejs/plugin-react`** | Dev middleware, production bundling, and manual chunk splitting | `^8.3.0` (`8.4.2`) / `^6.1.1` (`6.3.1`) |
| **Tailwind CSS & `@tailwindcss/vite`** | Utility styling and `@theme` editorial design tokens (`src/index.css`) | `^4.3.3` (`4.3.5`) |
| **Motion (`motion/react`)** | Masked headline reveals, modal transitions, and `MotionConfig` reduced-motion support | `^12.23.24` (`12.43.0`) |
| **Lucide React** | UI, navigation, achievement, and action icons | `^0.546.0` (`0.546.0`) |
| **Vite PWA (`vite-plugin-pwa` / Workbox)** | Web App Manifest generation and Workbox service worker precaching | `^2.0.0` (`2.0.0`) |
| **Web Audio API / WebGL / Canvas 2D** | Adaptive 4-stem soundtrack mixer, FBM volumetric fog shaders, and falling petal canvas | Browser built-in |
| **Express** | Local dev & production preview server (`server.ts`) with Vite middleware and API routes | `^4.21.2` (`4.22.3`) |
| **Vercel Functions (`node:http`)** | Production serverless endpoints (`api/github/repos.ts`, `api/resume-status.ts`) | Vercel Node runtime |
| **tsx** | TypeScript runner for `server.ts` and `node:test` unit test suites | `^4.21.0` (`4.23.15`) |

---

## How It Works

1. **Frontend & Content Modules (`src/`)**:
   Portfolio copy, curated project case studies, karate credentials, academic history, skills, media paths, and social links live in typed modules under `src/data/`. `src/App.tsx` coordinates the intro state machine (`shouldSkipIntro`), active section tracking (`useActiveSection`), reduced-motion preferences (`useEnvironmentalMotion`), audio crossfades, and lazy-loaded `DeveloperTerminal`.
2. **Local/Preview Server vs. Production API Boundaries**:
   - **Local / Preview (`server.ts`)**: Express serves `/api/github/repos` (with an in-memory 10-minute cache) and `/api/resume-status`, mounts Vite in middleware mode during development (`npm run dev`), or serves static `dist/` assets in preview (`npm start`). In dev mode, `/sw.js`, `/dev-sw.js`, and `/registerSW.js` serve a self-unregistering kill-switch worker to prevent stale cached chunks.
   - **Vercel Production (`api/` + `vercel.json`)**: `api/github/repos.ts` and `api/resume-status.ts` deploy as Vercel Serverless Functions alongside the static Vite `dist/` output, routed via `vercel.json`.
3. **GitHub Sync & Fallback**:
   `src/lib/github.ts` validates raw GitHub payloads, excludes forks, archived, empty, private, or profile repos (`somaroyy97-spec`), partitions curated metadata from newly discovered repositories, and falls back to `createFallbackGitHubResponse` if the GitHub API is unreachable or rate-limited (HTTP `403`/`429`), keeping curated projects visible at all times.
4. **PWA & Caching (`vite.config.ts`, `src/main.tsx`)**:
   Service worker registration runs only in production builds (`import.meta.env.PROD && import.meta.env.MODE !== 'studio'`). Workbox precaches core build assets while excluding `/api/*` and `/resume/*` from navigation fallback (`navigateFallbackDenylist`) and caching Google Fonts stylesheets/woff2 files with `CacheFirst`.

---

## Local Setup

The repository ships with `bun.lock` as its lockfile.

### 1. Install Dependencies

Using **Bun** (matches `bun.lock`):

```bash
bun install
```

Or using **npm** (use `--legacy-peer-deps` because `package.json` specifies `esbuild@^0.25.0` while `vite@8.4.2` declares `peerOptional esbuild@"^0.27.0 || ^0.28.0"`):

```bash
npm install --legacy-peer-deps
```

### 2. Run Locally & Verify

```bash
npm run dev       # Start local Express + Vite dev server on http://localhost:3000
npm run lint      # Strict TypeScript check (tsc --noEmit)
npm run test      # Run unit tests via tsx --test (github, navigation, audioConfig, terminal)
npm run build     # Build client bundle and PWA assets into dist/
npm run preview   # Preview built dist/ via Vite preview
npm start         # Run Express production server (NODE_ENV=production tsx server.ts)
```

> **Note for Windows environments with Smart App Control:** `vite build` bundles the client with Rolldown, and `vite-plugin-pwa`'s Workbox `closeBundle` step invokes Rollup's native binary (`@rollup/rollup-win32-x64-msvc`). On Windows hosts with strict Application Control policies, that unsigned `.node` binary may be blocked locally even though Linux/Vercel builds succeed cleanly.

Optional test script for WebGL fog shader helpers (`src/lib/fogShaders.test.ts`):

```bash
npx tsx --test src/lib/fogShaders.test.ts
```

---

## Environment Variables

No environment variables are required to run or deploy the portfolio. All curated content and public GitHub synchronization work out of the box.

| Variable | Required | Scope | Purpose |
| --- | --- | --- | --- |
| `GITHUB_TOKEN` | Optional | Server-only (`server.ts`, `api/github/repos.ts`) | Increases GitHub REST API rate limits for `/api/github/repos`. Never expose with a `VITE_` prefix. |
| `PORT` | Optional | Local server (`server.ts`) | Overrides the default `3000` listening port (also configurable via `--port`). |
| `DISABLE_HMR` | Optional | Local dev (`server.ts`) | Set to `true` to disable Vite HMR in embedded preview environments. |
| `NODE_ENV` | Optional | Local server (`server.ts`) | Set to `production` (used by `npm start`) to serve `dist/` instead of Vite dev middleware. |

*(Note: `.env.example` also lists `APP_URL` as a canonical deployment placeholder; runtime code derives canonical URLs dynamically from `window.location`.)*

---

## Vercel Deployment & Verification

Configured via `vercel.json`:

- **Production URL**: [https://soma-roy.vercel.app](https://soma-roy.vercel.app)
- **Framework Preset**: `vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Headers**: Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, strict `Content-Security-Policy` allowing `https://api.github.com` and Google Fonts), 1-year immutable cache for `/images/*`, and `no-cache, no-store, must-revalidate` for `/sw.js`.
- **Rewrites**: Preserves `/api/*` serverless routes and falls back non-asset paths to `/index.html`.

Verified on the live Vercel deployment (`https://soma-roy.vercel.app`) across `1440px` desktop and `390px` mobile:

- Intro loading screen, `Skip Intro`, and hard refresh render cleanly without a black screen.
- Desktop capsule navigation, mobile bottom quick-navigation bar, and mobile drawer open and navigate across sections without horizontal overflow.
- Project case study modal (`DOJO` and `KUMITE`) switches screenshot views and renders live/repository links.
- `/api/github/repos` returns `200` live JSON (`source: "live"`) and `/api/resume-status` returns `200` (`{"available":false,"path":"/resume/soma-roy-cv.pdf"}`).
- `/favicon.svg`, `/icon-192.png`, `/manifest.webmanifest`, and in-page audio stems return `200`.

---

## Credits

- **Campus Photography**: Brainware University campus photograph by **Partha J S** via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brainware-university.jpg), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (displayed in grayscale).
- **Portraits & Karate Scenes**: AI-generated editorial illustrations (`public/images/hd/hero.webp`, `loader.webp`, `story.webp`, `karate.webp`, `fuji.webp`, `torii.webp`, `sport-*.webp`).
- **Project Screenshots**: Real application captures for DOJO, KUMITE, and Review Desk (`public/images/hd/{dojo,kumite,review}-{0,1}.png`).
- **Original Audio & Soundtrack**: Procedurally composed and rendered offline by `scripts/generate-soundtrack.mjs` (32-bar, 78 BPM D Hirajoshi / D Minor stems and temple-bell loading cue, zero external copyright dependencies).
- **Typography & Icons**: Google Fonts (`Playfair Display`, `Oswald`, `Plus Jakarta Sans`, `Noto Serif JP`), Lucide icons, and custom 5-petal Sakura blossom icon artwork (`public/favicon.svg`, `public/icon-maskable.svg`).
