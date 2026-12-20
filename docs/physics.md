# Physics lab

From the project root run `npm ci` then `npm run lab`. If you already have a development server, append `/?lab` to its local address. Use **Loop run** first. Hold Right until Pebble exits. Choose **Slow entry** and release the controls to see a failed attempt. Both courses use the same track and controller.

![Pebble near the top, with the solver contact and velocity displayed](evidence/apex.png)

## Controls

| Action                           | Keyboard                              | Other inputs                     |
| -------------------------------- | ------------------------------------- | -------------------------------- |
| Move or swim                     | Arrows or WASD                        | D-pad, left stick, touch arrows  |
| Jump                             | Space, release early for a lower jump | South face button or Jump        |
| Belly slide                      | Hold Shift while moving               | West face button or Slide        |
| Air dive                         | Press Shift again after takeoff       | Fresh press of the slide control |
| Pause or resume                  | P or Escape                           | Start or the pause button        |
| Advance one tick and stay paused | Period                                | Step                             |
| Start the selected preset over   | R                                     | Reset                            |
| Inspect contact geometry         | H                                     | Hitboxes                         |

The lab uses temporary health and attempt counters. Damage removes a heart, knocks Pebble back and grants two simulation seconds of protection. A fall beyond the lab bounds or losing all three hearts restarts the scenario with one fewer attempt. Reset restores all five. The pilot lab does not create a saved run. Use portrait or desktop to see all instruments. Landscape touch prioritizes the play area.

## Fourteen experiments

Edit `src/lab/courses.ts` to tune the fixtures. The query value is a zero-based preset index, so `/?lab=1` opens Slow entry. Selectors are numbered starting at 01.

| Preset                         | Try this                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------- |
| 01 Loop run                    | Accelerate from rest. Try holding slide after reaching speed.                                     |
| 02 Slow entry                  | Start at 455 px/s, release input and observe detachment and recovery.                             |
| 03 Reverse loop                | Hold Left from the opposite ridge.                                                                |
| 04 Loop jump                   | Start at 655 px/s. Jump as the wall curves up.                                                    |
| 05 Sprint                      | Accelerate, release, brake and reverse. Compare short and long jumps.                             |
| 06–08 Snow, ice and rock bowls | Compare the same curves, materials, direction changes and coast distances.                        |
| 09 Halfpipe                    | Watch two reversals, then launch along the local normal.                                          |
| 10 Crest                       | Approach the convex lip at speed and watch the contact field.                                     |
| 11 Slide gap                   | Start sliding before the arch. Release early to test clearance. Jump the thin obstacle.           |
| 12 Impact                      | Jump under the overhang and run into the vertical barrier.                                        |
| 13 Swim                        | Dive in, swim diagonally and hold Up to breach. Jump near the waterline for a second exit method. |
| 14 Machinery                   | Jump through and land on the lift. Ride the ferry or contact the teeth and moving press.          |

## How motion works

`src/physics/clock.ts` accumulates seconds and advances at 60 Hz. A frame consumes at most five ticks. Pausing clears the remainder. Each tick samples one action snapshot and uses four solver intervals, each at most 3 px of unassisted travel at the 720 px/s safety cap. Rendering interpolates centres without feeding back to the simulation. The camera stays upright.

`src/config/physics.ts` holds tuning. Positive X goes right and positive Y goes down. Speeds are in px/s and accelerations in px/s². Flat drive targets 360. The slide reference of 560 controls extra drag, with no acceleration from a stationary slide. The 600 dive cap applies when the impulse is applied. Gravity continues afterward. Jump impulse is 390, jump buffering 120 ms and late jump grace 100 ms. Swimming is capped at 300 with drag and no oxygen timer. Entry requires moving 3 px inside a volume, exit uses 3 px of extra margin and re-entry waits 90 ms.

