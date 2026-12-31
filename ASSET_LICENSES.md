# Asset provenance · Phase 1

## Phaser 4 edition

The original artwork and music are retained. The six regional effects in `src/tour/resonance.png` use the MIT-licensed [SpriteFX frost nova example](https://github.com/HoangLong256/spritefx/blob/e5867cc/examples/frost_nova.json) by Long Nguyen. The renderer produced a 40-frame 64 × 66 strip. [The palette script](scripts/guardian-fx.mjs) adapts it to each region. The upstream permission notice is in `public/THIRD_PARTY_NOTICES.txt`. The animated danger zones and pose transformations use project code and the existing guardian art.

Recorded 2026-12-17. Paths below are relative to the project. The project-specific assets were authored for this working build by Codex from the supplied character and environment descriptions in GAME_DESIGN.md. The editable source is the generator itself. No stock art, extracted game sprites, third-party typefaces, audio samples or remote asset links are included.

| Family                                              | Source and changes                                                      | Terms and attribution                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------ |
| public/assets/backgrounds/*.png and ui/glint.png    | Original pixel scenes and glint, scripts/art.mjs and scripts/pixels.mjs | Project artwork, no third-party attribution identified |
| public/assets/characters/pebble.png and ui/icon.png | Original title portrait and icon, scripts/portrait.mjs                  | Project artwork, no third-party attribution identified |
| public/assets/ui/logo.png                           | Original glyphs and ribbon, scripts/lettering.mjs                       | Project artwork, no third-party attribution identified |
| Menu text                                           | Device system font via CSS                                              | No font files distributed                              |
| docs/evidence/*.png                                 | Playwright Chromium captures of this build                              | Same project content                                   |
| phaser 4.3.0                                         | npm package, bundled by Vite                                            | MIT, Richard Davey and Phaser Studio Inc.              |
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

## Skipper Bay · Frostfall Coast preview

The two opening backgrounds were generated from text for this project using the owner’s Higgsfield account and Nano Banana 3. No visual references were uploaded to the generator. Use is subject to the applicable Higgsfield and model terms. Commercial rights and exclusivity have not been independently cleared. The original generation jobs are listed for retrieval. Each result was resampled to 1024 × 256 with a box filter and reduced to an indexed 160-colour PNG without dithering. The game loads only the committed local PNG files.

**Village and arch** · `public/assets/backgrounds/pan.png` · job `73cb9273-cdc7-41ee-b2b0-07c7837b2039`

> Wide panoramic pixel art PARALLAX BACKGROUND for an original 2D arcade platformer. Four contiguous screen widths of a joyous Arctic summer coast. Side-on orthographic distant view at sea level. Meticulous lush late-1990s 16-bit pixel art, large crisp square pixel clusters, stepped curves, flat cel-shaded graphic colours, strong bold legible forms without heavy outlines. It should look authored on a 1024 by 256 pixel canvas. Sunny ultramarine to sky blue sky with long wispy stepped clouds, big fluffy cream cloud banks. Dramatic distant icy mountains in layered periwinkle azure and pale violet silhouettes. A slender red and white striped lighthouse with a tiny amber lantern at 26 percent from the left, atop a turquoise ice island with a cozy polar fishing village of red and saffron pitched roofs and conifers with snow caps. Open blue bay in the centre with pale icebergs far away. An impressive translucent turquoise glacial arch with two glistening thin cascades at 74 percent from left. Make landmarks sit in middle distance. Continuous horizontal sparkling turquoise sea covering entire bottom 40 percent edge to edge, rippled horizontal reflections in mint and blue, no foreground. Keep left and right edges open sky and sea with distant low mountain range. Vibrant yet airy and light. Strictly one continuous environment. NO text, no HUD, no player, characters, wildlife, coins, signs, objects in foreground, no playable ground, no platforms, no borders, no panel divisions, no smooth gradients, no 3D.

**Fjord** · `public/assets/backgrounds/hills.png` · job `afab9115-ce5e-4879-80b5-0100aa06aca6`

> A wide continuous 4:1 panoramic PARALLAX BACKGROUND for a side scrolling arcade platformer. Frozen Hills, a bright polar fjord rising above the Arctic sea. Pure side-on view of the distant opposite shore. Lush 16-bit late 1990s pixel art, outline-free, sculptural pixel clusters, hard stepped edges, created as if hand drawn on a 1024 x 256 px canvas. The entire lower 40% is an open expanse of sparkling blue and turquoise sea with mint horizontal reflections. Upper sky cobalt fading to cornflower and cyan with long thin wispy cream clouds. Middle distance glacial mountain islands, powder blue and periwinkle silhouettes and tall lit faces of ice, long golden afternoon shadows. Around one quarter across from the left a giant frozen turquoise crest like a curling ocean wave with sky visible through it. Centre a slender orange cable car suspended on cables between two craggy snowy mountaintops with a warm wooden red-roofed station all in the middle distance. On the right side a series of white veil waterfalls off towering faceted aquamarine glaciers and small ice floes below. Strong areas of negative space in the sky, sunny, cheerful and bright, no darks. Full scene, open sky and sea on the left and right edges. Strictly continuous landscape. No foreground, characters, people, text, words, HUD, objects in foreground, coins, playable terrain, borders, panels, logos or gradients.

The flapping flags, gulls, lighthouse flash and wake are original canvas artwork in `src/render/inlet.ts`. The gold-banded cigar is drawn by the existing boss generator in `scripts/blubber.mjs`. The gameplay captures in `docs/evidence/skim` show this project’s own scenes.

## Frostfall Coast visual refresh

Six text-only Higgsfield Nano Banana 3 generations cost 3 credits in total. [The generation manifest](scripts/frost-art/jobs.json) records the full prompts, model, job IDs, dimensions by aspect ratio and resolution. The indexed PNGs in the same directory are local working copies reduced to 256 colours without dithering. No third-party game footage or character art was uploaded.

- Sheet 0 provides the three enemy designs and their attack and recovery poses. Sheet 1 supplies the gems, flags, pickups, warnings, hazard graphics, HUD symbols, sparkles and breakup effects.
- Sheets 2 and 3 supply the coastal plants, crystals, rocks and six distant landmarks. The original penguin colony remains.
- Sheet 4 supplies the sky, alpine ridge and sea. Sheet 5 supplies the ice wall, colour variants and surface detail on the existing title ledge.

The local packer keys out green, scales and assembles hard-edged animation cells and separates the parallax layers. Character artwork, game logo, previous opening panoramas and audio keep their earlier provenance. Generated material is subject to the applicable Higgsfield and model terms. No independent clearance of exclusivity or commercial rights is claimed.


## World Tour

The [six-landscape original](docs/evidence/tour/hf_20261222_122927_348050e984babf49fa7abdf09f06a19393040f4f163b5c6953f800da2163289a_37bcf3a2-aada-42c5-8097-8c4e0efec066.png) was commissioned through Higgsfield, model `nano_banana_3`, job `37bcf3a2-aada-42c5-8097-8c4e0efec066`, with the user's approval for 0.75 credit. Only the following text went to the generator. Use of this output is subject to the account's applicable Higgsfield terms. This record does not assert exclusive rights.

> A production art sheet for a new original pixel art game, showing SIX rectangular wide landscape illustrations as a precise two column by three row grid, equal sized panels, full bleed no borders or frames, no labels or letters. Each vignette is a beautiful 16-bit arcade side-on vista with a bold central landmark, graphic pixel silhouettes, crisp hand-pixelled lighting, colorful highlights, layered backgrounds and readability even at small sizes. Top left a cobalt blue arctic sea with sparkling snowy cliff and candy-red lighthouse, top right turquoise lagoon with palm-covered islands and pink coral reefs. Middle left midnight indigo container port lit by magenta neon signs and giant cyan cranes, middle right snowy high mountain peaks with pine forests and one little red cablecar. Bottom left dark smelting factory with enormous molten orange lava cascades, bottom right imposing violet futuristic high fortress with luminous mint green energy core in deep starry outer space. Retro game stage select artwork. No characters, no interface, no logos, no text.

The game loads a 1152 × 864 WebP copy in `src/tour/worlds.webp` (ImageMagick resize, quality 93). CSS displays its six regions. The rendering code uses five as distant backdrops beneath original procedural layers. The animated wardens, pickups, effects and landscape details are drawn in `src/tour`. Pebble, the base robotic sprites and ice textures reuse this project's earlier original work. Six new loop arrangements and all additional effects use local synthesis in `src/tour/music.ts` and `src/audio/effects.ts`. The title, Classic cues, boss and results music are shared.

### Frostbite panorama and World Tour pistol

The [art manifest](scripts/tour-art/jobs.json) records the original text prompts, output filenames, job IDs and generation settings for two Higgsfield Nano Banana 3 images. The owner approved 0.75 credit for each image. The original PNGs sit next to the manifest. Applicable Higgsfield and model terms govern the images. Exclusivity and commercial rights have not been independently verified.

Run `node scripts/tour-art/pack.mjs` from the repository root with ImageMagick and the locked Node dependencies. It converts the sea and waterfall to a single 736 × 414 WebP and samples the keyed side view into a transparent 22 × 15 pistol. The renderer adds moving foam, the flipper, recoil and muzzle flash. The game loads these files locally.

The original gunshot, since replaced, was a synthesized effect in `src/audio/effects.ts`. It uses seeded noise, a low pressure pulse, a slide click and two short echoes. No recording or third-party sound library is required.

## World Tour polish · 22 December 2026

Original project work by Codex for Pebble the Penguin. No new third-party art, recordings, font outlines or generation jobs were used in this pass. The previously documented Higgsfield sources for the world cards, distant views and pistol remain in use under their original terms. No additional attribution was identified for the new drawings, compositions or effects. This log records provenance and does not establish legal clearance.

- `scripts/hero.mjs` draws the updated 144-cell pose sheet and collar anchors. `src/render/trail.ts` and the Tour rendering code animate recoil, the scarf, spray and wake. `scripts/gallery.mjs` builds the 22-clip viewer.
- `src/tour/living.ts`, `backdrop.ts`, `landmarks.ts`, `finish.ts`, `view.ts` and `wardens.ts` draw the new landscapes, weather layers, wildlife, regional machinery, lighting, guardian effects, launch targets and high routes. Their sources contain the palettes, geometry and animation rules.
- `scripts/floe.py` defines the original Floe Display pixel alphabet used in `src/ui/floe.ttf`. fontTools compiles the project outlines. The game ships the font, with system type for longer instructions.
- `src/tour/music.ts` contains the six scores, playing patterns and instrument synthesis. `scripts/ports.mjs` writes the 24 kHz PCM loops under `public/assets/music/tour0.wav` through `tour5.wav`. `src/audio/effects.ts` builds the surface sounds, boosts and impacts locally from oscillators and noise.
- New files under `docs/evidence/tour` are Chromium captures of the project, including computer-driven movement. They have the same provenance as the game itself.

## Pistol audio · 24 December 2026

`src/audio/desert-eagle.wav` is a new sound effect generated with OpenAI Sound for this project. The Desert Eagle reference describes the timbre. No commercial game sound or field recording was imported. The generated output is subject to the applicable OpenAI terms. No separate attribution requirement was identified.

> Game sound effect. Exactly one isolated close-up shot of a Desert Eagle .50 AE heavy semi-automatic handgun in the open air. From just beside the muzzle. Starts immediately with a crisp, explosive crack and deep punchy bass thump, followed by a short metallic snap of the slide and brief natural outdoor decay fading to quiet. Clean, weighty, tight and dry. Single discharge only. No voices, ambience, music or other shots.

The 1.3-second stereo take was mixed down to mono, filtered below 45 Hz and equalised at 135 Hz and 3.1 kHz. About 165 ms of pre-roll was removed. The release was tapered for overlapping shots and the peak set to 0.83. The finished file is 336 ms of 24 kHz PCM16 audio.

### Regional bosses and ports

The seven character sheets and seven environmental paintings were generated for Pebble through the user's Higgsfield account. See `scripts/cast/{villain,port}0..6.json` for individual job IDs, prompts, models and reference IDs where used. Generated material is subject to the account's provider terms. No independent rights clearance is claimed. No third-party music or sound comes with these files.

The committed runtime assets are `public/assets/characters/rivals.png` and `src/render/harbours.webp`. To repack, download the corresponding originals into a local directory as villain0.png through villain6.png and port0.png through port6.png. Run `python3 scripts/cast/pack.py DIRECTORY` with Pillow, NumPy and SciPy installed. The manifests identify the original files in Higgsfield history without publishing account URLs. A normal build needs only the packed assets.

## World Tour soundtrack and movement update

- OpenAI Sound generated the original instrumental recordings for Scarlet Scarf and the six regional stages for this project. [Generation prompts](scripts/encore.json) are in title and world order. [Mastering](scripts/encore.py) prepares the stereo WAV title and MP3 stage loops. The game includes the finished masters. The previous procedural title remains in the source as an optional legacy render.
- The six duel WAVs use the project's earlier regional melodies with new arrangements and drum parts in [music.ts](src/tour/music.ts). No external recordings or music from the reference game were used.
- Regional mechanisms, armour, record graphics and interface details are original Canvas and CSS artwork. The Jukebox reuses the project’s existing illustrated regional backgrounds. Screenshots show the running game in Chromium.

## World Tour crossings and second acts

- The six `public/assets/music/reprise*.mp3` loops rearrange the original Pebble Sound recordings credited above. [The renderer](scripts/reprise.py) reads the project's own first-act mixes, reorders passages and adds synthesised percussion, bass, pitched accents and delay. It uses no external samples. The original files remain in the project.
- The gold jump rails, paired winches, moving decks, reef arches, switch indicators and vents are original Canvas artwork in [crossingArt.ts](src/tour/crossingArt.ts) and [finish.ts](src/tour/finish.ts). The crossing gallery and updated results and Jukebox images are Chromium captures of the game.
