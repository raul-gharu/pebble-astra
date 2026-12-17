# Preview artwork and music registry

Nine registered PNGs live under `public/assets`. Vite preserves their relative paths in production. To change a texture, replace its file with a transparent PNG at the same scale or update the image registry and scene placement. Update the generator or remove that output from the script before regenerating. Record provenance in the asset manifest.

- `scripts/pixels.mjs` implements deterministic raster drawing with a seeded decoration generator.
- `scripts/art.mjs` builds layered skies, snow peaks, seascape, ledge and glints.
- `scripts/portrait.mjs` builds the 174 × 156 title portrait and favicon. The portrait has a top-left origin and no collider.
- `scripts/lettering.mjs` draws the wordmark and ribbon using bespoke glyphs.

Run `npm run assets:generate`, review changes in both scenes and repeat the checks. The committed images allow ordinary builds without regeneration.

Music names in `src/assets/registry.ts` reserve six cues. Phase 7 will supply original scores, track files, a playback manager and replacement instructions. Keep a single boss cue across the chase and arena. No audio file or music playback ships in Phase 1.

## Lab sprites

`npm run assets:generate` also draws the ten 48 × 48 frames in `src/render/poses.png` from `scripts/lab-art.mjs`. Their centre is the simulation anchor. Pose selection lives in `src/render/pose.ts`. Both builds share the movement sheet. The final character animation and independent scarf pass remain scheduled for Phase 6.

## Practice objects

`scripts/coast-art.mjs` produces `public/assets/ui/coast.png`, one 768 × 48 transparent strip of 16 centered frames. Slots 0–3 hold the four stone colours, 4 the heart, 5–6 the two checkpoint states, 7 the finish and 8–10 the three bots. Slots 11–15 contain spikes, crystals, a direction sign and a warning marker. Preserve these indices when replacing the sheet or update `src/render/coast.ts` in tandem. Match the contact shapes in `src/entities/bots.ts` and the level data.
