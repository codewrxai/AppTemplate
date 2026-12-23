# Project Spec

> **This is the source of truth for the project.** It defines the durable,
> cross-feature architecture, systems, conventions, and decisions. Feature specs
> in `_specs/` are derived **from** and constrained **by** this document.
>
> **Read this before speccing, planning, or executing any feature.** If a request
> conflicts with this spec, flag it before proceeding. When a landed feature
> changes anything below, update this file to match what was built.

---

## Architecture & Module Layout  _(current-state — replace/merge)_
_Top-level structure, entry points, how the app is built and run. How modules are
organized and depend on each other._

- `src/main.tsx` → `src/app.tsx` (router; Home eager, `/play` lazy in the Babylon chunk). `src/babylon/` holds the
  ReactFramework host (`system/babylon.tsx` scene load, `system/viewer.tsx` engine), `src/chrome/` the ReactFramework
  chrome (splash, loading, overlay, `content-installer/`). `vite.config.ts` builds with a relative base; Babylon code
  stays in its own chunk so Home loads none of it.
- `src/chrome/content-installer/` is a verbatim copy of ReactFramework `chrome/content-installer/` (10 files); its
  settings live in `src/config/contentInstaller.ts`, and `vite-content-installer.ts` serves/emits the worker and
  writes `bt-shell-manifest.json` at build.
- `src/config/codewrx.ts` holds the codewrx badge settings (`SHOW_CODEWRX_BADGES`, `REMIX_REPOSITORY_URL`); `src/chrome/codewrx-badge.tsx` (with the pure `codewrx-badge-link.ts` and `codewrx-badge.css`) is rendered by `src/app.tsx` after the routes and shows at the bottom center of every page but `/play`: a slim two-part label, 20 px tall with a 44 px tap area; the "codewrx" part has the platform's color (`PLATFORM_COLOR` in `src/chrome/loading.tsx`). The four badge files are identical in all four starters.
- `server/` holds everything the game server runs: the shared launcher `start-game-server.mjs` (`npm run game-server`,
  which is `node server/start-game-server.mjs`), identical to PhaserTemplate's and ThreeTemplate's outside its
  template settings block (`GAME_ID`, `DEDICATED_SCENE`, `REQUIRED_DEDICATED_FILE`). There is no session module and no
  `build:server`: the game server hosts the dedicated sample on its built-in Babylon runtime.
- `public/samples/network-arena/` holds the exported Network Arena (`arenalevel.gltf` / `.bin`, `arenaplayer.gltf` /
  `.bin` and the project bundle `networkarena.js`), shipped in the template: the one exception to exports being served,
  never copied. The browser loads it from `samples/network-arena/` under the page's base URL, the game server from the
  same folder.
- `vite.config.ts` gives `@colyseus/sdk` its own lazy `colyseus` chunk, so pages that never start the networked sample
  never download it.

## Game Systems  _(current-state — replace/merge)_
_Each system, its responsibility, and its boundaries (what it owns vs. what it
delegates). One subsection per system._

### Content installer

- **Owns:** offline install and fast loads of the hosted game content. `ContentInstallerProvider` (`src/app.tsx`)
  loads `@babylonjs-toolkit/next/contentinstaller` with `import()` once Home is idle and initializes it with the content
  root `<VITE_SCENE_BASE_URL>content-manifest.json` (plus the app shell root `./bt-shell-manifest.json` in production
  builds). Home's **Download** button (**Downloaded ✓** once every file is stored) opens the modal "Download Game Data"
  dialog holding `ContentInstallPanel` (Not downloaded: Download / Cancel; Downloading: Pause or Resume / Close;
  Downloaded: Close / Remove, and Remove closes the dialog); `ContentUpdateToast` and `ContentInstallOffer` ("Download the game data to this device",
  Download / Maybe Later; standalone launches, once) sit beside the router. No player-visible text says "install". `babylon.tsx` calls `prepareContentSceneLoad` before every scene import and
  posts "Loading from this device" when the scene is installed.
- **Switches:** off unless `VITE_CONTENT_INSTALLER=on`; off on local hosts unless `VITE_CONTENT_INSTALLER_LOCALHOST=on`.
- **Boundaries:** the toolkit owns storage, scheduling, updates and the service worker; the layer owns UI and the two
  calls. Installing is optional; without support, CORS or a manifest the app loads from the network as before.

