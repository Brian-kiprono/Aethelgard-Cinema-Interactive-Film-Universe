# Aethelgard Cinema — Interactive Film Universe

An interactive, explorable 3D film universe built with React 19, React Three Fiber, Three.js, Rapier physics, GSAP directed camera sequences, spatial Web Audio, and Firebase. Visitors discover five distinct cinematic worlds, walk through atmospheric 3D environments, trigger environmental storytelling events, unlock previously inaccessible locations, collect narrative clues, and manage worlds through a role-protected Admin Studio.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Core Features & Cinematic Philosophy](#core-features--cinematic-philosophy)
3. [Included Worlds](#included-worlds)
4. [Architecture & Technology Stack](#architecture--technology-stack)
5. [Project File Structure](#project-file-structure)
6. [Prerequisites](#prerequisites)
7. [Windows + VS Code Local Setup](#windows--vs-code-local-setup)
8. [Available Scripts](#available-scripts)
9. [Environment Variables & Firebase Setup](#environment-variables--firebase-setup)
10. [Database, Storage, Authentication & Security Rules](#database-storage-authentication--security-rules)
11. [Asset Pipeline & 3D Performance Strategy](#asset-pipeline--3d-performance-strategy)
12. [Adding New Worlds, Chapters & Story Events](#adding-new-worlds-chapters--story-events)
13. [Testing & Verification](#testing--verification)
14. [Building & Deploying (Vercel & Netlify)](#building--deploying-vercel--netlify)
15. [Troubleshooting](#troubleshooting)
16. [License](#license)

---

## Project Overview

Rather than treating 3D web experiences as empty model viewers, **Aethelgard Cinema** pairs real-time WebGL exploration with environmental storytelling:

- **Discovery Hub**: Editorial film catalog with live search, genre filtering, featured film hero, and instant 3D launch.
- **Directed Cinematic Sequences**: Opening crane sweeps and object-triggered camera shots powered by GSAP with subtle depth framing, speaker transcripts, and clue logging.
- **Interactive Environmental Storytelling**: For example, in *Sector 9 — Meridian Rain*, visitors walk down a rain-slicked street, follow a flickering amber hazard light to an abandoned vehicle, open the car door to reveal a black-box voice recording, and physically unlock the previously sealed relay station.
- **Accessible 2D Storyboard Explorer**: Full narrative progression, audio cues, transcripts, and zone unlocking remain accessible in 2D Storyboard Mode (`M` key or automatic fallback when WebGL2 is unavailable).

---

## Core Features & Cinematic Philosophy

- **Hybrid Performance Pipeline**: Procedural PBR surface textures (stone masonry, wet asphalt, forest floor, exoplanet basalt, manor timber), `RoomEnvironment` PMREM reflections, distance-scaled particle emitters, quality tiers (`HIGH`, `BALANCED`, `LOW`), and automatic software-GL fallback.
- **Rapier3D Physics**: Collision barriers, kinematic ground/slope walking, jump mechanics, out-of-bounds respawn, and dynamically unlockable barrier colliders (`WorldPhysicsSimulation`).
- **Spatial Web Audio (`AudioEngine`)**: Synthesized per-world ambient soundscapes (temple wind, steady rainfall, forest breeze, orbital hum, manor clock tick) plus spatialized 3D `PannerNode` narrative cues and gentle footsteps.
- **Multi-Chapter Progression & Persistence**: Guest local storage persistence works immediately; signing in with Google via Firebase Authentication syncs preferences, bookmarks, discovered clues, unlocked zones, and chapter progress to Cloud Firestore.
- **Worldbuilder Studio**: Admin UI (`chleij69@gmail.com` or `/admins/{uid}`) to publish/unpublish worlds, author new modular universes, and upload `.glb` / `.ktx2` / image / audio assets to Firebase Storage with MIME & size validation.

---

## Included Worlds

| World ID | Title | Genre | Key Environmental Sequence |
| :--- | :--- | :--- | :--- |
| `lost-civilization` | **Sunken Sanctuary of Solara** | Archaeological Mystery | Align carved sun-altar obelisks to lower the central sanctum gate |
| `last-city` | **Sector 9 — Meridian Rain** | Sci-Fi Mystery | Follow flickering car hazards, open vehicle door, play black-box log, unlock Relay 04 |
| `forbidden-forest` | **Vaelor Hollow** | Fantasy Adventure | Inspect suspended bridge lantern & mossy stone sluice to open Echo Cavern |
| `beyond-earth` | **Kepler Basin — Outpost 04** | Space Exploration | Examine 6-wheel rover & seismic drill rig to authenticate the modular habitat airlock |
| `haunted-estate` | **Blackwood Manor** | Psychological Mystery | Trace wrought-iron carriage gate, foyer clock pendulum, and conservatory key to enter the upstairs library |

---

## Architecture & Technology Stack

- **Frontend**: React 19, TypeScript (strict), Tailwind CSS v4, Zustand, Zod, Lucide React
- **3D & Motion**: Three.js, `@react-three/fiber` v9, `@react-three/drei` v10, `@dimforge/rapier3d-compat`, GSAP
- **Backend & Persistence**: Firebase Authentication (Google Sign-In), Cloud Firestore (multi-database aware), Firebase Storage
- **Testing & Linting**: Vitest, Testing Library, ESLint + `@firebase/eslint-plugin-security-rules`, TypeScript (`tsc --noEmit`)

---

## Project File Structure

```text
/
├── public/
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/images/               # Generated film key art (hero + 5 worlds)
│   ├── backend/
│   │   ├── firebase/client.ts       # Multi-DB Firestore/Auth/Storage initialization
│   │   └── services/                # Auth, Firestore CRUD, Storage upload validation
│   ├── components/
│   │   ├── feedback/ErrorBoundary.tsx
│   │   └── layout/                  # TopNav & Footer
│   ├── data/worldsRegistry.ts       # Zod-validated world registry & 5 built-in worlds
│   ├── engine/
│   │   ├── assets/                  # Procedural PBR textures & disposal
│   │   ├── audio/                   # Spatial Web Audio engine
│   │   ├── camera/                  # SceneController (WASD, look, GSAP shots)
│   │   ├── controls/                # Keyboard/mouse/touch PlayerInputContext
│   │   ├── core/                    # WebGL2 capability probe & StoryNodeBeacon
│   │   ├── environment/             # AtmosphericSky & EnvironmentalEffects particles
│   │   └── physics/                 # Rapier3D simulation & unlockable barriers
│   ├── features/
│   │   ├── administration/          # Worldbuilder Admin Studio
│   │   ├── authentication/          # Google Sign-In & Guest modal
│   │   ├── discovery/               # DiscoveryPage catalog & filters
│   │   ├── exploration/             # WorldCanvasViewport, ExplorationHud, StoryboardFallback
│   │   ├── profiles/                # Explorer Archive, favorites, quality/audio settings
│   │   ├── storytelling/            # StoryJournalModal
│   │   └── worlds/                  # WorldDetailPage
│   ├── stores/useUniverseStore.ts   # Zustand store + local persistence
│   ├── styles/index.css             # Tailwind v4 + cinematic editorial design tokens
│   ├── types/                       # TypeScript + Zod contracts
│   └── worlds/                      # 5 lazy-loaded 3D world modules
├── tests/                           # Vitest unit & UI tests
├── firebase-applet-config.json      # Provisioned Firebase config (if active)
├── firebase-blueprint.json          # Schema blueprint
├── firestore.rules                  # Hardened Cloud Firestore security rules
├── storage.rules                    # Hardened Firebase Storage rules
├── vercel.json                      # Vercel SPA + WASM/asset cache headers
├── netlify.toml                     # Netlify SPA + security headers
└── package.json
```

---

## Prerequisites

- **Node.js**: v20.x or v22.x LTS
- **npm**: v10+
- **Browser**: Modern desktop or mobile browser with WebGL2 enabled (Storyboard 2D mode activates automatically if WebGL2 is disabled)

---

## Windows + VS Code Local Setup

1. **Install Tools**:
   - Install [Node.js LTS](https://nodejs.org/) (v20 or v22).
   - Install [Visual Studio Code](https://code.visualstudio.com/) and recommended extensions: *ESLint* and *Tailwind CSS IntelliSense*.
2. **Open Project in VS Code**:
   - Extract or clone the repository, then open the folder in VS Code (`File -> Open Folder...`).
   - Open an integrated terminal (`Ctrl + \``). Note: PowerShell or Git Bash both work cleanly.
3. **Install Dependencies**:
   ```bash
   npm install
   ```
4. **Configure Environment (Optional for Local Guest Mode, Required for Custom Firebase)**:
   - Copy `.env.example` to `.env.local` and supply your `VITE_FIREBASE_*` keys if using your own Firebase project (or keep the provisioned `firebase-applet-config.json`).
5. **Start Development Server**:
   ```bash
   npm run dev
   ```
   - Open `http://localhost:3000` in your browser.

---

## Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Runs Vite development server on port `3000` |
| `npm run build` | Builds optimized production bundle into `dist/` |
| `npm run preview` | Serves the production `dist/` build locally on port `3000` |
| `npm test` | Runs Vitest unit and component tests |
| `npm run typecheck` | Runs strict TypeScript checks (`tsc --noEmit`) |
| `npm run lint` | Runs ESLint + TypeScript typecheck |
| `npm run lint:rules` | Validates `firestore.rules` with `@firebase/eslint-plugin-security-rules` |
| `npm run clean` | Removes `dist/` build directory |

---

## Environment Variables & Firebase Setup

See `.env.example` for all supported variables:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID` (defaults to `(default)` or provisioned database ID)

When running inside Google AI Studio or using `firebase-applet-config.json`, `src/backend/firebase/client.ts` automatically reads the provisioned configuration. Without Firebase credentials, the application automatically runs in full **Guest Mode** with `localStorage` progression, favorites, and settings persistence.

---

## Database, Storage, Authentication & Security Rules

- **Authentication**: Uses Firebase Google Sign-In (`signInWithPopup`) with `emailVerified` enforcement. Never stores raw credentials in browser storage.
- **Firestore Collections (`firestore.rules`)**:
  - `users/{userId}`: Self-owned explorer profiles and quality/audio settings; role/status fields are immutable to clients.
  - `worlds/{worldId}`: Publicly readable when `published == true`; writable only by verified admins.
  - `progress/{progressId}`: Scoped strictly to `resource.data.userId == request.auth.uid` with field length & array caps.
  - `favorites/{favoriteId}`: User-owned world bookmarks.
  - `assets/{assetId}`: Admin-managed optimization catalog.
  - `admins/{adminId}`: Allowlist collection (alongside bootstrapped email check).
- **Storage Rules (`storage.rules`)**:
  - Public read for `worlds/{worldId}/*`; write restricted to verified admins with a 25 MB limit and safe content types (`image/*`, `audio/*`, `model/gltf-binary`, `application/octet-stream`).

---

## Asset Pipeline & 3D Performance Strategy

- **Chunk Splitting (`vite.config.ts`)**: `three`, `@react-three/*`, `@dimforge/rapier3d-compat`, `gsap`, and `firebase` are split cleanly, and each of the 5 3D worlds is lazy-loaded via `React.lazy`.
- **Self-Contained Rapier WASM**: Uses `@dimforge/rapier3d-compat` so WASM initialization does not fail due to restrictive CDN/header policies on Vercel or Netlify.
- **Optimization Presets**: Supports Draco-compressed `.glb` and KTX2 textures uploaded through the Studio, bounded by `validateAssetFile` (25 MB limit).

---

## Adding New Worlds, Chapters & Story Events

You can extend the universe without modifying the core engine:

1. **Declarative Registry (`src/data/worldsRegistry.ts`)**: Add a new `WorldDefinition` object conforming to `WorldDefinitionSchema` (validated by Zod) with chapters, spawn coordinates, `introShot`, and `storyNodes`.
2. **Optional Custom 3D Stage**: Add a lazy-loaded R3F component in `src/worlds/<your-world>/` and register its ID switch in `src/features/exploration/WorldCanvasViewport.tsx`.
3. **Runtime Studio**: Admins can also author worlds directly from the **Studio** view (`/studio`) in the app, immediately adding them to the registry and persisting metadata to Firestore.

---

## Testing & Verification

Run the automated test suite and static validation checks:

```bash
npm test
npm run lint:rules
npm run lint
npm run build
```

---

## Building & Deploying (Vercel & Netlify)

### Vercel
1. Push the repository to GitHub.
2. Import the project in Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. `vercel.json` automatically configures SPA rewrites and immutable caching for `/assets/*` and `.wasm` files.
4. Add your `VITE_FIREBASE_*` environment variables in Vercel Project Settings (if not using `firebase-applet-config.json`).

### Netlify
1. Connect the repository in Netlify (`Build Command: npm run build`, `Publish directory: dist`).
2. `netlify.toml` handles SPA fallback redirects (`/* -> /index.html`), security headers, and `.wasm` MIME types.
3. Configure any custom `VITE_FIREBASE_*` environment variables under **Site configuration -> Environment variables**.

---

## Troubleshooting

- **Black screen or slow FPS on older GPUs / virtual machines**: Open **Account** or pause menu (`Esc`) and switch Graphics Quality to `LOW`, or press `M` inside any world to use the **2D Storyboard Explorer**.
- **Audio doesn't play immediately on page load**: Browsers require a user click/tap before unlocking `AudioContext`; clicking anywhere in the 3D viewport or pressing `Enter World` unlocks spatial audio automatically.
- **Firebase Sign-In blocked in embedded preview**: Ensure popup windows are permitted for your domain and add your deployment hostname to **Firebase Console -> Authentication -> Settings -> Authorized domains**.

---

## License

Released under the [MIT License](./LICENSE).
