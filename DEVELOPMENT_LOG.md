# Development log

## 31 December 2026 · Phaser 4 edition (pebble6.3)

- Migrated Classic, World Tour and the lab from Phaser 3.90 to 4.3.0. Matched the existing pixel presentation and preserved the independent 60 Hz controller. The actual browser canvas now exposes the running version and renderer for integration checks.
- Added an isolated Guardian practice option on each world card. Signature moves use the same spatial definitions for warnings, impact and rendering. Six colourways of a SpriteFX burst mark phase breaks and rewards. The original boss sprites have animated wind-up and recoil.
- Extended the gold takeoff strip and tuned ten crossings. The 48 original pearl test routes still work. The same seven offsets collected 311/336 pearls, previously 247/336. This measures the scripted approaches, not human success rates. See [the tuning notes](docs/pebble63.md).
- Added a pearl tracker, two-lamp guidance, a smoother forward camera, contextual move prompts, touch aim feedback and interrupted-input checks. Old pickup indices, storage keys and all 30 music files remain unchanged.
- Verification: 230 unit tests, all twelve act simulations with no falls, all six practice wins through simulated gamepad input, TypeScript, lint, level and art validation, production and portable builds. Chromium, Firefox and WebKit were checked. An outdated five-button title assertion was replaced with checks for all six named actions including Jukebox and rerun. Physical phones, actual gamepads and human playability remain unverified.

## Phase 1 · Foundation complete

Started in a clean project directory. Preserved all three original kit files. This checkpoint ends at the scene and registry smoke tests. The playable physics lab begins in Phase 2.

- [x] 1 · Foundation
- [x] 2 · Physics and lab
- [x] 3 · Core systems
- [x] 4 · Frostfall Coast
- [x] 5 · Chase and boss
- [x] 6 · Art and animation
- [x] 7 · Audio and presentation
- [x] 8 · Polish and release verification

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

## Phase 4 · Frostfall Coast traversal

### 2026-12-18 · One connected coast

Replaced the practice stretch with the coast from the snowy colony to the harbour. Phase 4 ends at the harbour results screen. The chase and Captain Blubber encounter belong to the next phase. The original three kit files remain unchanged. No hosting, public release or service was configured.

- Frostfall Express, Glacier Heights and Sapphire Depths share five forks and five merges. Jump to high shelves, drop through marked grates with Down or take the main line through the bowls and two full rings. Three elevated bonus ledges contain stones and hearts. The two shared flags are at x = 16,600 and 33,600. The last fork closes at 38,500.
- The finish is at x = 45,600. The suggested starting length of 12,000 to 20,000 would take about 33 to 56 seconds at the normal flat cap of 360 px/s. I kept the established physics and used five sections with different choices. The final approach includes a dip and a last bot before the flag. The table reports active simulation time from the first playable tick to harbour entry. These are successful input-driven runs, with no human timing study.

| Strategy | Standard | Easy | Standard stones |
| --- | ---: | ---: | ---: |
| Main line through both loops | 123.47 s | 121.47 s | 519 |
| All five high approaches | 122.47 s | 122.47 s | 422 |
| All five swims | 137.65 s | 137.65 s | 258 |
| Alternate high and low | 130.73 s | 129.52 s | 338 |

- Added timed ice bridges with recovery basins, two lifts, falling icicles, rising grinders and spike arcs. The map has 46 bots and 1,001 pickups. A 41-node connectivity check supplements the movement tests. Per-route safe anchors, ordered flags and content version `coast-p4.1` protect saves. Phase 3 practice saves are incompatible. Preferences survive the change.
- Early water tests caught immediate reattachment to the grate. The controller now ignores the exact support just left for one substep. Tests also found that residual downhill motion after a hit could prevent an uphill restart. The solver applies drive during the unused fraction of the braking substep. A loop reload regression resumes on safe ground and verifies that the same attempt can cross again.
- Terrain strips derive their height from collision surfaces. Added original colony, crystal, waterfall, spire, underwater ruin, ice arch and harbour scenery. The camera stays upright around rings. Sunset blends with position. Screenshot review caught fractional sprite selections on the new stone trails, floating ruin pillars and two competing sun positions. These were corrected before the final captures.
- Chromium development playthroughs used keyboard events based on observed player state. The game performed all movement, contact, awards and finish logic. Easy reached the harbour on tick 7,715. Standard using the Canvas fallback reached tick 7,730 with 385 stones, 42,300 points and eight lives. Both display 2:08. See [screenshots](docs/evidence/phase4/) for the ledges, loop, caves, water, harbour and results.

### Verification and limits

