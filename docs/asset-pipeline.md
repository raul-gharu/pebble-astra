# Artwork and music

The game uses 16 registered images under `public/assets`, a CSS icon strip and a movement sheet that Vite imports from `src/render`. All are local. Run `npm run assets:generate` from the project root with the locked Node dependencies, Python 3 and Pillow 13.0.0 installed. The final artwork pass uses the six local indexed sheets under `scripts/frost-art`. Run the whole command so that the JS generators restore the original penguin colony and title ledge before `pack.py` assembles the artwork. Rebuilding spends no credits. It also regenerates [the offline viewer](animation.html). Run `npm run validate:art` after editing. Ordinary builds use the committed files directly.

## Replacing sprites

Change the corresponding drawing instructions, or remove their write step before replacing a PNG by hand. Keep cell dimensions and transparent padding. If an anchor moves, update the renderer, metadata and validation together. Record sources and rights in [the manifest](../ASSET_LICENSES.md). The concept sheet in the evidence folder has no runtime dependency.

- `scripts/pixels.mjs` and `scripts/art.mjs` supply the seeded raster helpers and background layers. `portrait.mjs` creates the icon and eight 174 × 156 title cells with a shared top-left origin. `lettering.mjs` draws the title and ribbon.
- `scripts/hero.mjs` draws 144 cells of 48 × 48 in 12 columns. Both builds use `src/render/poses.png`. The values in `clips.json` give first cell, length and ticks per frame. The normal game replaces the four ground gait timings with a speed-based cadence. Cell (24, 24) is the physical centre. The last painted row is 36 on foot and 31 on the belly. `collars.json` gives one relative scarf offset per cell. `src/render/pose.ts` draws the loose fabric behind the body in the same local coordinate system.
- `scripts/frost-art/pack.py` replaces the baseline machines from `scripts/machines.mjs` with three rows of 20 centred 48 × 48 cells for Frostbot, Snowhopper and Aqua Bot. Each row holds four frames each of patrol, warning, attack, recovery and breakup. The renderer reads the state sampled for gameplay. Contact remains in `src/entities/bots.ts`.
- The final packer replaces the baseline shore art from `scripts/shore.mjs` with three 256 × 160 cliff bands, eight columns of four animated 64 × 64 coastal decorations and three 16 × 16 HUD cells for a full heart, empty heart and stone. The health label announces current and maximum hearts to screen readers. The lives portrait uses the local icon.

## Course objects

The packer replaces the baseline objects from `scripts/coast-art.mjs` with `public/assets/ui/coast.png`, an 864 × 48 strip of 18 centred cells. Slots 0–3 are the stones, 4 the heart, 5–6 the checkpoint states and 7 the finish. Slots 8–10 are static enemy portraits. Slots 11–15 contain spikes, crystals, a direction sign and a warning marker. Slots 16 and 17 contain a grinder and a falling icicle. Preserve the indices or update `src/render/coast.ts` and `src/render/terrain.ts`.

## Route scenery

Two 1024 × 256 indexed PNGs, `pan.png` and `hills.png`, provide the opening panorama. These committed originals are independent of the sprite generators. Replace them together with a matching horizon near y = 165, open water at the joining edges and no baked foreground or UI. See `ASSET_LICENSES.md` for the source prompts. `src/render/inlet.ts` joins 64 columns once per scene. The coast scrolls at 9.5% of camera travel and fades back to the standard scenery at the third checkpoint. Reduced motion holds the village still. The water, flags and launch cues remain legible with effects disabled.

The packer retains the original penguin colony from `scripts/vistas.mjs` and builds a 1344 × 160 transparent strip of seven 192 × 160 scenes. In order these are colony, falls, geode, spires, wharf, ruins and arch. The first five correspond to section themes. `src/render/scenery.ts` selects underwater stonework at depth and interleaves ice arches. The sky, peaks and coast are separate background textures. The harbour palette follows horizontal distance. Rendering uses the level's parallax coefficients and the active tick for decorative animation.

Keep terrain edges distinct from distant scenery. Sample the collision path when drawing ice and use the corresponding hazard volumes for machinery. Rebuild with `npm run assets:generate`, check that the register points at the PNG and inspect the menu and all branches.

## The drill ship and score

`scripts/blubber.mjs` draws the 16 frames in `public/assets/characters/blubber.png`. Each measures 128 × 96 with its origin at (64, 68). Preserve the order of idle, attacking, hurt, exposed diamond, two drills, snowball, grinder, shockwave, sparkle, the old victory pose, hazard mark, warning, attack, exposed hull and breakup. Victory now uses the shared player sheet. The harbour renderer places and rotates the frames. Contact volumes live in the simulation.

The music registry in `src/assets/registry.ts` lists six Classic and eighteen World Tour cue IDs. The Classic tracks are available in the [offline player](soundtrack.html). See [music and effects](audio.md) for the score sources and replacement procedure.

Run `npm run audio:generate` to render **Seal the Deal** from `scripts/boss-score.mjs`. The score uses 32 bars of 4/4 at 160 BPM. The motif, harmony, bass, percussion and synthesis are editable in the script. The last releases and short echo wrap to the first samples. Output is a 48-second mono PCM WAV at 24 kHz, 16 bits per sample.

To substitute a track, use a rights-cleared loop with clean endpoints. Replace `public/assets/music/boss.wav` or edit `tracks.boss` in the registry. Update the generator and the file format and duration checks in `scripts/validate-levels.ts` as appropriate. Keep a single source through the chase and arena. Check the loop seam, pause position, volume and local asset path on all target browsers. The effect bank in `src/audio/effects.ts` mixes up to eight buffer sources.

## World Tour detail layers

The 22 motion clips use a shared pivot. Regenerate the atlas with `node scripts/hero.mjs` and the offline viewer with `node scripts/gallery.mjs`. Run `npm run validate:art` afterward. Tour composes the scarf, pistol, recoil, muzzle flash and streaks at runtime. To edit Floe Display, modify the five-column glyphs in `scripts/floe.py` and run `python3 scripts/floe.py` with fontTools installed. The generated font is checked in. Routine builds need no font tooling.
