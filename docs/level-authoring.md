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

## Traversal data

Edit `src/levels/frostfall-coast/section.json` for the playable geometry. The header stays at schema 1. The course uses schema 2, the same level ID and a separate content version. Change the content version whenever saved positions, geometry, timers or item identities would otherwise become inconsistent. The validator and browser expand the same data with `geometry.ts` and `section.ts`.

World units are pixels. Positive x goes right, positive y goes down. The initial snow line is y = 0. The four bounds are left, top, right and bottom. Start and finish are x coordinates. The last trigger names the harbour. Both completion and the chase entry refer to that trigger.

| Field                             | Authoring format                                                                                                                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| terrain                           | Rows in increasing x. A row starts with a shape and its starting x. A flat segment fills the gap before each shape.                                                                                  |
| hill, dip, bowl, basin            | The remaining numbers are bend angle in radians, straight slope length and arc radius. A hill rises first. A bowl forms a broad halfpipe. A basin includes a flat recovery floor under cracking ice. |
| lagoon                            | A dip with an extra final number for the flat seabed length. The separate lagoon object sets water height, lip, heart and ledge. |
| loop                              | The last number is the radius. The constructor builds a descent, a four-arc full turn, a runout and a gradual climb. Radius must exceed the standing collider radius.                                |
| forks                             | Each spans from `from` to `to`. `gate` centres the Down opening. `water` and `depth` are absolute surface and bed y values. `ramp` sets the horizontal span of each shore.                           |
| shelves and pockets               | Each shelf row gives left, right and y. Pockets add a leading stable ID. Leave a walkable main path underneath.                                                                                      |
| platforms                         | Rectangles with ID, origin and size. A cycle in ticks schedules cracking. Motion uses a horizontal and vertical travel amplitude and period in seconds.                                              |
| spikes, icicles, machines         | Arrays of world x coordinates. Their heights use the track under the centre. Put warnings ahead of landings and keep clear of checkpoints. A grinder less than 120 px before spikes shares a single jump arc with them.                                                           |
| enemies                           | Sets of x coordinates by bot kind. Lookouts use an elevated support. Aqua Bots require a water volume.                                                                                               |
| gems and health                   | The gem settings control cluster spacing and density by route. Health uses explicit x positions. Rings, arcs and bonus pockets have separate trails.                                                 |
| triggers, hints, parallax, sunset | Section IDs, positions and art themes, tutorial ranges, four depth factors and the start and end x of the sunset blend.                                                                              |
| checkpoints                       | Four ascending x positions. Place each flag on safe, flat main ice. Show matching markers on the other routes at the same x.                                                                                                                         |

The single `["lagoon", 6050, 0.41, 300, 155, 490]` row builds both curved banks and a 490 px floor. The `lagoon` block sets absolute water y, the jump flag x, the seabed heart x and the three shelf coordinates. Leave enough depth for the standing collider. No automatic save anchors are placed inside this pool. When adjusting the bank, test the collection arc, slide and dive trajectories, both swimming exits and the next loop using `tests/unit/lagoon.test.ts`.

For example, `["loop", 8840, 76]` starts the first descent at x = 8840 and gives the ring a radius of 76. `[2240, 3190, -50]` describes the first high shelf. IDs derived from positions or indices are stable within a content version. Never use just a screen x coordinate to recover a contact on a ring.

## Checks and expansion

Run `npm run validate:levels` to verify image and music references, IDs, segment joins, anchor clearance, bounds and the graph of physical route connections. Follow with `npm test` for actual input-based traversal. The graph checks cover designed access at all five forks. The input runs check that the controller can use them. Inspect the rendered landing, arrows and sight lines after moving anything.

For a future authorized level, add a separate directory with its own header and data, add a music ID and register the header. Pass its geometry through the run and renderer, replace the current single-coast imports, update the count checks and provide its own route tests. Keep the same boss music ID. This build ships one level.

## Harbour data

`src/levels/frostfall-coast/harbour.json` connects to the coast through `entry`, which must match `bossEntry`. Keep the music ID `boss`. Pier coordinates restart at zero with the snow surface at y = 0. The player starts at x = 82 and reaches the arena at x = 6910. Objects use ascending x coordinates. Grinder, shot and heart positions mark centres. Crates use the left edge of a 108-pixel one-way shelf. Each heart position doubles as its save ID. A change to those IDs needs migration or a content version change.

The arena spans 424 pixels with 10-pixel walls and two 82-pixel ledges at y = −54. The listed pattern order repeats. Mode timings are simulation ticks at 60 Hz except wave speed in pixels per second. Warnings shorten by ten ticks per tier and volley flight by four. The first and second tiers start at hits two and four. After tuning, run both input pilots and check visible cues and safe clearances in a browser.
