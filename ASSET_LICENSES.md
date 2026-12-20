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

Codex authored the ten provisional movement poses in `src/render/poses.png` using `scripts/lab-art.mjs`, the existing local pixel helpers and the supplied penguin description. The lab renders diagnostic surfaces, obstacles and water from `src/lab/paint.ts`. Original project artwork with no third-party inputs identified. No new dependencies or external fonts were added. Chromium screenshots under `docs/evidence` document the developer lab. These development visuals remain subject to the earlier rights and working-title caveats.

## Phase 3 · Practice run · 2026-12-17

Codex created the provisional object strip in `public/assets/ui/coast.png` with the editable local JavaScript drawing instructions in `scripts/coast-art.mjs` and `scripts/pixels.mjs`. The brief was to draw four faceted gem colours, a heart, two flag states, a finish marker, three mechanical enemies, ice hazards, crystal scenery and navigation cues for Frostfall Coast. The ice wall and water are procedural drawings in `src/render/coast.ts`. The unchanged Phase 2 movement sheet moved to `src/render/poses.png`. Phase 3 captures under `docs/evidence/phase3/` show the local game in Chromium. UI text uses the device system font. No external asset, font, model output or audio was imported. Original project art remains subject to the rights notes above. No new third-party attribution is required for these additions to the best of our knowledge.

## Phase 4 · Route scenery · 2026-12-18

Codex authored the seven original 192 × 160 scenes in `public/assets/backgrounds/vistas.png` with `scripts/vistas.mjs` and the existing seeded pixel drawing functions. The brief was to depict distant penguins, a frozen waterfall, a crystalline grotto, ice spires, a harbour crane, submerged stonework and an ice arch in the existing coastal palette. The script is the editable source. `src/render/terrain.ts` and `src/render/scenery.ts` draw the playable ice, bridge markings, hazards, atmospheric lighting and water treatment. The gameplay screenshots in `docs/evidence/phase4/` were captured from this project in Chromium. No downloaded imagery, fonts or sound were added. The original project terms above apply. No separate attribution requirement is known for these additions.

## Phase 5 · Frozen harbour · 2026-12-19

Codex authored the original art in `public/assets/characters/blubber.png` using the editable shape and palette instructions in `scripts/blubber.mjs` and the project pixel helper. The brief was a seal captain in a violet uniform, an ice-drilling hovercraft with a glowing crystal core, machinery, warnings and Pebble celebrating. `src/render/harbour.ts` draws the dock and staging. The captures in `docs/evidence/phase5/` show this game in Chromium.

The original composition **Seal the Deal** in `public/assets/music/boss.wav` was written for the chase and fight. Codex authored the melodic phrases, chord changes, rhythm parts, synthesizer and deterministic percussion in `scripts/boss-score.mjs` from the kit's orchestral funk brief. The effects and short victory flourish in `src/audio/score.ts` use synthesized oscillators. No recordings, third-party samples, transcribed melodies or external images were used. The project terms and rights caveats above apply. No additional third-party attribution requirement is known.

## Phase 6 · Art and animation · 2026-12-19

Codex authored the local drawing instructions for the movement sheet and scarf coordinates (`scripts/hero.mjs`), title animation (`portrait.mjs`), enemy strips (`machines.mjs`), additional Captain Blubber cells (`blubber.mjs`), cliff bands, shore details and HUD icons (`shore.mjs`). The design brief is in GAME_DESIGN.md, section 10. Scenery, water, harbour effects and the separate scarf are drawn by the project renderers. The viewer comes from `scripts/gallery.mjs`. The earlier project terms and rights caveats apply. No new runtime dependencies, third-party fonts or sound recordings were added.

The [concept board](docs/evidence/phase6/reference.png) is a single Higgsfield generation using `nano_banana_3`, job `a194f518-9e72-4c35-b3aa-549b31a20130`, at the approved price of 0.75 credit. It guided the plow plate, antennae, character expressions, overhanging ice and lavender plants. The board is included for private design review only. The game uses the local drawings. Other PNGs in this evidence folder are Chromium captures of the project. Check the applicable Higgsfield account terms and output rights before distributing the reference. No independent rights clearance is claimed.

Generation prompt

> Original 16-bit console game art concept reference on a cool blue field. A polished pixel artist character and environment reference board for an arctic coastal platform adventure. Large crisp pixel clusters with selective navy edges, rich hand-shaded forms. Top row lively side view athletic navy-blue penguin with white cheek, cream belly, bright amber little feet, expressive determined eyes and fluttering red scarf, shown sprinting right, belly sliding, leaping and swimming. Bottom row a funny orange snowplow robot, a violet spring hopper, and a teal fish drone. Bottom strip running the full width, luminous faceted turquoise glacial ice cliff with overhanging snow, cobalt shadow pockets, frozen waterfall and little lavender alpine plants, distant pale islands and blue sea. Flat pixel illustration, no labels or words, no logos, no famous characters, no franchise references.

## Phase 7 · Soundtrack, effects and opening · 2026-12-20

Codex authored the compositions, voicings, chord charts, rhythm parts, synthesis and mixing in `scripts/coast-score.mjs` to the instrumental briefs in GAME_DESIGN.md section 13. The five new PCM files are `title.wav` (Pebble’s Adventure), `intro.wav` (The Missing Pebbles), `frostfall.wav` (Frostfall Funk), `victory.wav` (Cool as Ice) and `gameover.wav` (Slippery Situation) under `public/assets/music`. The existing Seal the Deal cue and its score remain as credited in Phase 5. The new bank of sixteen effects in `src/audio/effects.ts` uses original synthesized pitch sweeps and seeded noise. The player in `docs/soundtrack.html` uses these project recordings and the existing project artwork. No third-party recordings, voice clips, MIDI imports, external instruments or music services were used.

The opening uses the supplied story outline, newly written captions, the original Phase 6 assets and the lighthouse, homes, lamps and animation instructions in `src/render/story.ts`. The screenshots in `docs/evidence/phase7` show the project in Chromium. The earlier project rights caveats apply. No new third-party attribution requirement is known. The sound and art are supplied for project use. The title and any wider distribution still need independent review.

## Phase 8 · Distribution

The letterbox sky, star pattern and phone layout in `src/ui/game.css` use original CSS. The Phase 8 captures show this game running locally. The portable build includes the same artwork and recordings as the hosted game and embeds the contents of `public/THIRD_PARTY_NOTICES.txt`. Keep the notices with distributed builds. No new external art, music, fonts or paid generations were added in Phase 8. The earlier provenance and rights caveats still apply.
