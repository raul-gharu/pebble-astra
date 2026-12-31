# Game architecture

See [World Tour](world-tour.md) for the new campaign. The Frostfall details below apply to Classic.

`src/main.ts` owns one Phaser 4.3.0 game. It requests automatic renderer selection, a 424 × 240 logical viewport and crisp sampling. The parent scales proportionally with CSS and centers the wide image in portrait. The overlay and renderer occupy the same rectangle. Letterboxing is intentional. The browser Web Audio graph is independent of Phaser’s mixer.

1. BootScene loads local textures using paths from the registry relative to Vite's base. A failed texture keeps the title closed and reports its key with recovery instructions.
2. TitleScene composes the preview layers, ledge, title portrait and wordmark. CoastPreviewScene reuses the coast without the title foreground. The preview remains available separately from the playable map.
3. The title and panorama mount native controls through `src/ui/menu.ts`. The scene shutdown handler releases the update listener, keyboard handler and DOM children. The same settings and save service is available across scenes. Vite disposes the game on module replacement.

Rendering uses Phaser's [scene lifecycle](https://docs.phaser.io/api-documentation/class/scene) and the rounded pixel-art mode documented in Phaser's render configuration. Only cosmetic motion depends on render delta. The engine has its own Vite chunk for caching.

## Phase 2 simulation

BootScene conditionally imports LabScene when the development URL includes the lab parameter or the explicit lab build mode is selected. The ordinary production bundle drops the import. The lab reuses preview backgrounds, adds developer sprites, draws tracks from collision data and keeps the instruments in HTML. Its textures and DOM handlers are released on shutdown.

The controller receives one normalized snapshot per fixed tick from the input adapter. A Terrain supplies the grid, surface frames and moving obstacles. The renderer reads position, contact and pose after simulation. Physics, fixtures and action definitions have no Phaser or DOM dependency. See the [physics guide](physics.md) for units and collision assumptions. The temporary lab attempt counter belongs to the scene. The game owns a separate Run and cannot inherit lab state.

## Phase 3 gameplay

RunScene coordinates the fixed clock, Controls, gameUI and the coast renderer. Each new attempt receives the current section, a difficulty and a run ID. The engine-independent Run owns the player, damage and scoring rules, progress, defeat transition and checkpoint copy. The renderer samples the same bot paths and terrain as the simulation. No sprite coordinates or animation events drive scoring. The Phase 3 cliff canvas has been replaced with small strips in Phase 4.

A revision counter requests saves on significant events. The scene flushes the latest coherent snapshot once per update and on interruption. Shutdown aborts browser handlers and controls, removes the temporary texture and clears the overlay. The regular build excludes the lab module while sharing its controller, poses and input adapter. See [run systems](run-systems.md) for rollback and save validation.

## Phase 4 route and camera implementation

The course is one Terrain. The main track, bed paths, high shelves and bonus pockets occupy the same world. Contact follows the actual edge ID through loop crossings. The rendering code in `src/render/terrain.ts` samples the track and seabed in 256-pixel strips. The cache discards strips more than four columns away from the current one. Rings use the entry point and radius from the same path that drives contact. The HUD estimates the route from the current position for display only.

The camera keeps the horizon upright. Horizontal velocity feeds a lead of up to 98 logical pixels. Vertical movement has a 12-pixel dead zone, with speed and acceleration limits and an outer margin to keep Pebble on screen. The camera frames each loop around its centre, follows swimming at a lower vertical bias, holds on pause and resets when the active player changes. The sunset blend uses a smooth function of world x, so revisiting a location restores its lighting.

The run owns its own tick count. `iceState` uses that clock for the bridge cycle. `hazard` returns both the warning and active volumes of each icicle or grinder. Rendering and collision use the same samples. Collectibles are indexed in 256-pixel horizontal cells to limit per-tick queries.

## Phase 5 encounter

`Run.arrive` changes the active terrain and player at each boundary. Forward speed carries onto the pier. The arena starts at rest. The original controller and fixed clock handle all movement. `Harbour` advances an independent state timer while the main run clock counts only playable ticks. Relative sweeps check threats against player motion. The encounter owns its missiles and spent hearts. The run owns score, death rules, snapshots and results.

The chase and arena share RunScene. The harbour renderer uses a rolling pier view and then a fixed 424-pixel arena, with the same texture surface and animated player as traversal. The shared Web Audio context is created on interaction. Its single looping source remains active across the terrain switch. The scene resets audio on shutdown. Suspending the context freezes the loop and scheduled effects during pause. Music failure leaves the visual cues and simulation available.

## Phase 6 rendering

RunScene samples the hero after each 60 Hz simulation step. The renderer reads contact, velocity, direction and encounter state. A new actor resets the animation clock. Ground cadence follows speed, landing uses eight ticks and the slide transition takes twelve. A higher priority action can interrupt both immediately. The lab samples the same sheet without the trailing fabric simulation. No clip timing or rendering choice enters a save or collision calculation.

In Auto, `src/render/quality.ts` starts at high detail. It measures 60 active frame intervals at a time, ignoring intervals outside (0, 250] ms. Two consecutive means above 22 ms drop one level. Six below 18 ms restore one. Intermediate means clear the streak. Manual settings bypass the sampler. The choice controls scenery, light and particle density. Reduced motion independently limits movement such as idle animation and scarf flutter. Enemy warnings and interactive surfaces stay visible.

## Phase 7 presentation

On Classic, the menu passes the new Run to IntroScene. It remains stationary until the opening finishes. A monotonic clock drives four 4.5-second panels. Pause and visibility loss exclude background time. A completed first viewing writes a versioned boolean in its own storage entry. Continue restores directly in RunScene. Choosing to replace an existing run commits the new snapshot on entry to playable action. An interruption during the opening leaves the previous playable save in place.

The input adapter translates typed bindings into the existing action snapshot. The controller continues to own slide clearance, dive limits and movement. The joystick uses a single captured pointer while the action buttons track their own pointer IDs. The joystick listens for releases across the window and checks remaining touch targets on touch end or cancellation in case the browser dropped pointer events. The D-pad captures each pointer on the whole cross. Its eight sectors set horizontal and vertical bindings together so a single drag can move through diagonals. The centre releases both axes. Loss of capture clears the relevant input. Disconnect, pause and orientation changes clear held state. Gamepad gameplay resumes from neutral. Menus keep a fixed mapping so changing a gameplay button cannot strand a player on the settings screen.

The [audio guide](audio.md) describes the music and effects channels. The context is created on interaction. The blur handler listens on the window without capture, so moving keyboard focus between controls cannot suspend a song. During a pause the current source stays connected. Transitions cancel old sources and check decoded results against the requested cue before playback. Score playback has no influence on physics or story timing.

## Phase 8 · Release builds and scene lifecycle

The production game uses the Vite base URL and the names in `src/assets/registry.ts`. The portable build resolves the same names through an embedded table. This covers both Phaser textures and Web Audio fetches. Vite inlines the movement sheet, and the packager embeds the status icons, favicon and licence notices. No service worker, external delivery service or persistent asset cache is involved. Both editions run the same simulation.

The renderer resolves the positions of shoreline plants and stones once when it creates a scene. The existing pickup grid reduces the search to nearby cells. Props remain visible when the player collects an item. A paused or finished run keeps its canvas texture after one final draw. The Phaser render loop and menu input remain live. A lost WebGL context requests pause during story or play, using the same lifecycle as a hidden document. Resume is explicit. Scene shutdown removes those listeners with the other input and lifecycle handlers.
