# Phase 1 checks

Use Node 24, run `npm ci` and use the browsers matching the pinned Playwright package. Run `npx playwright install chromium firefox webkit` once. On a Linux host lacking system libraries, use Playwright's documented platform setup with the machine owner's permission.

| Command                 | What it checks                                                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| npm run typecheck       | Strict project TypeScript                                                                                 |
| npm run lint            | ESLint with no warnings allowed                                                                           |
| npm test                | Vitest metadata and rejection fixtures                                                                    |
| npm run validate:levels | One registered level, valid header, known IDs, local PNG signatures                                       |
| npm run build           | Production bundles and static assets in dist                                                              |
| npm run check           | All five preceding checks in sequence                                                                     |
| npm run test:e2e        | Starts a localhost production preview on port 4173, tests all three browser engines and stops the preview |

Use `npm run test:e2e -- --project=chromium` to select one engine. Run `TEST_DEV=1 npm run test:e2e` in a POSIX shell for a separate development server on port 5174. Playwright uses dedicated strict ports and bypasses Vite's duplicate-process lock because terminated server processes may stay in the container process table. Stop any process using the selected port first.

The three scenarios cover keyboard and pointer navigation, motion freezing across scene changes, duplicate canvases and buttons, external requests and page errors, touch layout and reduced motion in two orientations, and recovery after deliberately aborting the portrait request. Reusable screenshots are in `docs/evidence`. Fresh captures go to Playwright's output directory. A forced asset failure is isolated from the normal boot check.

Check the title by eye for clipped lettering, readable controls and sharp pixels. Switch to the coast and verify the landscape extends through both edges as it pans. Pause motion, change scenes and resume. Repeat on actual phones before the final release. None of these tests establish collision accuracy, gameplay performance or real mobile hardware compatibility.