- The original kit files match their ZIP entries byte for byte. The offline locked install, type checking, zero-warning lint, all 90 unit tests, course validation, production build and developer lab build passed. All 11 generated PNGs reproduced exactly. The production directory contains 1,693,073 bytes before compression. Vite reported 412.37 kB gzip for the engine and 21.77 kB for the game JavaScript.
- All 27 production browser checks and all nine developer lab checks passed across Chromium, WebKit and Firefox after reruns. With several software-rendered browsers running simultaneously, two pebble-count waits and a game-over scenario timed out. The new test checks the same counter threshold in the browser on animation frames. Both save and game-over cases passed in each engine when run serially. An earlier Firefox lab check missed the brief exit segment during screenshot encoding. The assertion now watches the same contact ID concurrently with capture. A sandboxed Firefox launch crashed on tab creation. The separate approved process ran the production and lab checks. The first production launch overlapped a closing web server and was restarted on the free port.
- This is a traversal checkpoint. Measured timings are for automated play. First-time players, actual touch devices, physical gamepads and performance on low-end devices remain unverified. The art is provisional. Additional scenery variation, final animations, audio, control customization, accessibility review and real-device testing remain open.

### Handoff to Phase 5

Stop for user review. The next authorized milestone will replace the immediate harbour result with the playable chase and Captain Blubber encounter, add phase-specific safe restore and verify exactly five valid hits in both modes.

## Phase 5 · Chase and Captain Blubber

### 2026-12-19 · Scope and decisions

The coast marker now leads to the frozen pier, a short exchange, the harbour arena and results. The chase preserves player control, with no forced catch or deadline. The same controller and fixed timestep drive the entire level. The heading below the arena names each attack. A turquoise crystal and a shrinking bar mark the opening. Blubber takes one valid strike per opening, escalates after two and four and stops attacking immediately at five. The ending recovers the stones, grants 1,000 points once and clears the run before results. See [the harbour guide](docs/harbour.md).

- Retained the Phase 4 traversal schema and content ID. Chase and arena add validated phase anchors, hit count and spent pier hearts. Continue replays a safe entrance with a fresh attack cycle. Real Phase 4 snapshots generated from the archived code at start and both checkpoints in both modes round-tripped unchanged through the new loader.
- One RunScene keeps the shared boss music playing into the arena. A local 48-second synth score and short impact and breakdown effects ship with editable sources. Settings include master, music and effects volume. The other cues, including level music, remain in Phase 7.
- Initial testing exposed a problem with Easy flight timing. After restoring from rest, the slow shots could meet a well-timed jump at its highest point. Easy now launches earlier and omits two shots. Normalizing the arc height keeps the volley within the screen. Review of the first browser images also led to moving combat text below the playable deck.
- Normal movement, damage, checkpoints and extra-life rules remain in force. Tests that used to stop at immediate results now check entry to the chase. Separate tests continue through victory.

### Timing evidence

Full main-route simulations used ordinary player actions, with no player or enemy state changes by the pilot. Both won in five openings without losing a life. Times below count active simulation ticks at 60 Hz, excluding the five-second opening dialogue and 3.2-second ending. These are automated timings and may differ from a first playthrough.

| Mode | Coast | Chase | Fight | Total | Pebbles | Score |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Standard | 123.47 s | 18.97 s | 48.37 s | 190.80 s | 519 | 57,700 |
| Easy | 121.47 s | 18.97 s | 54.53 s | 194.97 s | 510 | 56,800 |

### Checks

- Locked offline install, TypeScript checks, zero-warning ESLint, all 97 unit tests, level validation, production build and isolated lab build passed. Tests cover the three valid strikes, missed windows, one-hit cooldown, five-hit completion, safe reload, malformed state, consumed health, pause and death rollback. The production build totals 4,027,623 bytes before compression.
- All 30 production Playwright tests passed with one worker per run, ten each in Chromium, WebKit and Firefox. The Firefox sandbox process crashed creating a blank page. The approved separate Firefox process ran the suite on loopback. Tests include tap controls, rotation, audio settings, loading the boss cue and safe Continue. This phase rebuilt the lab and checked its exclusion from production. The separate lab interaction suite was last run in Phase 4.
- Regenerated twelve PNGs and the WAV. All thirteen SHA-256 hashes matched. The 1,152,000-sample loop had no clipped samples. FFmpeg measured a peak of −3.4 dBFS. The headless environment did not provide listening tests on speakers or headphones.
- In separate Chromium development runs, the player continued from real chase-entry saves in each difficulty. Observers read the simulation and dispatched keyboard events. Both runs reached results, with one local music request and one looping source start. The audio clock stayed constant during pause. The fifth hit cleared the save and Title showed no Continue. See [the opening](docs/evidence/phase5/core.png), [volley](docs/evidence/phase5/volley.png), [ending](docs/evidence/phase5/stones.png) and [results](docs/evidence/phase5/results.png).
- A fresh Chromium run at 1060 × 600 in Canvas mode also went from **New Game → Standard** through the full coast, chase, arena and [results](docs/evidence/phase5/standard-results.png) in one session. A keyboard pilot read position and attack state after each tick to choose the next input. It did not write player state or seed storage. The display showed 3:10, 519 pebbles and 57,700 points. Retry restored three hearts, five lives, zero pebbles and zero points. A fresh checkout of the staged source with an offline locked install rebuilt every production and lab file byte for byte.

