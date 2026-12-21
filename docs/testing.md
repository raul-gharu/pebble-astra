# Verification

Use Node 24, run `npm ci` and use the browsers matching the pinned Playwright package. Run `npx playwright install chromium firefox webkit` once. On a Linux host lacking system libraries, use Playwright's documented platform setup with the machine owner's permission.

| Command                 | What it checks                                                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| npm run typecheck       | Strict project TypeScript                                                                                 |
| npm run lint            | ESLint with no warnings allowed                                                                           |
| npm test                | Vitest metadata, physics, run and storage checks                                                          |
| npm run validate:levels | Level header, local PNGs, course entities, flags and safe points                                          |
| npm run validate:art    | Sprite sheet dimensions, painted cells, pixel edges, clip ranges, feet and scarf positions                |
| npm run build           | Production bundles and static assets in dist                                                              |
| npm run check           | All six preceding checks in sequence                                                                      |
| npm run test:e2e        | Starts a localhost production preview on port 4173, tests all three browser engines and stops the preview |

Use `npm run test:e2e -- --project=chromium` to select one engine. Run `TEST_DEV=1 npm run test:e2e` in a POSIX shell for a separate development server on port 5174. Playwright uses dedicated strict ports and bypasses Vite's duplicate-process lock because terminated server processes may stay in the container process table. Stop any process using the selected port first.

The three original smoke scenarios cover keyboard and pointer navigation, motion freezing across scene changes, duplicate canvases and buttons, external requests and page errors, touch layout and reduced motion in two orientations, and recovery after deliberately aborting the portrait request. Reusable screenshots are in `docs/evidence`. Fresh captures go to Playwright's output directory. A forced asset failure is isolated from the normal boot check.

Check the title by eye for clipped lettering, readable controls and sharp pixels. Switch to the coast and verify the landscape extends through both edges as it pans. Pause motion, change scenes and resume. Repeat on actual phones before the final release. None of these tests establish collision accuracy, gameplay performance or real mobile hardware compatibility.

## Phase 2 checks

Run `npm run check`, `npm run build:lab` and `npm run test:e2e`. The regular browser suite also verifies that the query string cannot expose lab controls in production. On a POSIX shell run `TEST_DEV=1 npm run test:e2e -- lab.spec.ts --workers=1` to exercise the lab. With PowerShell set `$env:TEST_DEV = "1"` before the command and remove it afterward.

The deterministic suite covers P01 through P07 in `tests/unit/physics.test.ts`. The browser suite uses normal directional input, verifies inverted contact on each traversal, waits for the correct exit branch and checks low-speed detachment followed by landing. Further scenarios check single stepping, auto-pause, diving, touch layouts and Chromium multi-pointer cancellation. No scenario writes controller coordinates to pass the browser test. The slow-entry and loop-jump presets have explicit starting speeds for repeatability. See the [lab guide](physics.md) for manual checks.

## Phase 3 checks

Run `npm run check` for deterministic combat, two-second immunity, life awards, game over, Easy rollback, pauses, interruption, safe land and water anchors, damaged saves, incompatible content, quota errors and successful completion. The original practice course has been superseded. Run-state tests now use timed inputs on the full main and lower routes and still verify life awards and completion. Targeted collision tests use isolated contact fixtures.

Run `npm run test:e2e -- run.spec.ts` after building. The five scenarios use real menu actions and cover Standard pause, save, reload and Continue, cancellation and replacement, restart costs, game over and retry, Easy touch rotation, corrupt saves and blocked storage. The tests inspect browser storage for outcomes. The failure cases start with invalid JSON or a browser that refuses access. The developer lab suite remains a separate regression check.

For a manual check, reach the first flag in Easy and note the score. Collect more stones and choose **Restart attempt**. Check the original flag score and full health. Repeat on Standard and verify the first beach, zero stones and a spent life. In both modes try a tab switch while moving and confirm that the timer stays still until Resume. Check real controllers and phones separately before release.

## Phase 4 traversal

