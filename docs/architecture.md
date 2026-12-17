# Game architecture

`src/main.ts` owns one Phaser 4.3 game. It requests automatic renderer selection, a 424 × 240 logical viewport and crisp sampling. The parent scales proportionally with CSS and centers the wide image in portrait. The overlay and renderer occupy the same rectangle. Letterboxing is intentional. Audio remains off at this milestone.

1. BootScene loads local textures using paths from the registry relative to Vite's base. A failed texture keeps the title closed and reports its key with recovery instructions.
2. TitleScene composes the preview layers, ledge, title portrait and wordmark. CoastPreviewScene reuses the coast without the title foreground. This second scene exercises the level registry while the playable map is pending.
3. The title and panorama mount native controls through `src/ui/menu.ts`. The scene shutdown handler releases the update listener, keyboard handler and DOM children. The same settings and save service is available across scenes. Vite disposes the game on module replacement.

Rendering uses Phaser's [scene lifecycle](https://docs.phaser.io/api-documentation/class/scene) and the rounded pixel-art mode documented in the installed Phaser 4 Pixel Art Guide. Only cosmetic motion depends on render delta. The engine has its own Vite chunk for caching.

## Phase 2 simulation

BootScene conditionally imports LabScene when the development URL includes the lab parameter or the explicit lab build mode is selected. The ordinary production bundle drops the import. The lab reuses preview backgrounds, adds developer sprites, draws tracks from collision data and keeps the instruments in HTML. Its textures and DOM handlers are released on shutdown.

The controller receives one normalized snapshot per fixed tick from the input adapter. A Terrain supplies the grid, surface frames and moving obstacles. The renderer reads position, contact and pose after simulation. Physics, fixtures and action definitions have no Phaser or DOM dependency. See the [physics guide](physics.md) for units and collision assumptions. The temporary lab attempt counter belongs to the scene. The practice game owns a separate Run and cannot inherit lab state.

## Phase 3 gameplay

RunScene coordinates the fixed clock, Controls, gameUI and the coast renderer. Each new attempt receives the current section, a difficulty and a run ID. The engine-independent Run owns the player, damage and scoring rules, progress, defeat transition and checkpoint copy. The renderer samples the same bot paths and terrain as the simulation. No sprite coordinates or animation events drive scoring. The level is short enough to precompute a single static cliff canvas for each scene. Revisit chunking for longer routes.

A revision counter requests saves on significant events. The scene flushes the latest coherent snapshot once per update and on interruption. Shutdown aborts browser handlers and controls, removes the temporary texture and clears the overlay. The regular build excludes the lab module while sharing its controller, poses and input adapter. See [run systems](run-systems.md) for rollback and save validation.
