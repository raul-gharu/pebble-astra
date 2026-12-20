# Frostfall Coast release record

Phase 8 of 8 · 20 December 2026

## End-to-end play

Two Chromium runs went from New Game through the first opening, all five forks, the chase, boss, results and Retry. They used a 1060 × 600 viewport and Phaser’s Canvas renderer. A development browser harness observed the simulation after each normal step to choose keyboard presses and releases. It did not assign player state, advance time, award hits or skip the opening. The route crossed the high shelves, main track and two underwater sections. These are automated playthroughs. A first-time human player may take longer.

| Mode     | Coast to chase | Final clock | Stones |  Score | Results                                         |
| -------- | -------------: | ----------: | -----: | -----: | ----------------------------------------------- |
| Standard |       128.83 s |        3:16 |    385 | 43,300 | [Standard finish](evidence/phase8/standard.png) |
| Easy     |       128.58 s |        3:21 |    382 | 43,000 | [Easy finish](evidence/phase8/easy.png)         |

The coast times use simulation ticks at 60 Hz. The game clock excludes the opening and pauses. Both runs entered the arena on the same boss music source as the chase, stopped the audio clock while paused, defeated Captain Blubber in five hits, cleared Continue and started Retry at zero points and stones. Standard restored three hearts and five lives. Easy restored five hearts and unlimited lives.

[Coast](evidence/phase8/coast.png) · [Loop](evidence/phase8/loop.png) · [Swim](evidence/phase8/swim.png) · [Core opening](evidence/phase8/core.png) · [Stones recovered](evidence/phase8/stones.png)

## Design checklist

The IDs follow section 16 of the supplied design. Full verification commands and manual device checks are in the [test guide](testing.md).

| Checks  | Evidence                                                                                                                                                                                                                                                                                                                                             |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P01–P03 | Physics tests cover gradual propulsion, friction, reversal, conserved slope momentum, seams, takeoff, full loops, jump-off, reverse and low-speed separation. The separate [lab](physics.md) uses the same solver.                                                                                                                                   |
| P04–P06 | Sweeps, restricted headroom, moving platforms, jump windows, dive edges, water entry and exit, steering and launch have deterministic tests. The route tests exercise repeated transitions.                                                                                                                                                          |
| P07     | Four seconds of identical input delivered at 30, 60 and 120 Hz reach identical positions on tick 240. A ten-second stall advances at most five more ticks. Seeded stress inputs check finite state on the lab courses.                                                                                                                               |
| G01–G04 | Run and harbour tests exercise attacks, contact damage, immunity, health caps, lives, multiple 100-stone awards, duplicate IDs, checkpoint healing, Easy rollback, Standard reset and game over.                                                                                                                                                     |
| L01–L02 | The validator checked 41 connected nodes, five forks, two loops, 46 bots, 1,001 pickups and 176 safe locations. The movement tests complete main, high, underwater and mixed routes in both modes. Measured mixed traversal falls inside the two-to-three-minute goal.                                                                               |
| B01–B02 | Harbour tests wait through the chase, exercise each attack, miss openings, reject invalid contacts, save after hits, verify one valid hit per window and check the single final reward. Both browser runs reached results.                                                                                                                           |
| U01–U03 | Browser checks cover the 18-second first intro and replay Skip, menus, focus loss, input remapping, pause, rotation, a simulated disconnect and audio settings. The pause test sends a context-loss event. Actual GPU reset recovery needs hardware testing.                                                                                         |
| S01–S02 | Tests cover safe loop and harbour restoration, healing and rewards, life loss, damaged or inaccessible storage, settings, intro flag and cleared terminal runs. Continue uses a recent safe position. There is no online profile or permanent high score.                                                                                            |
| A01–A02 | The art validator checked 132 poses, 19 clips, anchors and sprite cells. Six original PCM cues passed format, signal and endpoint checks. The project includes the [animation viewer](animation.html), [music player](soundtrack.html) and [provenance record](../ASSET_LICENSES.md). Listening and rights review are separate from software checks. |
| T01–T03 | Browser results, mobile captures and local measurements follow.                                                                                                                                                                                                                                                                                      |
| D01     | The [README](../README.md) links to the architecture, level authoring, physics, asset, sound and private hosting guides. The lab is excluded from ordinary play. The private build has no account, analytics, service worker or deployment step.                                                                                                     |