### Networked sample

- **Owns:** the multiplayer reference, on the toolkit's `NetworkRunner` and the local Discord Game Server.
  - `NetworkGameMode` (`src/babylon/classes/NetworkGameMode.ts`, open `/play?mode=NetworkGameMode`):
    - loads the Network Arena from `public/samples/network-arena/` after `GameManager.EstablishToolkitGlobals` (so the
      classic project bundle finds `TOOLKIT` / `BABYLON`), and makes the arena's camera active
    - starts the runner only after `SceneManager.WhenSceneReady`: before it, the arena's `NetworkSettings` component may
      not exist yet, and a runner without it has no player prefab to spawn
    - loads `@colyseus/sdk` lazily (`import()`, own chunk) for the toolkit's `ColyseusTransport`
    - picks the topology from `?net=`: Shared on the session `app-template-sample` (game ID `app-template`) without
      it, Host / Client of that session with `net=host|client`, and with `net=dedicated` a Client of the dedicated
      session `app-template-dedicated` (scene `babylon-sample`)
    - takes the server URL, game ID and token from the Discord Game Client's multiplayer hand-over when the project has
      a Game Backend (`src/config/game-backend.json` names a game), else `ws://localhost:2567` and `?token=` (read in
      development builds only)
    - creates the `NetworkStats` overlay hidden; F8 shows it
    - shows a lost, ended or refused connection, or an arena that did not load, on the `NetworkNoticeBanner`
    - leaves cleanly on `pagehide` and when the scene is disposed (leaving `/play` inside the app disposes the scene
      without calling a game mode's `destroy`), so a player who left disappears at once; a runner that is still joining
      is shut down as soon as `startGame` returns, because the toolkit ignores a shutdown during the join
    - known limit: a tab closed while the server is still opening a dedicated session (about 1.4 s) leaves its player in
      that session, because the game server seats a client that has already gone
  - The Network Arena export (`arenalevel.gltf`, `arenaplayer.gltf`, `networkarena.js`): a 20 m × 20 m walled floor
    with four spawn points, an overhead camera and `NetworkSettings` naming the player container.
    - `NETWORKARENA.ArenaLauncher` adopts the runner running on its scene, then provides the keyboard input (WASD /
      arrows), spawns a player for each joiner on a server or host (its own player in Shared mode) and despawns a
      leaver's player on the server.
    - `NETWORKARENA.ArenaPlayer` (on the capsule prefab with `NetworkObject` and `NetworkTransform`) moves on X/Z
      within ±9.25 m at 6 m/s from network input in `fixedUpdateNetwork`; `NetworkTransform` replicates it.
    - Its Unity source is the exporter package's `Samples~/NetworkArena` (Package Manager sample "Network Arena",
      builder `BuildNetworkArena`, menu Babylon Toolkit › Samples › Build Network Arena). Re-exporting it needs Unity
      6000.7 or newer and the 9.40.0 exporter installed normally or embedded in the project's `Packages/` (a `file:`
      path from outside the project leaves the bundle unbuilt). The level, the player container and the bundle are
      replaced together.
  - The dedicated scene `babylon-sample` (session `app-template-dedicated`, on demand, 8 players, closed 60 s after
    the last player leaves) is declared in the launcher's template settings block: the game server loads the same
    `public/samples/network-arena/` files on a headless `NullEngine` with Havok, the bundle auto-loads beside the scene,
    and `ArenaLauncher` adopts the server's runner. The launcher warns at start when
    `public/samples/network-arena/arenalevel.gltf` is missing.
  - `npm run game-server` signs tabs in with local test tokens and prints two Shared and two dedicated
    `/play?mode=NetworkGameMode…&token=…` URLs on `PLAY_ORIGIN` (default `http://localhost:5173`).
  - `SampleOnlineMenu`'s "Join a room" checks the room `app-template-sample` with the Discord Game Client
    (`checkJoin`), then navigates to `/play` with the game mode `NetworkGameMode`.
- **Boundaries:** game rules (input, spawning, despawning, movement) live in the exported bundle, which runs in the
  browser and on the server alike; `NetworkGameMode` only loads the scene, starts the runner and reports its state.
  Per-frame values never cross the bus. A project without a Game Backend never downloads the Discord Game Client.