Run `npm test -- --reporter=verbose` for the input-based traversal suite. The pilot in `tests/unit/traverse.ts` observes position, supports and nearby hazards to choose ordinary actions. It never assigns a position or grants hearts. In each mode the ten combined runs cover the main path, five elevated stretches, five swims, alternating choices and the bonus ledges. Assertions check all four flags, harbour completion with no life lost, camera clearance, save consistency at six-second intervals and the two-to-three-minute target. The elevated and water strategies must finish without contacting an inverted loop. The main strategy must invert on both rings. The timing figures are measured from simulation ticks. A first-time human player may take longer.

Check these features by hand as well.

1. At the first rise, jump onto the upper shelf. Miss the next jump on purpose and confirm a recoverable landing. Use the next turquoise grate to drop into water with Down.
2. Stay on the main road in Frozen Hills. Run downhill without braking. Check the full circle, upright camera, loop exit and the first shared flag. Save on either side of the loop, then Continue and check progress and the safe ground location.
3. Wait for a bridge to crack and fall. Verify the basin below and the bridge returning. Watch the icicle tell and the machinery warning, then try jumping over each.
4. Use a high or low bypass on Glacial Ridge. Verify the second shared flag and the last merge. Return toward the ridge from the harbour to check that the sunset follows position.
5. Cross the marker and check that the chase begins automatically. Continue with the harbour checks below.

For limited CPU environments use `npm run test:e2e -- --workers=1`. Running several software-rendered browsers concurrently can delay screenshots and Playwright assertions. Run lab and production checks separately.

## Phase 5 harbour checks

Run `npm test -- tests/unit/harbour.test.ts` or the complete unit suite. The input pilot takes each difficulty from New Game through the main line, jumps over pier hazards, waits on the left ledge during attacks and slides on the turquoise signal. A separate pilot tests a running jump, dive and missed attack from the same safely saved arena entry. Unit fixtures also exercise invalid contact vectors, life loss, consumed hearts and broken snapshots.

1. Cross the last flag and reach the pier with music enabled. Stop there for 35 seconds, then continue. Verify the captain stays ahead, with no timeout or catch requirement.
2. Save during a snowball flight, reload, then Continue. Expect the same totals at the safe pier start. Collecting a used heart again must be impossible.
3. Reach the arena. Verify that the same boss loop continues through dialogue. Pause, change audio levels and resume. Check one looping source, no playhead advance while paused and no duplicate on resume.
4. Take a ledge for the sweep. Wait through an entire opening without attacking. Check the next warning, avoid the marked snowballs and jump the shockwaves. Try standing in the opening, then attack the lit core. Check one hit per opening.
5. Reload after four hits. Check health and totals. Strike once, observe the breakdown, recovered stones and 1,000 points. Verify the run clears immediately, results show all totals and Title has no Continue. Retry should begin a clean run.
6. Lose the final heart in the arena. Check rollback to the second flag in Easy and a spent life with a coast reset in Standard. Repeat after saving mid-fight.

`tests/e2e/harbour.spec.ts` earns an Easy arena save via input in Node and loads it through the normal browser Continue command. It checks boss asset delivery, touch rotation, pause, mute and persistence. Emulated [portrait](evidence/phase5/arena-portrait.png) and [landscape](evidence/phase5/arena-landscape.png) captures come from Chromium. A physical device check remains necessary.

## Phase 6 · Visual review (A01)

