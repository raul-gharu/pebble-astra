# Asset provenance · Phase 1

Recorded 2026-12-17. Paths below are relative to the project. The project-specific assets were authored for this working build by Codex from the supplied character and environment descriptions in GAME_DESIGN.md. The editable source is the generator itself. No stock art, extracted game sprites, third-party typefaces, audio samples or remote asset links are included.

| Family                                              | Source and changes                                                      | Terms and attribution                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------ |
| public/assets/backgrounds/*.png and ui/glint.png    | Original pixel scenes and glint, scripts/art.mjs and scripts/pixels.mjs | Project artwork, no third-party attribution identified |
| public/assets/characters/pebble.png and ui/icon.png | Original title portrait and icon, scripts/portrait.mjs                  | Project artwork, no third-party attribution identified |
| public/assets/ui/logo.png                           | Original glyphs and ribbon, scripts/lettering.mjs                       | Project artwork, no third-party attribution identified |
| Menu text                                           | Device system font via CSS                                              | No font files distributed                              |
| docs/evidence/*.png                                 | Playwright Chromium captures of this build                              | Same project content                                   |
| phaser 4.3.0                                        | npm package, bundled by Vite                                            | MIT, Richard Davey and Phaser Studio Inc.              |
| eventemitter3 5.0.4                                 | npm transitive runtime dependency                                       | MIT, Arnout Kazemier                                   |
| pngjs 7.0.0                                         | npm development tool for writing PNGs                                   | MIT, used at generation time only                      |

The engine and event library notices are reproduced in public/THIRD_PARTY_NOTICES.txt and copied into the build. The lockfile records other development dependencies. The kit files remain as supplied. No general redistribution licence is assigned here. This record does not establish legal clearance or exclusive rights. Review the working title and artwork before wider distribution, including possible confusion with similarly named works. No public release or trademark search occurred in Phase 1.

## Phase 2 · Physics lab · 2026-12-17

Codex authored the ten provisional movement poses in `src/lab/poses.png` using `scripts/lab-art.mjs`, the existing local pixel helpers and the supplied penguin description. The lab renders diagnostic surfaces, obstacles and water from `src/lab/paint.ts`. Original project artwork with no third-party inputs identified. No new dependencies or external fonts were added. Chromium screenshots under `docs/evidence` document the developer lab. These development visuals remain subject to the earlier rights and working-title caveats.
