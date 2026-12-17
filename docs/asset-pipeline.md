# Preview artwork and music registry

All eight PNGs live under `public/assets`. Vite preserves their relative paths in production. To change a texture, replace its file with a transparent PNG at the same scale or update the image registry and scene placement. Update the generator or remove that output from the script before regenerating. Record provenance in the asset manifest.

- `scripts/pixels.mjs` implements deterministic raster drawing with a seeded decoration generator.
- `scripts/art.mjs` builds layered skies, snow peaks, seascape, ledge and glints.
- `scripts/portrait.mjs` builds the 174 × 156 title portrait and favicon. The portrait has a top-left origin and no collider.
- `scripts/lettering.mjs` draws the wordmark and ribbon using bespoke glyphs.

Run `npm run assets:generate`, review changes in both scenes and repeat the checks. The committed images allow ordinary builds without regeneration.

Music names in `src/assets/registry.ts` reserve six cues. Phase 7 will supply original scores, track files, a playback manager and replacement instructions. Keep a single boss cue across the chase and arena. No audio file or music playback ships in Phase 1.

## Lab sprites

`npm run assets:generate` also draws the ten 48 × 48 frames in `src/lab/poses.png` from `scripts/lab-art.mjs`. Their centre is the simulation anchor. Pose selection lives in `src/lab/LabScene.ts`. Vite bundles these assets only for the lab. The final character animation and independent scarf pass remain scheduled for Phase 6.
