# Pebble the Penguin

**Phase 4 of 8 · Frostfall Coast**

Choose **New Game**, then **Standard** or **Easy**. Reach the harbour at sunset. All three routes share a start, two checkpoint flags and the finish. This build ends at the harbour. The chase, boss, final artwork and audio are scheduled for later phases.

![Pebble runs up the first ice loop](docs/evidence/phase4/loop.png)

## Pick your route

- **Frostfall Express** follows the main ice track. Keep running downhill to carry enough speed for the loops. If you lose momentum, jump across the base or use another route on the next approach.
- **Glacier Heights** starts above the blue bridges. Jump onto the first shelf and jump again near each edge. Missing a jump drops you onto the main line. Look for violet ledges with extra stones and hearts.
- **Sapphire Depths** starts at the turquoise grates with downward arrows. Hold Down while crossing one to drop through. Steer below the charging Aqua Bots, then swim up the far bank. You have unlimited air.

There are five chances to change routes. Each time the paths come back together you can choose again at the next fork. Follow the arcs of stones over spikes. A yellow warning sign marks a threat, and the cracks on an ice bridge tell you when to jump.

**Save compatibility** · A Phase 3 practice run belongs to the previous map and cannot continue on this layout. Start a new run. Preferences are stored separately and still work on the same site.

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
- [Level data](docs/level-authoring.md) describes the map, branches, hazards and save anchors.
- [Artwork and sound](docs/asset-pipeline.md) covers local files, replacement and the music registry. See [credits](ASSET_LICENSES.md).
- [Private hosting](docs/deployment.md) explains static output and access control.
