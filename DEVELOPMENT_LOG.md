# Development log

## Phase 1 · Foundation complete

Started in a clean project directory. Preserved all three original kit files. This checkpoint ends at the scene and registry smoke tests. The playable physics lab begins in Phase 2.

- [x] 1 · Foundation
- [x] 2 · Physics and lab
- [x] 3 · Core systems
- [ ] 4 · Frostfall Coast
- [ ] 5 · Chase and boss
- [ ] 6 · Art and animation
- [ ] 7 · Audio and presentation
- [ ] 8 · Polish and release verification

### 2026-12-17 · Phase 1 review

The foundation exit gate passed. A local Git repository preserves this checkpoint. No public deployment or external repository was created. The supplied instructions remain unchanged.

- Used Node 24.22.3 and npm 11.19.1. Pinned Phaser 4.3.0, Vite 8.4.4 and TypeScript 6.0.3. TypeScript 6 matches the installed typescript-eslint peer range. Checked Phaser's official Scene API, module exports and bundled pixel art guide.
- Chose an interactive title and panorama to exercise the loader, level metadata, controls and teardown. Preview art is editable and provisional. The title portrait is separate from future movement sprites. No gameplay systems, music, saves or level geometry were added.
- npm ci, typecheck, lint, all 12 unit tests, metadata and eight image checks, production build and local preview passed. npm audit reported zero known vulnerabilities at check time.
- Browser results for the production build were 3/3 in Chromium 160, 3/3 in Firefox 162 and 3/3 in WebKit 27.2. The development server was also exercised in Chromium and Firefox. See docs/evidence for the 1272 × 720 title and panorama and the emulated 390 × 844 and 844 × 390 screens. No physical phones, gamepads, branded Safari or Edge were tested.
- Environment notes. The initial Firefox launch failed on a read-only user namespace. A separate approved Firefox run succeeded. WebKit needed project-local libraries from the signed Debian snapshot. Verified local GLES loading, supplied the libraries to the bundled browser and skipped the system-cache-only preflight in this environment. The actual browser scenarios ran unchanged. Separate output directories resolved an initial trace conflict. Ordinary installations use the documented Playwright setup.
- Fixed exposed edges during the panorama pan, preserved the motion toggle across scene changes and improved its visibility on small screens. Chromium software rendering logged GPU readback warnings during screenshot capture. No gameplay FPS or playtime measurement applies to this scene preview.

### Handoff to Phase 2

Wait for approval to start Phase 2. Begin with the renderer-independent 60 Hz controller, terrain contact math, collision fixtures and developer-only physics lab. Verify both loop success and safe detachment before authoring the playable coast. All later milestones remain open.

## Phase 2 · Physics lab complete

### 2026-12-17 · Review

The Phase 2 gate passed. The developer lab is available with `npm run lab` or by serving the separate `lab-dist/` build. The normal `dist/` still contains the Phase 1 title and panorama. No live deployment or extra playable level was created.

- Added the platform-independent player controller, 60 Hz clock, four motion substeps, signed surface frames, spatial grid, swept circle collisions, moving platforms, basic hazards, water and normalized input. The [physics guide](docs/physics.md) records units, signs, solver limits and 14 presets.
- Recorded with continuous right input from rest on Loop run. Pebble entered the loop on tick 152 at approximately 707 px/s. At tick 173 near the top the speed was 449 px/s. The exit branch was reached on tick 195 at 675 px/s. Reverse traversal followed the four arcs in opposite order. With no input on Slow entry, contact broke on tick 31, the landing occurred on tick 58 and the approach was reached again on tick 67. These are deterministic simulation ticks, independent of display refresh.
- Adjustments during testing included crawling out of a stopped slide under a ceiling, preventing low-grade drift and cancelling downward velocity on a late ledge jump. The moving ferry test accounts for friction while relative landing speed settles and then checks inherited launch velocity. Fourteen development scenarios share the same solver.
- Reinstalled from the existing lockfile with npm ci offline. `npm run check` passed strict type checking, lint, 40 Vitest tests (28 physics and 12 registry), level header and image checks, and the regular production build. `npm run build:lab` passed. All nine generated PNGs reproduced byte for byte.
- Regular Playwright production suite passed 12/12. Lab suite passed 9/9 with TEST_DEV=1 and lab.spec.ts. Chromium 160, Firefox 162 and WebKit 27.2 exercised loop success, reversal, detachment, pause, step, dive, blur and touch layouts. Chromium emulated simultaneous touches and cancellation. Firefox ran separately under the approved launch configuration and WebKit reused the local host libraries described above.
- A separate Chromium check opened the prebuilt lab on localhost, selected all 14 presets, captured a near-inverted contact at −176°, entered water and breached. See docs/evidence/apex.png, detach.png, swim.png, loop-0.png, loop-2.png, lab-overview.png and both lab orientation captures.
- The live render rate varied under headless software rendering. The simulation matched across synthetic 30, 60 and 120 Hz render schedules. No physical controller or mobile device was available. Developer graphics and HUD are provisional. This contact model uses directed tracks with open ends and solid boxes. Full level geometry, production art, run-state rules, mobile settings, audio and a performance audit are still pending.

