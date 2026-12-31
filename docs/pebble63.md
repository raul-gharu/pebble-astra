# Pebble 6.3 | Phaser 4 edition

This is a new build of the existing game. It uses the original artwork, sound recordings, audio logic and saves. It does not migrate progress between different website addresses. A private preview and the GitHub Pages site use separate browser storage.

## Run locally

Use Node 24, then `npm ci` and `npm run dev`. The browser canvas reports the loaded Phaser version and renderer as `data-phaser` and `data-renderer`. The production bundle uses Phaser 4.3.0 with automatic WebGL/Canvas selection, a 424 × 240 logical surface and nearest-neighbour artwork. The 60 Hz movement controller remains independent of rendering. Phaser's sound manager remains off because the game already owns its Web Audio graph.

## Quality checks

- Run `npm run check` for types, lint, unit tests, level and artwork checks and the browser build. Use `npm run test:e2e` with Playwright browsers installed, then `npm run build:portable` and `npm run test:portable`.
- Run `npm run balance` for all twelve acts and the takeoff sweep, or `npm run balance -- --jumps` for the sweep alone. A plus is a successful collection. Numbers on misses are approximate nearest offsets from the reference reward position, not success scores.
- The script replays 48 isolated approaches seven times each, varying the first jump by up to three simulation ticks in either direction. It runs the actual controller, not a second movement model. The full-act pilot targets the finish rather than pearls. The duel pilot recognises the new warnings. Neither represents a real player's ability.

| Change in first jump (ticks) | -3 | -2 | -1 | 0 | +1 | +2 | +3 | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Before, d4b7bbb | 29 | 31 | 33 | 48 | 42 | 33 | 31 | 247/336 |
| Phaser 4 edition | 41 | 45 | 46 | 48 | 48 | 43 | 40 | 311/336 |

The takeoff rail is now 132 logical pixels wide, with matching art and trigger bounds. Ten difficult deck placements or dimensions changed and high pearls have a 28 px pickup tolerance. The reward still needs to be revealed. No automatic flight, forced route selection, respawn shortcut or reordering of pickup IDs was added.

## Project-only skills

The Perplexity project holds selected upstream skills. These are developer tools, not runtime packages. There are no skill dependencies in the game bundle. The installed subset keeps the upstream skill bodies, project-relevant scripts, references and licences, with some discovery descriptions shortened and upstream test suites omitted.

| Task | Skills and upstream |
| --- | --- |
| Phaser migration and renderer | [phaser4-core, v3-to-v4-migration, game-setup-and-config](https://github.com/phaserjs/skills) |
| Controller and feedback | [platformer, game-feel](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) |
| Tuning and communication | [gamedev-craft-movement, gamedev-craft-onboarding, gamedev-craft-encounters, gamedev-craft-visual-readability](https://github.com/ndragun92/gamedev-craft) |
| Layout and pacing | [level-design](https://github.com/Scouten2/LevelDesignSkill), [fun-curve](https://github.com/bunhine0452/ai-game-designer) |
| Repeated simulations | [headless-game-balance](https://github.com/nitzangames/headless-game-balance) |
| Sprites and effects | [generate2dsprite](https://github.com/0x0funky/agent-sprite-forge), [spritefx](https://github.com/HoangLong256/spritefx) |
| Browser controls | [input-accessibility-qa](https://github.com/PixelWao/codex-gamedev-skills), [web-playtest](https://github.com/jrejaud/claude-game-playtest-skills) |

Rebuild the optional burst atlas by running `python -m fx build examples/frost_nova.json --out <output>` in the SpriteFX checkout at e5867cc, then `node scripts/guardian-fx.mjs <output>/frost_nova/sheets/frost_nova.png` in this project. No paid art generation or music rendering is required.

## Next human playtest

Try a blind run through Ribbon Bay, then try Pendulum Pier and the second lamp in Icefall. Check that a new player understands the gold rail without reading a manual. Try a three-finger drag and cancellation on a real phone, test the right stick with a physical controller, and review the final boss warning at normal speed. Hardware feel and sustained frame rate are not established by automated tests.
