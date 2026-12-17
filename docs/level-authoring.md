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