## Conventions  _(current-state — replace/merge)_
_Naming, file/folder organization, script-component patterns, state management,
styling, error handling, testing patterns actually used in this repo._

- Prefer ESM imports throughout.
- Use Babylon Toolkit script component patterns rather than ad-hoc BabylonJS wiring, per the Agent Reference.
- Keep game systems modular.
- Home and everything it imports stay Babylon-free: toolkit and Babylon types come in with `import type`, the
  installer class only through `import()`.
- Menu-class UI keeps only discrete state in React; download progress is written through refs (`useInstallProgressRefs`)
  at the installer's 250 ms cadence, with no frame loop, `setInterval` or animation library; toasts enter and exit in CSS.
- Every build output path is lowercase (`vite-lowercase-output.ts`): entries, chunks (hex hashes) and assets are named
  lowercase, and the build fails if any output file — `public/` included — has an uppercase letter. The Babylon Toolkit
  Unity export lowercases the files it copies, so a mixed-case name would stop matching the page's request for it. Name
  new `public/` files and their references in lowercase.
- Production builds keep `window.TOOLKIT`, `window.BABYLON` and `window.PROJECT` (`vite-toolkit-globals.ts`): exported
  scenes' script bundles read them, and the toolkit package's `"sideEffects": false` would otherwise drop them.
- HMR dials `wss://<host>:443` only in a hosted preview (detected from `REPL_ID` / `REPLIT_DEV_DOMAIN`, or forced with
  `VITE_HMR_CLIENT_PORT`); locally it uses Vite's defaults.
- The codewrx badge lives in `app.tsx`, never in Home: keep it when Home is redesigned, remove it only with `SHOW_CODEWRX_BADGES = false`, and keep the line `export const REMIX_REPOSITORY_URL: string = "…";` in that exact form, because Share writes it before it builds.

## Decisions  _(append-only log)_
_Architectural decisions and their rationale — the "why", so future features don't
relitigate settled choices. Append new entries; supersede rather than delete._

- _(Record decisions here as they are made, newest last.)_
- **Content installer (2026-10-31):** the framework-free installer lives in the toolkit; the React layer is the
  ReactFramework `chrome/content-installer/` copy, off by default (`VITE_CONTENT_INSTALLER=on`), loaded on idle so Home
  stays Babylon-free; its UI is unstyled with class hooks. The KTX2 transcoders are self-hosted in `public/scripts`.
- **Game server setup and Network Arena (2026-12-20):** AppTemplate gains the shared `server/` launcher and a networked
  sample exported from the exporter's Network Arena sample, shipped in `public/samples/network-arena/` by the owner's
  decision (the one exception to served-never-copied); its dedicated server is the game server's built-in Babylon path,
  with no session module or `build:server` (plan `starter-game-server-setup` D1, D3, D6-D11).
  - The browser game mode starts the runner; the exported `ArenaLauncher` only adopts it and owns the game rules, so
    the rules exist once and run unchanged on the server (D11).
  - The sample's classes live in the fixed namespace `NETWORKARENA`, because a packaged sample cannot know a
    developer's root namespace (D10). Its source is a Package Manager sample (`Samples~/`), so nothing of it compiles
    into a developer's Unity project until imported (D8).
  - `GameManager.EstablishToolkitGlobals` is `public static`, so the game mode sets up the toolkit globals before it
    loads the arena (D14).
  - HMR uses Vite's defaults locally and `wss` on 443 only in a hosted preview, as in PhaserTemplate and ThreeTemplate.
- **Toolkit globals in production builds (2026-12-21):** `vite-toolkit-globals.ts` marks the toolkit's index module as
  having side effects. Without it a published game could not load any exported scene with a script bundle; importing the
  index alone (the earlier approach) kept its exports but not the statements that set the globals.