1. Run `npm run assets:generate` and `npm run validate:art`. Confirm a second generation leaves the files unchanged. The validator checks every player cell for padding, connected scarf coordinates and expected foot or belly baselines where applicable. It checks occupied cells, dimensions and hard alpha edges on the other new sheets.
2. Open [the gallery](animation.html) without a server. Check both directions and frame selection. Turn on Anchors. Compare the marked collar with the scarf in play. The loose ends and rotation are drawn in the game.
3. Run from the [fork](evidence/phase6/fork.png) onto the [upper shelf](evidence/phase6/slide.png). Check the foot line, slide and robot poses. Compare [loop](evidence/phase6/loop.png), [cavern](evidence/phase6/cavern.png) and [swimming](evidence/phase6/swim.png) silhouettes. Verify hazards remain legible at low detail and with reduced motion.
4. Watch the [chase](evidence/phase6/chase.png), [core](evidence/phase6/core.png) and [victory](evidence/phase6/victory.png). Check HUD and controls in [portrait](evidence/phase6/arena-portrait.png) and [landscape](evidence/phase6/arena-landscape.png). Cycle Detail, reload and verify the selected mode. Browser tests exercise the controls and accessible health label. Visual comparisons are manual.

`tests/unit/art.test.ts` checks pose transitions, matching run state with reduced motion on and off over 2,100 steps, and automatic and manual detail changes. Performance profiling and physical input checks are separate release tasks.

## Phase 7 · Opening, input and music

Run `npm run check` and `npm run test:e2e` as above. To focus on presentation use `npm run test:e2e -- tests/e2e/presentation.spec.ts --workers=1`. A real or virtual audio output is needed for progression of the Web Audio clock. On headless Linux with no sound card, provide a PulseAudio null sink to Firefox. The test still checks real decoding, source starts, playback time and pause behavior. Listening quality and physical speaker output require a separate check.

- The unit suite checks storage fallback, binding swaps, deadzone, digital opposition, slide toggle edges, effect buffers, cooldowns, the eight-source limit and boss dialogue advance.
- Browser cases run the opening at ordinary speed. They verify the first Skip button is absent, blur freezes both the displayed timeline and audio clock, Resume continues the same song, the flag survives reload and a later New Game offers Skip. Continue is tested separately with an unfinished run.
- A browser test uses a synthetic standard gamepad and pointer events to verify reassigning controls, reset, joystick movement, release, disconnect and pause. The mobile steering test checks the arrow positions across four viewports, drags through diagonals and neutral, collects a pebble, switches layouts and checks persistence after reload. Chromium also covers simultaneous movement and action touches with cancellation. The swapped joystick test checks rotation at the largest size. Check each mode with physical controllers and phones before release.
- Open [the player](soundtrack.html), try each row, then listen across all three loop boundaries. In the game, follow a submerged route, move onto the pier, pause during the arena, resume and finish. Verify there is no new music source at the transition from chase to arena. Check the boss impact, breakdown and ending separately from the results cue.

## Phase 8 · Release verification

See the [release record](release.md) for measured results and limitations. Rebuild the ordinary, lab and portable editions separately. After installing Playwright and its browsers, run the following from the project root.

```sh
npm run check
npm run build:lab
npm run build:portable
npm run test:e2e
TEST_DEV=1 npm run test:e2e -- tests/e2e/lab.spec.ts --project=chromium --workers=1
npm run test:portable
```

The portable test opens the actual HTML over a file URL in an offline Chromium context. It checks for unexpected web requests, console errors, decoded opening and level music, movement, stone collection and Continue after a reload. Pass a filename after `--` to check another copy.

To profile a fresh production build, run the local server from [Private hosting](deployment.md). From another terminal run `npm run profile -- http://127.0.0.1:4173/ auto`. Repeat with `low` or `high` after allowing the machine to idle. The script uses an Easy save earned from ordinary movement and restores at land-8230. It holds Right for six seconds, records animation frame intervals and Chromium script time, then samples two seconds of pause. Each of 12 cycles enters Continue, confirms a restart, pauses and saves back to the title. The script samples DOM counts and JavaScript heap after forced collection on cycles 2, 7 and 12. Frame callbacks are a timing proxy. The counters exclude GPU memory and do not prove that no leak is possible.

Before wider use, repeat on real iOS Safari and Android Chrome. Test notches, toolbar changes, backgrounding mid-touch, cancelling a two-finger jump, swapping joystick sides, rotating at the harbour and resuming after a call. Check remapping and disconnection with a physical standard controller. Listen to the loop boundaries and effects on speakers and headphones.
