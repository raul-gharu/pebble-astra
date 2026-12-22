# Playing Frostfall Coast

See [World Tour](world-tour.md) for the new campaign. The Frostfall details below apply to Classic.

Pick **Classic** on the title screen. A second confirmation protects an unfinished run if one exists. **Continue** keeps its mode. Use **View coast** to visit the scenery without changing your run.

![The first route choice](evidence/phase4/fork.png)

## Find a line through the ice

Follow the stones to the right. Hold Shift while moving to slide through a Frostbot. Jump over spikes where the trail bends upward. A descending stomp bounces Pebble back up. Press Shift in the air for a diagonal dive. Look for a warning mark before a charge or hop. Swimmers can steer vertically and stay below the surface indefinitely. If you get hit, the flicker marks two seconds of protection. You can turn on reduced motion for a steady translucent recovery pose.

| Rule                       | Standard                                    | Easy                                          |
| -------------------------- | ------------------------------------------- | --------------------------------------------- |
| Starting health            | 3 hearts                                    | 5 hearts                                      |
| Lives                      | 5                                           | Unlimited                                     |
| Each of four flags          | Fill hearts and record checkpoint            | Fill hearts and record checkpoint             |
| Death or confirmed restart | Spend a life and return to the last flag    | Restore the last flag or the start            |
| Collect 100, 200, … stones | Gain one life per threshold in this attempt | No life limit                                 |
| Enemy attacks              | Normal                                      | Shorter reach, more warning and recovery time |

One stone is worth 100 points, regardless of colour. Defeating a bot earns 200. Collecting a heart while injured restores one heart. You can leave a spare heart for later if already at full health. There is no time bonus. The timer counts 60 active simulation ticks per second. Pausing, defeat transitions and results do not add time.

![Swimming among the ruins](evidence/phase4/depths.png)

Both modes restore the last flag’s score, time, items and enemies with full hearts. Standard spends one life on death or restart. If that was the last life and you reached a flag, you get five fresh lives at that flag. Before the first flag, losing the last life ends the run. The same 100-stone milestone can only grant one extra life across retries at a flag. Defeating Captain Blubber awards 1,000 points, shows the totals and offers **Retry** or **Title**.

## Opening and controls

The first opening is four scenes of 4.5 seconds each. The active run clock starts after the story. Pause or resume using Escape, P, Start or the story button. Finishing the opening stores the separate `pebble.intro.v1` flag. Later Classics show **Skip**. Returning to an unfinished run, retrying and restarting enter play directly. Losing storage access can make the first viewing repeat on a later visit.

In **Settings → Controls**, choose **Keyboard** or **Gamepad**, select one of seven actions and press a new key or button. Assigning an occupied input swaps the two actions. Reset defaults restores the selected device. Escape cancels assignment. Arrows and Escape are always available in play. Menus retain Tab and Enter, or the D-pad, south to choose and east to go back. The left stick keeps a 22% deadzone. Disconnecting a controller pauses play. Release held controls before resuming.

Drag the joystick with one thumb and use **Slide** or **Jump** with the other. Tap **Pause → Use D-pad → Resume** to switch to an eight-way pad. Drag between arrows to swim diagonally. Return to the centre or lift your thumb to stop steering. Tap **Pause → Use joystick → Resume** to switch back. This browser remembers your choice, including a previously saved D-pad preference. **Settings → Controls** also lets you change layouts. Swap sides, choose 90%, 100% or 110% size and choose 55%, 70%, 85% or 100% opacity. High contrast keeps the buttons opaque. Portrait places them below the wide game view. Enable **Always show touch** to use these controls on a desktop.

Slide is held by default. **Toggle slide** latches the input until another press or a control reset. Diving still needs a fresh press. **Boss shake** adds a small, brief jolt on successful hits. It defaults off and reduced motion disables it. A fullscreen option appears on browsers that expose the standard API.

## Saving and continuing

Pause with Escape, P, Start or the pause control. **Save & quit** returns to the title after confirmation. Leaving the tab pauses the run and clears held controls. Resume must be explicit. **Restart attempt** asks before spending a life in Standard.

The game keeps one unfinished run and separate preferences in the current browser profile and site origin. Keep the same browser, address and port. A different port or changing between localhost and 127.0.0.1 creates a different origin. Losing access to browser storage shows a warning. The current session can still play, but progress may disappear on reload. Clearing site data erases the run, settings and opening flag.

Continue places Pebble at the last safe point reached, at rest. A jump, slide or long stretch between safe spots can put you some distance back. The last committed hearts, lives, points, stones, timer and defeated enemies follow you. Crossing an already active flag gives no refill. Winning the fight or reaching game over clears the run and keeps settings. There is no account, cloud sync, best-time history or leaderboard.

## Implementation notes

- `src/config/rules.ts` centralizes the mode values and scoring. `src/entities/bots.ts` derives patrol, warning, attack and recovery positions from each bot's origin, mode and active tick. Swept contact uses relative player and enemy movement. The current slide and dive thresholds are 110 horizontal pixels per second and 140 total pixels per second respectively.
- `src/systems/run.ts` commits a playable reset before the 42-tick defeat banner. Both modes restore the latest checkpoint. The optional save fields `refills` and `peakAwards` track five-life refills and the highest stone milestone already rewarded. Movement uses the same physics in both modes.
- `pebble.run.v1` stores a versioned run snapshot with the run ID, level, content version, mode, hearts, lives, earned lives, deaths, safe anchor, current progress and optional checkpoint progress. Progress includes active ticks, score, stones, awards and the taken, defeated and flag IDs. `pebble.settings.v1` keeps reduced motion, high contrast, detail level and the option to always show touch buttons, along with volume, input mappings, slide preference, shake and touch layout.
- Writes happen on entry, every 360 active ticks, at checkpoints, on damage, life changes, restart, pause, tab interruption, exit and completion. If a browser closes between writes, the last successful write wins. The game never serializes raw actor coordinates, contact frames or transient knockback.
- `src/systems/progress.ts` checks types, finite bounded integers, known anchor and item IDs, duplicates, score and award arithmetic, life totals, flag order and checkpoint consistency. Invalid and incompatible saves are ignored. A changed map version will invalidate a saved run. No migration is offered yet. If a write fails, the game tries to remove stale run data and retains the new state in memory. A browser that refuses all access can prevent removal as well.
- [Harbour saves](harbour.md) add phase, hit count and consumed pier hearts.

## Skipper Bay save migration

The `coast-skim.2` course accepts the preceding `coast-p4.1` and `coast-skim.1` revisions. Flags at 5,800 and 11,180 precede the two original flags. Old checkpoints retain their physical locations at 16,600 and 33,600. For a save between newly added flags, use the progress at the saved location for the latest crossed flag. All routes activate each flag once. Both modes restart on safe main ice. Both progress lists translate the relocated Snowhopper. Five displaced land and upper resume points move to preceding safe ground on the same route. Old pickup IDs remain valid. Both storage and direct restore validate the translated snapshot, including scores and duplicate awards. A different origin or browser has its own local storage.
