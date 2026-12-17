# Foundation architecture

`src/main.ts` owns one Phaser 4.3 game. It requests automatic renderer selection, a 424 × 240 logical viewport and crisp sampling. The parent scales proportionally with CSS and centers the wide image in portrait. The overlay and renderer occupy the same rectangle. Letterboxing is intentional. Audio remains off at this milestone.

1. BootScene loads local textures using paths from the registry relative to Vite's base. A failed texture keeps the title closed and reports its key with recovery instructions.
2. TitleScene composes the preview layers, ledge, title portrait and wordmark. CoastPreviewScene reuses the coast without the title foreground. This second scene exercises the level registry while the playable map is pending.
3. Each scene mounts native controls through `src/ui/menu.ts`. The scene shutdown handler releases the update listener, keyboard handler and DOM children. Only the in-memory motion preference survives scene changes. Vite disposes the game on module replacement.

Rendering uses Phaser's [scene lifecycle](https://docs.phaser.io/api-documentation/class/scene) and the rounded pixel-art mode documented in the installed Phaser 4 Pixel Art Guide. Only cosmetic motion depends on render delta. The engine has its own Vite chunk for caching.

## Phase 2 simulation

BootScene conditionally imports LabScene when the development URL includes the lab parameter or the explicit lab build mode is selected. The ordinary production bundle drops the import. The lab reuses preview backgrounds, adds developer sprites, draws tracks from collision data and keeps the instruments in HTML. Its textures and DOM handlers are released on shutdown.

The controller receives one normalized snapshot per fixed tick from the input adapter. A Terrain supplies the grid, surface frames and moving obstacles. The renderer reads position, contact and pose after simulation. Physics, fixtures and action definitions have no Phaser or DOM dependency. See the [physics guide](physics.md) for units and collision assumptions. The temporary lab attempt counter belongs to the scene. Replace that policy with the run-state system during Phase 3.
