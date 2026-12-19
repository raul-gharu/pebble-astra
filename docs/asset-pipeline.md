# Preview artwork and music registry

Eleven registered PNGs live under `public/assets`. Vite preserves their relative paths in production. To change a texture, replace its file with a transparent PNG at the same scale or update the image registry and scene placement. Update the generator or remove that output from the script before regenerating. Record provenance in the asset manifest.

- `scripts/pixels.mjs` implements deterministic raster drawing with a seeded decoration generator.
- `scripts/art.mjs` builds layered skies, snow peaks, seascape, ledge and glints.
- `scripts/portrait.mjs` builds the 174 × 156 title portrait and favicon. The portrait has a top-left origin and no collider.
- `scripts/lettering.mjs` draws the wordmark and ribbon using bespoke glyphs.

Run `npm run assets:generate`, review changes in both scenes and repeat the checks. The committed images allow ordinary builds without regeneration.

The music registry in `src/assets/registry.ts` has six cue IDs. Phase 5 supplies the shared boss cue. The other cues follow in Phase 7.

## Lab sprites

`npm run assets:generate` also draws the ten 48 × 48 frames in `src/render/poses.png` from `scripts/lab-art.mjs`. Their centre is the simulation anchor. Pose selection lives in `src/render/pose.ts`. Both builds share the movement sheet. The final character animation and independent scarf pass remain scheduled for Phase 6.

## Course objects

`scripts/coast-art.mjs` produces `public/assets/ui/coast.png`, one 768 × 48 transparent strip of 16 centered frames. Slots 0–3 hold the four stone colours, 4 the heart, 5–6 the two checkpoint states, 7 the finish and 8–10 the three bots. Slots 11–15 contain spikes, crystals, a direction sign and a warning marker. Preserve these indices when replacing the sheet or update `src/render/coast.ts` in tandem. Match the contact shapes in `src/entities/bots.ts` and the level data.

## Route scenery

`scripts/vistas.mjs` generates a 1344 × 160 transparent strip of seven 192 × 160 scenes. In order these are colony, falls, geode, spires, wharf, ruins and arch. The first five correspond to section themes. `src/render/scenery.ts` selects underwater stonework at depth and interleaves ice arches. The sky, peaks and coast are separate background textures. The harbour palette follows horizontal distance. Rendering uses the level's parallax coefficients and the active tick for decorative animation.

Keep terrain edges distinct from distant scenery. Sample the collision path when drawing ice and use the corresponding hazard volumes for machinery. Rebuild with `npm run assets:generate`, check that the register points at the PNG and inspect the menu and all branches. Final animation, additional art variation and cosmetics are still scheduled.

## The drill ship and score

`scripts/blubber.mjs` draws the 12 frames in `public/assets/characters/blubber.png`. Each measures 128 × 96 with its origin at (64, 68). Preserve the order of idle, attacking, hurt, exposed diamond, two drills, snowball, grinder, shockwave, sparkle, victorious Pebble and hazard mark. The harbour renderer places and rotates the frames. Contact volumes live in the simulation.

Run `npm run audio:generate` to render **Seal the Deal** from `scripts/boss-score.mjs`. The score uses 32 bars of 4/4 at 160 BPM. The motif, harmony, bass, percussion and synthesis are editable in the script. The last releases and short echo wrap to the first samples. Output is a 48-second mono PCM WAV at 24 kHz, 16 bits per sample.

To substitute a track, use a rights-cleared loop with clean endpoints. Replace `public/assets/music/boss.wav` or edit `tracks.boss` in the registry. Update the generator and the file format and duration checks in `scripts/validate-levels.ts` as appropriate. Keep a single source through the chase and arena. Check the loop seam, pause position, volume and local asset path on all target browsers. The hit and breakdown sounds use short Web Audio envelopes with at most eight oscillator voices in `src/audio/score.ts`.