### Handoff to Phase 6

The Phase 5 chase and five-hit gates passed. The release remains in progress. The next authorized milestone is the art and animation pass. Full audio, intro, input customization, performance profiling, physical gamepad and mobile testing and release verification remain open. All touch checks used browser emulation. No public deployment or sharing took place. The supplied kit documents remain unchanged.

## Phase 6 · Art and animation complete · 2026-12-19

Pebble now has 19 movement clips across 132 frame slots. Some poses intentionally hold across adjacent cells. A separate scarf follows the current collar, swimming direction and speed. Animated robot rows distinguish patrol, warnings, attacks, recovery and breakup. The captain has new warning, attack, exposed and breakdown artwork. The [title](docs/evidence/phase6/title.png), ice, flowers, cavern light, water shafts, sunset and pixel HUD share a common palette. [Pebble in motion](docs/animation.html) provides an offline frame and palette viewer.

- One user-approved Higgsfield concept board cost 0.75 credit. Its prompt and provenance are in [the manifest](ASSET_LICENSES.md). Only a text prompt went to the generator. The build uses locally drawn, editable assets.
- Contact sheet review caught disconnected feet. Revised the leg connections and checked foot, belly and collar placement across the sheet. Browser review led to clearer colony shapes, a darker cavern, varied ice faces, lavender plants and revised robot and penguin expressions.
- Detail defaults to Auto, with manual high, medium and low options saved separately from the run. Motion preferences remain independent. No physics, terrain geometry, campaign rules or save content ID changed.

### Verification

- Locked offline npm install, typecheck, lint, 100 unit tests, level validation, 14 registered image paths, art validation and both builds passed. Regeneration reproduced the artwork, collar offsets and gallery byte for byte. Rebuilding reproduced all files of the tested production and lab builds. Production JS gzip estimates were 29.95 kB for the game and 412.37 kB for the engine. The player PNG is 110.82 kB.
- Production browser tests passed 10/10 each in Chromium, WebKit and Firefox. The isolated Firefox tab crashed on startup inside the sandbox. A separate approved localhost run succeeded outside it. Chromium and WebKit used project-local host libraries. Chromium also passed all three development lab checks, including two-way loop traversal, low-speed detachment and multi-touch cancellation.
- The offline viewer passed Chromium checks for all clip selectors, pause, play, individual frames, mirror, anchors and narrow layout. Reviewed the [gallery](docs/evidence/phase6/gallery.png), [loop](docs/evidence/phase6/loop.png), [underwater](docs/evidence/phase6/swim.png), [sunset](docs/evidence/phase6/sunset.png), [fight](docs/evidence/phase6/core.png), [ending](docs/evidence/phase6/victory.png) and both touch orientations.
- A fresh Standard run from New Game to [results](docs/evidence/phase6/results.png) used Chromium in Canvas mode at 1060 × 600. A keyboard pilot read completed steps and sent movement and attack inputs without setting player state. It crossed high, main and submerged sections and beat the boss in five hits. The game displayed 3:16, 385 pebbles and 43,300 points. This is simulated play time. The music clock held while paused and the chase and arena used one looping source. Victory cleared the save and Retry restored three hearts, five lives, zero stones and zero points.

### Handoff to Phase 7

Phase 6 ends here. Mobile checks used browser emulation. Physical phones and gamepads, sustained performance and final release checks remain open. The next milestone covers the remaining original audio, story intro, settings and control presentation. No public deployment took place. The three supplied kit documents remain unchanged.

## Phase 7 · Audio and presentation complete · 2026-12-20

- Added five instrumental cues to the existing boss score. All six ship as local, editable PCM recordings with a separate [soundtrack player](docs/soundtrack.html). A single music channel spans each route and both harbour stages. Sixteen reusable synthesized effects share an eight-source budget. No new runtime dependencies, external assets or credits were used.
- The four illustrated panels show [the glowing coast](docs/evidence/phase7/coast.png), [the theft](docs/evidence/phase7/theft.png), [the dark island](docs/evidence/phase7/dark.png) and [Pebble setting off](docs/evidence/phase7/scarf.png). The opening lasts 18 active seconds and is compulsory on first viewing. It pauses on interruption. Completing it enables Skip for later New Games. Continue enters play directly.
- [Settings](docs/evidence/phase7/settings.png) now include [keyboard](docs/evidence/phase7/keys.png) and gamepad reassignment, reset, optional toggle slide, boss shake, fullscreen where available and [touch preferences](docs/evidence/phase7/controls.png). Defaults preserve hold-to-slide and the button layout. Occupied bindings swap. Touch players can use a [joystick and reversed layout](docs/evidence/phase7/joystick.png). Boss entrance lines advance on Jump.
- During screenshot review, moved the ship down to keep the hat in frame and brought the stone trail to the intake. Initial audio traces showed an unexpected suspension after a menu click. Capturing blur on the window also caught focus changes on removed buttons. Switched to a window-only listener and added audio clock advancement checks before play and after Resume. The original joystick test pressed beyond the circle's curved edge. Moved its starting point inside the active area and checked movement and release.

