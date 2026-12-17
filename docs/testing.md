# Verification

Use Node 24, run `npm ci` and use the browsers matching the pinned Playwright package. Run `npx playwright install chromium firefox webkit` once. On a Linux host lacking system libraries, use Playwright's documented platform setup with the machine owner's permission.

| Command                 | What it checks                                                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| npm run typecheck       | Strict project TypeScript                                                                                 |
| npm run lint            | ESLint with no warnings allowed                                                                           |
| npm test                | Vitest metadata, physics, run and storage checks                                                          |
| npm run validate:levels | Level header, local PNGs, practice entities, flags and safe points                                        |
| npm run build           | Production bundles and static assets in dist                                                              |
| npm run check           | All five preceding checks in sequence                                                                     |
| npm run test:e2e        | Starts a localhost production preview on port 4173, tests all three browser engines and stops the preview |

Use `npm run test:e2e -- --project=chromium` to select one engine. Run `TEST_DEV=1 npm run test:e2e` in a POSIX shell for a separate development server on port 5174. Playwright uses dedicated strict ports and bypasses Vite's duplicate-process lock because terminated server processes may stay in the container process table. Stop any process using the selected port first.

The three original smoke scenarios cover keyboard and pointer navigation, motion freezing across scene changes, duplicate canvases and buttons, external requests and page errors, touch layout and reduced motion in two orientations, and recovery after deliberately aborting the portrait request. Reusable screenshots are in `docs/evidence`. Fresh captures go to Playwright's output directory. A forced asset failure is isolated from the normal boot check.

Check the title by eye for clipped lettering, readable controls and sharp pixels. Switch to the coast and verify the landscape extends through both edges as it pans. Pause motion, change scenes and resume. Repeat on actual phones before the final release. None of these tests establish collision accuracy, gameplay performance or real mobile hardware compatibility.

## Phase 2 checks

Run `npm run check`, `npm run build:lab` and `npm run test:e2e`. The regular browser suite also verifies that the query string cannot expose lab controls in production. On a POSIX shell run `TEST_DEV=1 npm run test:e2e -- lab.spec.ts --workers=1` to exercise the lab. With PowerShell set `$env:TEST_DEV = "1"` before the command and remove it afterward.

The deterministic suite covers P01 through P07 in `tests/unit/physics.test.ts`. The browser suite uses normal directional input, verifies inverted contact on each traversal, waits for the correct exit branch and checks low-speed detachment followed by landing. Further scenarios check single stepping, auto-pause, diving, touch layouts and Chromium multi-pointer cancellation. No scenario writes controller coordinates to pass the browser test. The slow-entry and loop-jump presets have explicit starting speeds for repeatability. See the [lab guide](physics.md) for manual checks.

## Phase 3 checks

Run `npm run check` for deterministic combat, two-second immunity, life awards, game over, Easy rollback, pauses, interruption, safe land and water anchors, damaged saves, incompatible content, quota errors and successful completion. The run suite includes two traversal strategies per mode. One holds right. The other times jumps at spikes and slides near bots and verifies at least 200 stones via movement alone. Targeted collision tests use isolated contact fixtures.

Run `npm run test:e2e -- run.spec.ts` after building. The five scenarios use real menu actions and cover Standard pause, save, reload and Continue, cancellation and replacement, restart costs, game over and retry, Easy touch rotation, corrupt saves and blocked storage. The tests inspect browser storage for outcomes. The failure cases start with invalid JSON or a browser that refuses access. The developer lab suite remains a separate regression check.

For a manual check, reach the first flag in Easy and note the score. Collect more stones and choose **Restart attempt**. Check the original flag score and full health. Repeat on Standard and verify the first beach, zero stones and a spent life. In both modes try a tab switch while moving and confirm that the timer stays still until Resume. Check real controllers and phones separately before release.
