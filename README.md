# Pebble the Penguin

**Phase 3 of 8 · Playable Frostfall Coast practice run**

Choose **New Game**, then **Standard** or **Easy**. Follow the gemstone trail past the plough bots, over the spikes and through the inlet to the chequered flag. Try to collect 200 stones in one attempt. This stretch exercises the core rules. The full three-route level, chase, boss, final animation and sound are still ahead.

![Pebble approaches a Frostbot](docs/evidence/phase3/play.png)

## Play the prebuilt game

Extract the archive. From the directory containing this README, serve the included build with Python 3.

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/ in your browser. Stop the server with Ctrl+C. Opening index.html directly with a file URL can block module loading.

| Action                  | Keyboard           | Standard gamepad    |
| ----------------------- | ------------------ | ------------------- |
| Move and steer in water | Arrows or WASD     | D-pad or left stick |
| Jump                    | Space              | South button        |
| Slide while moving      | Hold Shift         | Hold west button    |
| Dive while airborne     | Press Shift again  | Press west again    |
| Pause                   | Escape or P        | Start               |
| Navigate menus          | Tab, Enter, Escape | D-pad, south, east  |

Touch buttons also support simultaneous presses. The pause screen offers settings, restart and Save & quit. **Continue** uses a safe location and preserves the last saved progress in the same browser profile at the same site and port. Settings persist separately. Read the [run guide](docs/run-systems.md) for scoring, lives and save behavior.

## Develop locally

Use Node.js 24 LTS with npm 11.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. To build and inspect the production version run `npm run build` followed by `npm run preview`. No account or external game service is used.

## Physics lab

Run `npm run lab` after installation. Hold Right from rest for a full loop, or choose Slow entry and release the controls to see Pebble fall away. See the [lab guide](docs/physics.md) for all 14 presets. The separate `lab-dist/` build also works with the Python command above by changing the directory argument. Rebuild it with `npm run build:lab`. The ordinary production bundle excludes the lab.

## Check the project

```sh
npm run check
npx playwright install chromium firefox webkit
npm run test:e2e
```

The browser suite needs Playwright's host libraries. See [Testing](docs/testing.md) for individual checks. Regenerate the committed PNGs with `npm run assets:generate`. To format code and guides run `npm run format`.

## Project guide

- [Design baseline](GAME_DESIGN.md) and [working rules](AGENTS.md) preserve the kit. [Milestones and evidence](DEVELOPMENT_LOG.md) track progress.
- [Architecture](docs/architecture.md) covers scene lifetimes, data and simulation.
- [Level data](docs/level-authoring.md) describes the level header and practice section.
- [Artwork and sound](docs/asset-pipeline.md) covers local files, replacement and the music registry. See [credits](ASSET_LICENSES.md).
- [Private hosting](docs/deployment.md) explains static output and access control.