- **Under Construction Home and shared loading screens (2026-12-22):** the six codewrx starters share one landing page and
  one set of loading screens; only the logo and the starter scene differ.
  - Home (`src/pages/Home.tsx`, `Home.css`) is the same page in all six: the centered platform logo with the
    **PLAY** button (`.splash-play`) under it, which opens the starter scene. Its tile is the Babylon
    Toolkit orange (`PLATFORM_COLOR` in `src/chrome/loading.tsx`, `#E0684B`) and takes the toolkit purple under the pointer. Generic is
    orange and navy blue; the other four rest in their platform's color and take the orange. Its click handler is
    the recipe for starting a game (`navigate('/play', …)`), written for this platform. Nothing else is on the page. A game
    replaces it.
  - `src/chrome/splash.css` is byte-identical in all six and styles both the preloader and the splash. Both draw
    `src/assets/babylon.png` with the `.splash-logo-image` rule (180 × 208 artwork, 150 px wide, centered), so the logo does not
    move when the splash takes over. Change the logo's size or place only in that rule.
  - `index.html` links `splash.css` and marks the /play page (`play-route`), so the page has the splash background before
    React draws. The background color is the one part of that look that differs per platform: `--splash-background` in
    `src/chrome/splash-colors.css`, chosen to suit the logo. `splash.css` imports it and the viewer's CSS uses it.
  - The overlay is below the splash (z-index 1002 and 9999). `src/chrome/overlay.css` is byte-identical in
    all six. Top right: `PLATFORM_NAME` (`src/chrome/loading.tsx`), 5 px from both edges; a game puts its own title there.
    Top left: **Pause / Resume** (posts `game:pause` `{ paused }`) and **Ping** (`demo:ping`), with the answer below.
  - The starter scene behaves the same on every platform: the camera and lights are still, about 60 dust motes drift slowly
    up through the sunlight, `game:pause` freezes them, and `demo:ping` is answered, also while paused.
    The exported scene brings its camera and lights; the `UnderConstruction` game mode (`src/babylon/classes/UnderConstruction.ts`) adds the dust.
  - The starter scene is `public/samples/under-construction/`: the Unity scene exported with the Babylon Toolkit (`underconstruction.gz.glb`, its script bundle, light probes and color tables).
    `src/config/underConstruction.ts` (the same file in all six) builds its URLs. `VITE_UNDER_CONSTRUCTION_URL`, the address of
    a copy of that folder, replaces the local folder. README.md lists the headers such a host must send.

## Dependencies  _(current-state — replace/merge)_
_Runtime and build dependencies with versions, and why each is here. Nothing new
lands without an entry._

- **BabylonJS** — engine.
- **Babylon Toolkit** — Unity-style script components, scene management, and the content installer
  (`@babylonjs-toolkit/next/contentinstaller`, `workers/bt-content-worker.js`). No new dependency for the installer.
- **@colyseus/sdk** `^0.18.10` — the Colyseus client the toolkit's `ColyseusTransport` uses; loaded only by the
  networked sample (dynamic import, own `colyseus` chunk).
- **@codewrx/discord-game-server** `3.3.0` (dev) — the local game server behind `npm run game-server`; it hosts the
  networked sample's dedicated scene on its built-in Babylon runtime.

---

## How to update this spec

This file is an initial **seed scaffold**. Sections carry a mode tag in their
heading — follow it exactly when writing back:

- **`(current-state — replace/merge)`** — Architecture, Game Systems, Conventions,
  Dependencies. These describe *what is true now*. On the first real content,
  **remove the seed placeholder** and write the actual content. On later features,
  **merge/replace** so the section keeps matching the shipped code — never leave
  stale text, never let it contradict reality.
- **`(append-only log)`** — Decisions. **Append** a new entry (newest last);
  preserve history. To reverse a past decision, add a new entry that supersedes it
  — do not delete the old one.

Add a new Game System as its own subsection under Game Systems. Record every new
dependency (with version + why) under Dependencies as part of the task that
introduces it.

## How this spec stays true (the spec-driven loop)

- **bt-spec (read down):** reads this file, aligns the feature to it, flags
  conflicts, and records a `spec_impact` classification in the feature spec.
- **bt-plan (read down):** treats this file as a required analysis input; the plan
  must conform. For spec-impacting features it appends an explicit
  **`Update SPEC.md`** task so the write-back is tracked.
- **bt-execute (write up):** reads this file before each task, flags any divergence
  from reality, and runs the `Update SPEC.md` task through the same verifier gate
  as every other task — this file is never allowed to silently drift.