### Verification

- Locked offline install, formatting, typecheck, lint, 106 Vitest cases, level and art validation, production and lab builds passed. The production game JS was 88.94 kB (36.23 kB gzip) plus the 412.37 kB gzipped engine. The six uncompressed tracks total about 9.08 MB. A separate regeneration matched each WAV byte for byte. PCM peaks were between 20,001 and 24,191 against a 32,767 limit. The offline player loaded and started all six tracks, toggled Loop and fit a 360-pixel viewport in Chromium.
- All 12 production browser scenarios per engine passed across the runs in Chromium, WebKit and Firefox. The ten existing scenarios per browser ran before the audio blur correction. The two new presentation scenarios per browser passed on the corrected build. The final production files matched that corrected preview byte for byte. Chromium also passed all three development lab checks including multi-pointer cancellation.
- The isolated Firefox tab crashed in the sandbox. An approved localhost run outside it worked. With no sound device the Firefox Web Audio clock stayed at zero, including with the built-in test backend. A temporary workspace-local PulseAudio null sink allowed the unchanged playback assertion to pass. Chromium and WebKit used project-local host libraries. These tests check signal and timing in software. Physical speaker quality, actual touch devices and real controllers remain unverified.
- A fresh Chromium Canvas run at 1060 × 600 watched the opening and played Standard with keyboard events chosen from the previous simulation step. It traversed upper, main and submerged sections, entered the chase and beat all five boss openings. [Results](docs/evidence/phase7/results.png) showed 3:16 of game time, 385 pebbles and 43,300 points. One music source at most and six concurrent effect sources at most were observed. The level theme ran past its first loop. The boss track started once and continued across the arena change. Its context clock stayed at 133.462 seconds while paused and advanced on resume. Victory cleared the run. Retry started with three hearts, five lives and zero score and stones.
- On the title menu a Chromium analyser measured a nonzero music signal, zero after mute, then nonzero after restoring the channel. Browser audio clocks can lag the wall timer under heavy headless load. Story cuts use active elapsed time independently and can reach the next scene before the end of an audio cue on a slow device.

### Handoff to Phase 8

Phase 7 meets the software playback and control-flow gate. The full release is pending final performance profiling, broad regression and playability review, device checks where available and the release checklist. The original kit remains unchanged. Nothing was deployed or published.

## Phase 8 · Local release

### 2026-12-20 · Performance and handoff

- Cached each shoreline decoration against the spatial grid, culled distant signs and stopped refreshing the scene texture on every idle menu frame. Pausing still processes controller navigation and settings. Context loss requests pause. The physics, course, scoring and save schema are unchanged.
- Moved prompts and stats outside the play area on tall phones and added a starry surround. A 768 × 1024 review found that the large swapped joystick ran below the screen. Constrained it to the available height and checked rotation and cancellation. A first ad hoc joystick test still had the directional pad selected. Retesting via the controls menu and the dedicated regression verified the actual joystick.
- Added a standalone HTML build with local music and graphics. Its Chromium offline test exercised the first opening, audio, movement, pickup count, pause, reload and Continue. Use the static build for a stable local origin. The ZIP also includes the isolated lab and all tracked source and guides.
- Two browser runs through the mixed route and five-hit battle finished Standard in 3:16 and Easy in 3:21. Both cleared the save and allowed a clean Retry. The [release record](docs/release.md) includes results, timings, the failed and repeated WebKit image check, screenshots, testing limits and reproduction instructions.
- The initial lint run flagged missing browser global declarations in the profiling script. Added explicit declarations and a Node URL import. The locked install, strict checks, all 106 unit and integration cases, both validators, three builds and three Chromium lab checks passed. The 39 production checks passed across runs. Firefox ran outside the sandbox with a virtual sound device after a sandboxed tab crashed. Hardware controller, real phone, speaker and GPU recovery checks remain unverified.
- Software acceptance is met for a private, one-level build. No known progression blocker remains. No deployment, new external asset, additional paid generation or public release occurred. Keep the project private until rights and target-device checks are complete. All supplied kit documents are unchanged.

## Public game site