`src/physics/surfaces.ts` builds oriented chains of lines and arcs in radians. A positive turn bends toward the playable normal. A contact stores one edge and a local arc distance s. The tangent is (cos θ, sin θ), the normal is (sin θ, −cos θ), and θ = θ₀ − κs. The centre is one collider radius r along the normal. For signed centre travel d, the edge distance is d / (1 − rκ). Joins carry the unused distance to an explicit neighbour. Crossing branches can coincide in space without swapping contact. Gravity contributes 1100 times the tangent's Y component.

The contact reaction per unit mass is v²κ / (1 − rκ) − 1100 nᵧ. Below −2 px/s² the surface would have to pull, so the controller releases contact. This small tolerance limits numerical flicker. The 76 px inside loop has a standing centre radius of 63 px, giving a top threshold near 263 px/s. The real entry must supply the climb as well as the speed at the top. No loop timer or completion trigger moves Pebble.

## Collision conventions and limits

- A 13 px radius circle contracts to 8 px on the belly, retaining its support point. The scarf, beak and trailing silhouette are visual. Stand-up tests use the expanded volume. In a low gap, releasing slide allows a slow crawl out if stopped.
- A 128 px grid indexes surfaces and solid bounds including moving travel. Air sweeps solve a directed plane crossing or the relevant quadratic root of an offset arc. Candidate points must lie on the finite segment, approach its playable side and win earliest time of impact. On a tie within 1e−7, the first candidate remains. An upward-facing landing projects relative velocity onto the tangent. Near-vertical walls and overhangs reject inward motion in flight. Attached traversal can continue around them.
- Connected tracks are one-sided with open ends. Grounded travel follows the current chain and sweeps solids. Author blocking sides, low ceilings and sharp corners as boxes. The box sweep uses finite faces and rounded corners, including penetration recovery. One-way tops accept only downward relative motion. Sinusoidal motion is approximated by the chord over each solver interval. Jumping inherits platform motion. Hazard checks sweep every local hazard separately.
- Surface recovery allows 0.25 px of shallow penetration. The separation skin is 0.001 px. Each interval allows up to five airborne collision resolutions and twelve neighbour transfers. Disconnected track ends release to flight. Avoid intersecting solids, crushing gaps, zero-length edges and arc radii at or below standing radius. A general crushing solver and arbitrary polygon maps are outside this lab.
- The debug overlay shows the circle and normal in yellow, the tangent in red and collidable paths in pink. Velocity is world-relative. Ground speed is signed along the track. Reaction is the contact acceleration. The FPS field is Phaser's live render estimate, independent of simulation rate.

## Course contacts in Phase 4

The first and second rings have inside radii of 76 and 73 world pixels. The approach carries downhill speed into a full 2π arc. The entrance and exit have distinct neighbours at the same coordinates. A missed jump can land on a supporting path under a ledge. Gold warnings mark active threats. The teeth remain damaging regardless of speed.

At a marked grate, Down releases the main contact and sets a minimum downward speed of 80 px/s. Collision ignores only the departing surface for the first substep to clear the one-way tolerance. All further motion follows gravity, water and the ordinary solver. A bridge opening has the same release rule. When braking reverses the sign on a slope, the controller uses the rest of that substep for propulsion. Discarding this fraction could leave a player pushing against gravity without advancing after a hit.

## Skipper Bay

At 60 Hz with four substeps, only water marked `skim` supports a held belly slide. On the banks, downhill slides use 1.24 times the tangential gravity component. A held dive into a descending slope can carry 72% of the normal impact component into the speed calculation. Within 850 px of either approach a low-speed flipper stroke works toward 285 px/s with continued forward input.

Entry requires at least 340 px/s horizontally while descending. The tucked radius rides the waterline. Drag costs 38 px/s each second. Opposing input adds braking. Jumping leaves the surface immediately. Releasing Slide or losing speed gives way to ordinary air and swim physics. The far bank uses the same swept collision as other surfaces. For 0.85 s after bank contact, jump on level or rising ground at 230 px/s or more to direct 80% of speed horizontally and 60% upward before the standard jump impulse. The vector retains its original magnitude before the impulse. The 720 px/s cap still applies. The kick is consumed on jump and cleared on damage, spawn or swimming.
