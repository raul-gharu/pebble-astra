# Frostfall Coast metadata

Edit `src/levels/frostfall-coast/level.json` then run `npm run validate:levels`. The same header validator runs on import in the browser and in Node.

| Field         | Contract                                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| schemaVersion | Integer 1                                                                                                                        |
| id            | Stable lowercase words or digits separated by single hyphens. The release requires frostfall-coast.                              |
| title         | Nonempty display text                                                                                                            |
| music         | Registry ID. Frostfall Coast reserves frostfall.                                                                                 |
| previewLayers | Ordered, unique local image IDs from back to front. Each current background is 448 × 240 with extra horizontal room for panning. |
| routes        | Three distinct, nonempty display names                                                                                           |

This is the header only. Geometry, connectivity, checkpoints, hazard placement and playability remain unverified until authored. In Phase 4 extend this schema with the fields and checks in design section 6. Keep gameplay identifiers independent of display text. If another level is later authorized, add a separate JSON file, import it into the registry, give it its own music ID and update the release count check and tests. Keep the shared boss cue.

## Editable Phase 3 practice section

`src/levels/frostfall-coast/section.json` defines the content version, start and finish x positions, two ordered checkpoint x positions, health and spike x positions and bot rows. Each bot row contains a stable ID, a kind (`frostbot`, `snowhopper` or `aqua`) and a world x position in pixels. Positive y points down. The snow at the start has y = 0. Keep a margin around each flag for a safe landing.

`section.ts` builds the bank with the same line and arc primitives as the lab. It computes the ground height from the track, derives the water bounds and generates trails of stones at 25-pixel intervals, including arcs over the spikes. Stone IDs use the x position. The section is monotonic in x. Its height lookup cannot identify stacked branches or loop interiors. Phase 4 will need explicit surface IDs for those.

Update the content version after changing geometry, IDs, anchors or pickup order. Run `npm run validate:levels` to check the header, PNGs, unique IDs, entity positions, ordered checkpoints, enemy kinds, supply of stones and safe anchor clearances. Run `npm test` to verify traversal, restoration and score invariants. These checks cover the practice stretch only. The three names in the level header remain reserved for the full routes.
