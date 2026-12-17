# Pebble the Penguin

**Phase 1 of 8 · Foundation**

This build opens on Pebble overlooking Frostfall Coast. Choose **View coast** for an animated landscape, then **Back to title** to return. The scene change tests the game framework. Movement, playable routes, audio and run data arrive in later phases.

![Title scene](docs/evidence/title.png)

## Start locally

Use Node.js 24 LTS with npm 11. In the directory containing this file run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Click or tap either control. Use Tab to select a control, Enter or Space to activate it, and Escape to return from the coast. With no button focused, Enter changes scenes. The top-right button pauses ambient motion. The initial setting follows the system reduced-motion preference and lasts until reload.

For a production preview run

```sh
npm run build
npm run preview
```

Alternatively, serve the supplied `dist/` using a local static server such as `python3 -m http.server 4173 --bind 127.0.0.1 --directory dist`. Visit http://127.0.0.1:4173/ in that case. File URLs cannot load all modules. There is no deployment, game server, tracking, save file or account.

## Check the project

```sh
npm run check
npx playwright install chromium firefox webkit
npm run test:e2e
```

The browser suite needs Playwright's host libraries. See [Testing](docs/testing.md) for individual checks. Regenerate the committed PNGs with `npm run assets:generate`. To format code and guides run `npm run format`.

## Project guide

- [Design baseline](GAME_DESIGN.md) and [working rules](AGENTS.md) preserve the kit. [Milestones and evidence](DEVELOPMENT_LOG.md) track progress.
- [Architecture](docs/architecture.md) covers scene lifetimes, data and the next physics boundary.
- [Level data](docs/level-authoring.md) describes the Phase 1 JSON header.
- [Artwork and sound](docs/asset-pipeline.md) covers local files, replacement and the music registry. See [credits](ASSET_LICENSES.md).
- [Private hosting](docs/deployment.md) explains static output and access control.