## Screen review

The tall phone layout places stats and prompts above the game and the course label and controls below it. The widest joystick originally extended 46 pixels past a 768 × 1024 tablet. Its maximum size now accounts for viewport height and bottom safe area. The regression checks the whole control after rotation at four viewport sizes. The phone and tablet captures are browser emulation.

[Small title](evidence/phase8/compact.png) · [Portrait arena](evidence/phase8/arena-portrait.png) · [Landscape arena](evidence/phase8/arena-landscape.png) · [Reversed joystick](evidence/phase8/stick-390.png) · [Tablet](evidence/phase8/stick-768.png)

## Software checks

- Locked install with Node 24.22.3. Strict type checking, ESLint, 106 Vitest cases, level and art validators and production, lab and portable builds passed. The delivered HTML opened in offline Chromium, played the opening and level cues, collected ten stones and restored all ten after reloading. No web requests or console errors were detected during that check.
- All 13 production scenarios per engine passed across runs in Chromium, Firefox and WebKit. The original 12 cases ran against the local Vite preview. The only failure in the first pass was the five-second assertion in WebKit after an intentionally blocked image. The page was still showing the loading message under concurrent load. Three unchanged repeats on the final static build passed, including reload and title recovery. A further run against the original Vite preview setup also passed without changing the timeout. The extra tablet regression passed in all three engines against the final CSS. Game JavaScript was byte-identical across the CSS adjustment. Three additional Chromium development lab scenarios passed.
- Firefox initially crashed while creating a tab inside the sandbox. It ran in the local verification environment with a temporary PulseAudio null sink. The sink advances a real Web Audio clock but produces no audible sound. No physical phones, controller, speakers, hardware GPU recovery, branded Safari or Edge were verified. Emulation cannot establish battery use, touch latency, physical safe areas or sustained device performance.

## Local performance sample

Headless Chromium 160.0.8195.19 on Linux used the Canvas fallback at 1060 × 600. The cloud host reported Intel Xeon Platinum 8573C, a two-CPU quota and an 8 GiB memory limit. Each fresh browser continued an earned Easy save near the first loop and held Right for approximately six seconds. FPS comes from browser animation callbacks. The two script columns report total Chromium scripting time over the moving sample and over a separate two-second pause. These short runs measure local behavior. They cannot rank hardware or establish an improvement in active frame rate.

| Build and detail | Menu (ms) |   FPS | Median (ms) | p95 (ms) | p99 (ms) | Frames over 34 ms | Moving script (ms) | Pause script (ms) |
| ---------------- | --------: | ----: | ----------: | -------: | -------: | ----------------: | -----------------: | ----------------: |
| Phase 7 Auto     |       314 | 58.67 |        16.7 |     16.8 |     16.8 |                 2 |                710 |               158 |
| Phase 8 Auto     |       409 | 57.84 |        16.7 |     16.8 |     50.0 |                 4 |                795 |                51 |
| Phase 8 High     |       359 | 59.67 |        16.7 |     16.7 |     16.8 |                 1 |                602 |                40 |
| Phase 8 Low      |       467 | 60.00 |        16.7 |     16.7 |     16.8 |                 0 |                540 |                31 |

Auto reached the first menu after 19 local resources totaling 1,995,024 decoded body bytes. This excludes the later on-demand music. The standalone file loads all six cues up front and is about 14.2 MB. The Auto sample showed more long frames than the baseline, despite less paused work. Low is a useful option on slower devices.

In the release Auto run, the title had one document, 146 nodes, 128 event listeners and one canvas after 2, 7 and 12 restart and Continue cycles. After forced collection the JavaScript heap measured 7.25, 7.59 and 7.74 MB respectively. This modest increase was close to the baseline change from 7.28 to 7.74 MB. The test found no accumulating canvases or listeners. It cannot rule out long-session memory growth.

## Scope

The single-level game meets the software release criteria for local play. No progression blocker is known. The title, illustrations and music have no independent legal clearance. See the [licence record](../ASSET_LICENSES.md) before any wider use. The packaged game runs privately without an account or a paid service.