Published the production build from `ec11096` to [Pebble the Penguin](https://pebble-astra.wellmap28.chatgpt.site) with public access at the owner's request. The website serves the game and its assets directly. The private GitHub repository retains the source and project history. The live version is a separate static deployment. Updating the game on GitHub requires a fresh build and redeployment to update the site.

## Skipper Bay · Frostfall Coast opening preview

- Replaced the bowl after the first fork with a shallow, two-way lagoon. A held downhill slide or timed dive skims the surface. The uphill flag marks a momentum jump to a new reward ledge. Swimming rejoins the track without a reset. The next loop, later regions, chase and five-hit encounter retain their layouts.
- Added two indexed panoramic backgrounds with individual landmarks, animated water, a wake, flag cues and an added detail on Captain Blubber’s sprite. See [the lagoon](docs/evidence/skim/lagoon.png) and [the boss](docs/evidence/skim/blubber.png). The backdrops are loaded locally and the art generators retain the existing character designs.
- Moved a Snowhopper out of the entrance and retired the spike at the exit. Migrated previous coast saves, remapping five unsafe anchors to earlier ground. New save points stay out of the pool. Tests keep pickup IDs, combat credit, score validation and duplicate rejection intact.
- Verification included `npm run check` with 113 passing tests, 172 safe points, 46 bots, 1,036 pickups, two loops and five forks. The seven new tests cover both modes, both directions, release near the shore, an ordinary swim, a faster dive, the new ledge, the following loop and legacy saves. The lab and portable builds succeeded. The portable HTML passed offline intro, audio, collection, pause and reload checks.
- All 39 production browser checks passed across runs. Chromium and WebKit completed on the first build. Firefox needed a writable isolated browser profile and a working local PulseAudio output for its audio clock. Its 12 other checks passed on the final build and the audio check passed on repeat. The early slide approach was tuned during browser testing. Orientation checks use browser emulation. Physical phones and gamepads remain unverified.
- Next playtest with a new player should check whether the second flag leaves enough time to jump on a small screen. The previous hosted version stays unchanged for comparison.

## Skipper Bay release · Four checkpoints

The two additional flags at 5,800 and 11,180 sit before Skipper Bay and beyond the first loop. All four refill hearts on first crossing. Easy restores the last checkpoint on main ice. Standard keeps the existing full-level reset. Progress diamonds light up when claimed. The post-loop checkpoint has matching markers on each route.

The course accepts the two preceding formats. On the previous live course all 176 resume anchors in both modes loaded, retained their scores and produced reloadable saves. The original flags still map to the same ground at 16,600 and 33,600.

The production check passed with 116 unit tests, 174 safe points, 1,036 pickups and 16 image references. Offline audio, intro, pickups, pause and reload passed. Chromium covered Standard save and resume, the arena, both new flags and touch rotation. An overlapping browser test invocation collided with the test server and trace directory. The isolated rerun passed. Physical device playtesting is still outstanding.

The README play link remains on the existing public Site. Publish only the fresh static build and its notices. Source, internal footage and downloadable archives remain outside the live deployment.

## Frozen Hills grinder and checkpoint retries

Moved the first grinder from x 15,800 to x 15,990. Its full width sits on level ice about 125 px beyond the crest. A single pickup arc covers it and the spikes at x 16,080. Existing pickup IDs and save anchors are unchanged.

Both modes restore the latest flag on death or confirmed restart. Standard spends a life and, after a flag, restores a stock of five when the last one is spent. Before the first flag, exhausting Standard lives still leads to Game Over. The saved reward peak prevents farming extra lives from a replayed stretch.

The production check passed with 120 tests and the offline check passed. Verified 348 previous save locations across both modes through death and reload. Chromium covered the first two flags, the pre-flag Game Over screen, last-life restart and a last-life collision in a 393 × 852 viewport followed by Continue. Jump tests cover both modes at three takeoff distances with clearance above the fully extended grinder. Physical phone testing remains outstanding.

## Mobile joystick and D-pad

New players start with a virtual joystick. Saved touch layouts still apply. The previous four-button row is now an eight-way cross with a neutral centre, drag steering and highlighted directions. The other thumb has separate Jump and Slide buttons. Change layouts from Pause or Settings. The landscape course label now sits between the two hands.

The production check passed with 120 unit tests. The offline opening, music, movement, pause and reload passed. Reviewing phone screenshots exposed overlapping arrows in an early grid. The browser test now checks all four positions at 320 × 568, 768 × 1024, 844 × 390 and 390 × 844. Chromium and WebKit passed all eight targeted checks, including rotation, saved layout and swapped sides. Chromium also exercised simultaneous touches and cancellation. Firefox passed the mobile and swapped joystick tests after an isolated rerun with a stable build. The initial Firefox attempts hit browser sandbox startup and a reload during a rebuild.

Next, check thumb reach, diagonal swimming and safe areas on physical iOS and Android phones. The tests used browser emulation.

## Compact joystick

Reduced the joystick diameter by 25% with an 84 px minimum where space allows. The movement area keeps its original height so Jump and Slide stay in place. The D-pad keeps its original size. Chromium emulation passed both mobile tests, including a 108 px joystick at 390 × 844 and 102 px at 844 × 390 with the 110% setting. Physical thumb reach remains unverified.

## Joystick release recovery

Reproduced a stuck rightward input in Chromium by suppressing pointerup and lostpointercapture. The previously failing browser test now passes. Release events are handled across the window. Touch end and cancellation independently verify whether a steering contact remains, and a fresh primary press can replace a stale pointer. This preserves long uninterrupted holds without timers.

Chromium emulation covered release outside the joystick, steering while Jump is released, release with Jump still held, cancellation, swapping sides, rotation and D-pad switching. The exact interruption on the reported device is unknown. Check multi-touch on physical phones next.

## Frostfall artwork pass

Six Higgsfield generations supplied the artwork for eleven runtime PNGs. The three ordinary enemies now read as a tracked snowplow, a spring rabbit and a piranha. Their original state clocks and collision boxes remain. New item and terrain sheets cover checkpoint flags, stones, warning cues, spike beds, falling ice, grinders, plants, landmarks, the later coastline, title scenery and HUD symbols. The previous panoramas, penguin sprites, captain and craft sheet, logo and music are unchanged.

The packer and indexed inputs are in `scripts/frost-art`. Rebuilding twice produced identical PNGs. The production check passed with 120 unit tests. Five Chromium checks covered the mobile layouts, arena rotation, both early checkpoints and the last-life checkpoint restore. Offline opening, sound, pickup, pause and reload passed. Visual review caught a duplicate sun and stretched clouds, corrected in the final layers. Physical phone testing remains open, particularly hazard readability at speed.

## Harbour Approach grinder

Moved the uphill grinder from 39,410 to 39,690, on flat ice 130 px beyond the crest. The existing arc now guides one jump across the blade and the spikes at 39,780. The level validator rejected the old placement and checks the full width of every grinder base. Both ridge tests clear the fully raised blades at three takeoff distances in Standard and Easy. All 121 unit tests passed and the 174 safe anchor IDs and 1,036 pickup IDs match the previous build. Checked the offline view from the crest with all four flags active.

## World Tour · 22 December 2026

The new brief expands the original scope to six worlds. Restored Phaser 3.90 and retained the Classic controller and save keys, including the later Skipper Bay, four-flag, mobile steering and updated Frostfall artwork commits through c5ed2c6. The site keeps its existing public address. World Tour treats each act as an independent start with five hearts, unlimited retries and two flags. Time trials keep independent records. The paired loops use continuous circular contact to create a side-view coil.

- Built and played the Ribbon Bay slice first. The first browser keyboard pilot cleared the loop and both flags with five hearts and 85 fish. After the alternate path pass, the simulated controller run finished with 91 fish. Added five further world palettes, six synthesized arrangements, new attacks and three shield phases per guardian. Recorded one additional approved Higgsfield generation at 0.75 credit in the manifest.
- All twelve input pilots finished with no falls. The last act covered 23,063 logical pixels. Lower route tests covered both reef networks and the dry harbour channel. An accelerated browser test used controller inputs at normal physics increments to finish the two Frostbite acts and Blackout Crown. See the [selector](docs/evidence/tour/world-map.png), [exposed core](docs/evidence/tour/tuskbreaker.png), [Citadel](docs/evidence/tour/citadel.png) and [final results](docs/evidence/tour/finale.png).
- The full check command passed type checking, lint, 140 tests, Classic level and asset validation and production compilation. Lab and portable builds passed. The standalone Chromium test verified local audio, pickups, pause and reload. A separate offline run played Coral Current.
- Both World Tour browser cases passed in Chromium, WebKit and Firefox. The original Chromium and WebKit suite passed 33 cases on the first run, skipped one Chromium-specific case on WebKit and passed the two remaining WebKit checkpoint cases with one worker. Firefox initially crashed creating a sandboxed page, then passed its two Tour cases outside that sandbox with a temporary PulseAudio sink. The full Classic Firefox suite was not repeated.
- This is a playable release using recurring authored terrain sections and a shared guardian chassis. The device tests are emulations. Two 240-frame samples in headless Chromium Canvas on Coral Current at 848 by 480 averaged 52.2 and 56.2 frames per second. WebGL was visually checked across all six worlds. Sustained 60 FPS, high-refresh displays and physical phone and gamepad feel still need hardware profiling. The fixed simulation runs at 60 steps per game second and caps catch-up at five steps per display frame.
- Public Sites version 9 deployed from static commit 517a918ba350b81bfbdffeb593d8c2579141a4c0. The [field guide](docs/world-tour.md) describes the new controls, art pipeline and save model.

## World Tour coast, pickups and pistol

- Replaced the rectangular waterfall layer in both Frostbite acts with a full-width landscape. Foam, water and cliffs now share a scroll transform. Removed the cropped waterfall tile from Classic. Grounded shore props and ruins and adjusted the supports in the other regions. Reviewed all six starting scenes in the offline build. See [The Cold Front](docs/evidence/tour/cold-front.png) and [checkpoint one](docs/evidence/tour/first-flag.png).
- Each act starts with six ground fish and at most four on upper paths in its first 1,200 pixels. Weapon upgrades start beyond flag one and last seven seconds. One raised shield separates them. Hearts are available only to injured players later in the course. Retained the original slot IDs for version 1 saves.
- Used the two approved Higgsfield images at 0.75 credit each. The new pistol has a steel slide, grip, muzzle flash and recoil. The local gunshot uses a broadband attack, short low burst and mechanical return. It follows the SFX setting. A browser check in Act 2 recorded 89 gunshot buffer starts during held fire and none before the first shot.
- The production check passed all 154 tests, including input playthroughs of all twelve acts, pacing, checkpoint compatibility and synthesized effect checks. Both validators and the production, lab and portable builds passed. The offline test verified the opening, music, pickup count and save reload.
- All 15 targeted production smoke and World Tour browser cases passed across runs. Firefox crashed creating pages in the sandbox and passed on the localhost rerun outside it. A WebKit trace file went missing during teardown when two runs shared a directory. The same check passed in its own output directory. Testing used emulated touch and software audio. Further checks on phone speakers, real touch hardware and gamepads would help tune volume and feel.
- Published the tested static build to the existing public site as version 10.

## World Tour polish · 22 December 2026

- Compared the previous game with the edited scenes in Chromium. Reworked the shared hero atlas and trail, then added the Tour movement profile, camera look, regional environmental animation, eight-way weapon feedback, two aerial impulses and a bounded rear-shot speed bonus. Kept Classic movement rules and retained the existing checkpoint keys and pickup slots. The wave and refraction effects use the same pixel compositor in both renderers.
- Added 16 optional high routes across 12 acts. Each target opens a pearl chamber, orbiting platform, collapsing deck and boosted exit. Existing middle and lower paths remain. Combo rewards, telegraphs, environmental sounds, six arranged tracks, Floe Display lettering, checkpoint markers and results cards round out the pass. Existing world and pistol art was retained. No new paid generation.
- Fixed two issues spotted in screenshots. The results summary now has four score columns. Surface weather and floating ice now draw behind opaque cave walls. See [the loop](docs/evidence/tour/loop.png), [pearl room](docs/evidence/tour/vault.png), [revised cave](docs/evidence/tour/reef.png), [guardian arrival](docs/evidence/tour/guardian.png), [final core](docs/evidence/tour/core.png) and [clear screen](docs/evidence/tour/results.png).
- Ran npm run check, the lab and portable builds and npm run test:portable. The production checks verified all twelve audio loops and 144 hero poses in 22 clips. The final unit suite passed 182 tests after expanding the high route checks to include all 16 sites. Rechecked types and lint on the expanded suite. Regular inputs finished all acts, beat all six guardians, reached every gallery pearl and returned from every lower channel. An accelerated Chromium playthrough with virtual gamepad input also cleared all twelve acts with zero falls. This covers selected input sequences, with separate tests for checkpoint rollback and slow loop failure.
- The first production Chromium run passed 19 of 20 tests. The Classic last-life checkpoint test timed out at 34% while other browser work was running. It passed unchanged in isolation on the final build. WebKit and Firefox each passed all five smoke and Tour cases. Firefox ran outside the sandbox due to the prior page-creation failure. Checked emulated touch layouts at 390 × 844 and 844 × 390. The portable smoke check verified music, pickup collection, pause and reload.
- For a separate offline performance sample, recorded actual 512 × 290 game layer draws on the 424 × 240 canvas in headless Chromium, WebGL disabled, 848 × 480 viewport. Ran right while firing in each Act 1 for 4.1 seconds after a 1.1 second warm-up. All six regional WAVs started and no network requests or script errors occurred. The observed averages in map order were 60.1, 60.0, 58.7, 60.1, 58.1 and 59.1 FPS. The 95th percentile frame intervals ranged from 20.9 to 24.5 ms. Short desktop samples cannot establish a locked frame rate. Longer runs on lower-powered phones, real controllers, hardware WebGL, speaker balance and human difficulty review remain useful before any commercial release.
- The final five Chromium Canvas smoke and Tour cases passed. Published version 11 to the existing public site. During rollout some file requests temporarily returned the index document. Three complete rechecks matched all 38 deployed files byte for byte, including serial, concurrent and cache-revalidation requests with normal TLS verification. The bundled test browser lacked trust for the local proxy certificate, so its separate anonymous gameplay check used a temporary browser context with certificate errors ignored. It loaded Ribbon Bay and its music, collected three fish, fired [backwards](docs/evidence/tour/backshot.png), paused and resumed without page errors. No game security settings were changed.

## Pistol and effects balance · 24 December 2026

- Replaced the synthesized shot with a Desert Eagle-style Sound sample. Removed the lead-in and tapered the tail for rapid fire. Vite inlines the 336 ms mono WAV, so the first shot needs no network request. The existing fire rate, slight pitch variation, recoil and gameplay are unchanged.
- Reduced the shared effects gain by half (−6.02 dB) in Classic and World Tour. Music levels, volume controls and saved preferences are unchanged. Both channels now start at zero before ramping up to the requested levels.
- The production check passed 183 unit tests, including a new regression for the overlapping tails of 12 shots per second. Level and art validators, the portable build and its offline smoke check passed. Four Chromium cases passed, covering Classic audio settings, intro playback, Tour saves and touch. A separate offline browser check observed eight shots using one cached sample. At the 75% defaults the music gain was 0.405 and effects gain was 0.2025. Muting effects stopped shot playback without changing music gain.
- Published version 12. All 38 public files matched the build with normal certificate verification. A separate headless Chromium check used a temporary context with proxy certificate errors ignored and confirmed the same eight-shot, gain, mute and resume behaviour on the live page. Physical speaker and headphone balance remains subjective.

## Boss portraits and regional routes

- Generated seven four-pose sheets and seven panoramas through Higgsfield. The observed balance changed from 187.87 to 173.87 credits. The checked-in packer needs local originals only for regeneration.
- Updated the selector, introduction, chase, fights, regional props and both approaches per world. The terrain, attacks, controls, audio, saves and hitboxes stay the same.
- Captured [the six arenas](docs/evidence/tour/bosses.png) using an accelerated Chromium controller run from Act 1 through Act 12. All six bosses reached zero health. [Blubber](docs/evidence/tour/blubber.png) appears in Classic on an emulated landscape phone.
- TypeScript, ESLint, level checks, native art checks including 28 unique poses, Vite and portable builds passed. The offline browser check covered intro, music, pickups, pause and reload. Of 183 unit tests, 170 passed in the initial run. The 13 timeouts passed with longer time limits and identical assertions. No changes to repository timeouts. Touch checks use browser emulation. Physical devices remain unverified.
- Four targeted Chromium checks passed across runs. The harbour settings test exceeded its first 60-second deadline while tracing. It passed in 35.5 seconds with tracing off and an extended deadline. The other checks covered story playback, tour saves, time trials and phone orientation.

## World Tour movement, guardians and soundtrack

- A stationary player holding fire at the arena entrance previously earned S in six out of six boss acts under the same approach inputs. Regression tests now find all six guardians at full health after that strategy. Players practise each regional move on an optional express route and use it to release the guard at a new position in each phase. Bosses still draw from a shared set of attack patterns.
- Rear recoil rewards sliding, shots ahead cost speed on fast ground runs, enemy rebounds restore an air boost and stationary slide charging is disabled. A clean, fast run with varied movement earns S. Checkpoints retain the new counters. Earlier saves and personal bests remain valid, including times set on the shorter maps.
- Added Scarlet Scarf, six original Sound stage tracks, six faster battle arrangements of the earlier themes and the 15-track [Jukebox](docs/evidence/tour/jukebox.png). The audio engine retains up to four decoded songs. [Audio guide](docs/audio.md) and [field guide](docs/world-tour.md) cover the new content.
- Passed 190 unit tests, type checks, lint, level and art validation, production and portable builds. The offline Chromium check passed intro, music, pickups, pause and reload. An accelerated Chromium run with simulated gamepad inputs completed all twelve acts and defeated all [six guardians](docs/evidence/tour/bosses.png). The browser decoded and played all 15 Jukebox tracks on desktop. The three Chromium Tour tests passed, covering saves, trial isolation, portrait and landscape input, and the Jukebox. Checked the updated phone layout with simulated touch.
- Physical device performance, controller feel and human difficulty still need playtesting. Check how often first-time players recognise the phase reset, especially the moving flag and downward shot.

## World Tour platforming and Act 2 music

- Reworked all twelve acts around four hand-authored crossings each. The [crossing gallery](docs/evidence/tour/crossings.png) shows one from each world. A gold jump rail leads to a high pearl, and missing a jump leaves a climbable lower route. The [field guide](docs/world-tour.md) covers the machines, two-lamp bridges, swimming and scoring. Arena entry restores hearts and keeps the damage history.
- Preserved the original order of pickup, enemy and feature IDs in all twelve maps. Existing records and checkpoint saves remain readable. Earlier times may have been set on shorter versions. Earlier records start at zero high pearls.
- Six new [Act 2 arrangements](docs/audio.md) use the existing regional recordings. SHA-256 comparisons matched all 24 pre-existing music files. The six new loops measured within 0.4 dB of their sources after decoding and mono downmix. All 21 looping themes played in the Chromium Jukebox check.
- Passed TypeScript, ESLint, Prettier on changed TypeScript and CSS, all 219 unit tests, art and level validation, production build and portable build. The offline Chromium check covered the intro, music, pickups, pause and reload. The Tour tests include complete runs after each of the 24 saved flags, as well as individual running starts for all 48 high pearls. Two lamps at Blast Doors and Dark Matter needed to move beside their decks for a clean shot during ascent.
- An accelerated Chromium run with simulated gamepad inputs reached the results screen in all twelve acts and defeated all six guardians without a fall. Separate simulation runs taking the lower channels also reached all twelve finishes. No player positions or health were changed during the complete runs. The individual pearl tests start at the relevant approach.
- The three World Tour browser tests passed on Chromium, Firefox and WebKit. They cover save and resume, trial separation, touch in both orientations, and Jukebox navigation. The first Firefox launch failed on the sandbox's read-only process configuration. A permitted rerun succeeded. WebKit required an isolated runtime directory and software rendering after its initial process crashes.
- The 50/35/15 split guides design. Actual time varies with the route. Physical controller feel, human difficulty and device performance remain unmeasured. In particular, watch whether new players discover the gold takeoff and second lamp on their first attempt.
