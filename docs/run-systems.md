# Playing Frostfall Coast in Phase 5

Pick **New Game** on the title screen. A second confirmation protects an unfinished run if one exists. **Continue** keeps its mode. Use **View coast** to visit the scenery without changing your run.

![The first route choice](evidence/phase4/fork.png)

## Find a line through the ice

Follow the stones to the right. Hold Shift while moving to slide through a Frostbot. Jump over spikes where the trail bends upward. A descending stomp bounces Pebble back up. Press Shift in the air for a diagonal dive. Look for a warning mark before a charge or hop. Swimmers can steer vertically and stay below the surface indefinitely. If you get hit, the flicker marks two seconds of protection. You can turn on reduced motion for a steady translucent recovery pose.

| Rule                       | Standard                                    | Easy                                          |
| -------------------------- | ------------------------------------------- | --------------------------------------------- |
| Starting health            | 3 hearts                                    | 5 hearts                                      |
| Lives                      | 5                                           | Unlimited                                     |
| Each of two flags          | Fill hearts once in this attempt            | Fill hearts and record checkpoint             |
| Death or confirmed restart | Spend a life, restart from the beginning    | Restore the last flag or the start            |
| Collect 100, 200, … stones | Gain one life per threshold in this attempt | No life limit                                 |
| Enemy attacks              | Normal                                      | Shorter reach, more warning and recovery time |

One stone is worth 100 points, regardless of colour. Defeating a bot earns 200. Collecting a heart while injured restores one heart. You can leave a spare heart for later if already at full health. There is no time bonus. The timer counts 60 active simulation ticks per second. Pausing, defeat transitions and results do not add time.

![Swimming among the ruins](evidence/phase4/depths.png)

Standard resets points, elapsed time, items, enemies, flags and the award counter when a life is spent. Earned lives stay in the life total. With no lives left, choose **Restart** for five new lives or **Title**. Easy restores the checkpoint's score, time, items and enemies with full hearts. It discards progress beyond that flag. Defeating Captain Blubber awards 1,000 points, shows the totals and offers **Retry** or **Title**.

## Saving and continuing

Pause with Escape, P, Start or the pause control. **Save & quit** returns to the title after confirmation. Leaving the tab pauses the run and clears held controls. Resume must be explicit. **Restart attempt** asks before spending a life in Standard.

The game keeps one unfinished run and separate preferences in the current browser profile and site origin. Keep the same browser, address and port. A different port or changing between localhost and 127.0.0.1 creates a different origin. Losing access to browser storage shows a warning. The current session can still play, but progress may disappear on reload. Clearing site data erases both the run and settings.

Continue places Pebble at the last safe point reached, at rest. A jump, slide or long stretch between safe spots can put you some distance back. The last committed hearts, lives, points, stones, timer and defeated enemies follow you. Crossing an already active flag gives no refill. Winning the fight or reaching game over clears the run and keeps settings. There is no account, cloud sync, best-time history or leaderboard.

## Implementation notes

- `src/config/rules.ts` centralizes the mode values and scoring. `src/entities/bots.ts` derives patrol, warning, attack and recovery positions from each bot's origin, mode and active tick. Swept contact uses relative player and enemy movement. The current slide and dive thresholds are 110 horizontal pixels per second and 140 total pixels per second respectively.
- `src/systems/run.ts` commits a playable reset before the 42-tick defeat banner. Easy copies the latest checkpoint. Standard starts fresh with the remaining life total. Movement uses the same physics in both modes.
- `pebble.run.v1` stores a versioned run snapshot with the run ID, level, content version, mode, hearts, lives, earned lives, deaths, safe anchor, current progress and optional checkpoint progress. Progress includes active ticks, score, stones, awards and the taken, defeated and flag IDs. `pebble.settings.v1` keeps reduced motion, high contrast, detail level and the option to always show touch buttons, along with master, music and effects volume.
- Writes happen on entry, every 360 active ticks, at checkpoints, on damage, life changes, restart, pause, tab interruption, exit and completion. If a browser closes between writes, the last successful write wins. The game never serializes raw actor coordinates, contact frames or transient knockback.
- `src/systems/progress.ts` checks types, finite bounded integers, known anchor and item IDs, duplicates, score and award arithmetic, life totals, flag order and checkpoint consistency. Invalid and incompatible saves are ignored. A changed map version will invalidate a saved run. No migration is offered yet. If a write fails, the game tries to remove stale run data and retains the new state in memory. A browser that refuses all access can prevent removal as well.
- [Harbour saves](harbour.md) add phase, hit count and consumed pier hearts. Full control customization, story scenes, and remaining audio are scheduled for later phases.