### Next checkpoint

Stop for review. Phase 3 begins only after the user requests it. Move health, lives, difficulty, enemy interactions, collectibles, checkpoints and safe save/restore into the core run systems. Keep the lab accessible for physics regressions.

## Phase 3 · Core systems

### 2026-12-17 · Playable practice stretch

New Game now opens a short practice section of Frostfall Coast with the shared controller, HUD, pause, settings, save and quit, Continue, game over and results. The section provides a way to play the core rules before the three routes are built. It uses temporary art and remains separate from the developer lab. Nothing was published.

- Added Frostbot, Snowhopper and Aqua Bot with deterministic patrols, warnings, attacks and recovery. Easy gives more warning and reduces reach while keeping player physics identical. Ordinary hits cost one heart and give two seconds of protection. Attacks, one-use hearts, score, flags and extra lives use stable IDs and the [run rules](docs/run-systems.md).
- Standard spends a life and restarts the whole attempt. Easy restores its latest flag snapshot. The reset commits before the defeat banner. Saving keeps the latest safe location, current hearts, elapsed ticks and awards. Incompatible content is rejected. A change to the full map may invalidate practice progress.
- Fixed a flag boundary at exact contact, removed an unsafe water position and covered every declared resume point. Pausing during the defeat banner now freezes that transition. Portrait phone menus use the extra height beneath the scene. Shared movement controls wait for gamepad release after a menu confirmation.
- The locked offline npm install, type check, lint, 76 unit tests, level checks, production build and lab build passed. Validation covers 23 safe locations, 235 stones, three heart pickups, nine bots and two flags. The ten PNGs reproduced byte for byte with the asset generators. Production files total 1,656,038 bytes before HTTP compression including notices. Vite reported 412.37 kB gzip for the engine and 15.84 kB for game JavaScript. These sizes describe the build, not measured network traffic.
- With right held from rest, Standard reached the finish on tick 1536 with 184 stones and Easy on tick 1587 with 183. With timed jumps and slides each finished on tick 1203 with 214 stones, six defeated bots and 22,600 points. Standard had seven lives left. These are simulation runs on this practice layout. A separate Chromium session saved a Standard run, changed viewport, continued and finished with 181 stones in 27 active seconds. See [browser captures](docs/evidence/phase3/).
- The final production Playwright suite passed 27/27 across Chromium, WebKit and Firefox. All nine development lab checks passed across those engines. The first touch run searched for the wrong capitalization of the jump button's accessible name. Correcting that selector and rerunning the complete suite verified both orientations. Firefox initially crashed on tab creation in the sandbox. Running the same tests separately with approved process access worked. WebKit used the project-local host libraries documented in Phase 1.
- Browser emulation does not establish real phone or controller performance. The current touch layout and default gamepad bindings are usable for testing. Remapping, adjustable layouts, full presentation and device verification remain open. Final art, the intro, music, the chase and boss are also pending.

### Handoff to Phase 4

Stop for user review. Next, author and connect Frostfall Express, Glacier Heights and Sapphire Depths within Frostfall Coast. Plan safe anchors for branches and loops, update the content version and test route switches, merging, camera coverage and checkpoint access in both modes.
