# Music and sound effects

Open [the soundtrack player](soundtrack.html) after extracting the project. It uses the WAVs under `public/assets/music`. Select a track, then enable Loop and seek near the end to audition the transition. The game loops the title, Classic stage and boss themes, and all World Tour stage and battle music.

| Cue       | Track               |  BPM | Length | Arrangement                                                       |
| --------- | ------------------- | ---: | -----: | ----------------------------------------------------------------- |
| title     | Scarlet Scarf  |  120 |   32 s | 16 bars of bright brass and syncopated jazz fusion        |
| intro     | The Missing Pebbles | 106⅔ |   18 s | Four pairs of bars, one per storyboard                            |
| frostfall | Frostfall Funk      |  150 | 76.8 s | 48 bars with a quieter bridge, answering brass and doubled return |
| boss      | Seal the Deal       |  160 |   48 s | 32 bars in D minor shared by chase and arena                      |
| victory   | Cool as Ice         |  144 | 6.67 s | Four-bar results fanfare                                          |
| gameover  | Slippery Situation  |   96 |  7.5 s | Three descending bars after the last life                         |

## Listening and volume

Interact with the title using a click, tap or key to enable Web Audio. Some browsers require that gesture even with a connected gamepad. **Settings → Audio** sets Master, Music and Effects independently. Each defaults to 75%. At matching slider positions the effects channel uses half the music channel’s gain (−6.02 dB). This includes menu sounds, environmental effects and weapons. Saved settings remain independent. Select a channel repeatedly to lower it by 25 percentage points to mute, then select again to return to 100%. Pause also freezes the audio clock. Resume explicitly after returning to a hidden tab.

The visual cues work without sound. If music is missing, check site audio permissions, the output device, both relevant volume settings and the local WAV request in browser tools. A failed music request leaves the run playable. Re-entering a cue retries a failed fetch.

## Editing and replacing a cue

1. Run `npm ci` with Node 24. Edit `scripts/coast-score.mjs` or `scripts/boss-score.mjs`. Pitch values are MIDI note numbers. Start and duration are measured in sixteenth notes. The string charts use one letter per bar with a root and four upper voices. Noise comes from a fixed seed. The renderer wraps the release and echo of looped material across the first beat.
2. Run `npm run audio:generate`. This rebuilds five Classic cues and six battle cues. The stereo title and stage tracks are kept intact. The renderer produces 24 kHz mono PCM with 16-bit samples. Run `npm run validate:levels` to check format, duration, signal level and the amplitude step across each endpoint.
3. To use another original or licensed recording, remove the corresponding write step, replace the WAV or update the path in `src/assets/registry.ts` and update the validation rules as needed. Keep the new level ID in the level metadata and retain the common boss cue. Record source and terms in [the manifest](../ASSET_LICENSES.md). Keep the offline player labels and durations in sync.
4. Audition the loop, mute each channel, interrupt playback, resume, enter the harbour and check that the same source survives the arena change. Check the results and last-life cues once each. Verify any alternative encoding on the actual target browsers.

## Runtime

`src/audio/score.ts` creates one context with separate gain controls. It decodes and caches each requested cue, checks the requested ID again after decoding and stops the previous source before starting another. The story requests coast music ahead of play. The harbour cue loads near the final approach. Title and preview share a loop. All routes keep the same level theme. The fifth hit stops the boss theme for the breakdown and victory effects. Results start the fanfare.

`src/audio/effects.ts` caches short sounds, including a sampled pistol shot. Each row gives start and duration in seconds, initial and final frequency in Hz, amplitude and optional noise blend. The first request renders the sound into a reusable buffer. At most eight effect sources play concurrently. The pistol has a 45 ms cooldown, stone chimes have 55 ms and other effects have 90 ms. A single scrape loops during grounded slides. Fixed-step comparisons trigger jumps, dives, water transitions, bubbles, damage, robot clatter, pickups, flags, extra lives, boss hits and recovery of the stones. Menu selections have confirm and cancel sounds. Changing scenes clears active run effects.

## World Tour arrangements

Select **Jukebox** at the title to browse all 21 looping cues. Choose Next or Previous to start another track. Stop and Play restart a track from the beginning. Back restores Scarlet Scarf.

| Region | Act 1 | Act 2 | Act 2 BPM | Battle |
| --- | --- | --- | ---: | --- |
| Frostbite Coast | Northbound | Icebreaker | 156.8 | Brass Knuckles |
| Coral Current | Reef Runner | Moonpool | 120 | Undertow |
| Neon Harbour | Harbour Lights | Midnight Freight | 139.85 | Heavy Machinery |
| Avalanche Heights | Whiteout Express | Slipstream | 173.75 | Howl at the Summit |
| Molten Foundry | Full Steam | Pressure Drop | 157.14 | Boiling Point |
| Midnight Citadel | Stars Below | Perihelion | 152 | The Last Eclipse |

Act 2 opens with a familiar phrase from the first act. Listen for the half-time snare in Pressure Drop and the lighter rim and bell accents in Moonpool. Each chart in `scripts/reprise.py` controls the phrase order, breakdown, kick and bass patterns. The synth doubles notes identified in the bass register. The delay wraps through the loop point. Four regions lift both pitch and tempo. Coral Current and Midnight Citadel keep the original pulse.

Run `python3 scripts/reprise.py` at the repository root with NumPy, SciPy and FFmpeg to rebuild just `reprise0.mp3` through `reprise5.mp3` at 48 kHz stereo, 192 kbps. The six `tour*.mp3` masters are read-only inputs. The renderer matches each pair's RMS level before encoding. After encoding, the mono RMS difference was under 0.4 dB for every pair. If a reprise fails to decode, playback falls back to that world's Act 1 theme.

The Sound prompts in `scripts/encore.json` specify the title followed by the six stages in map order. The ready-to-play files are in the repository. For replacement stereo masters, provide 48 kHz signed 16-bit WAVs named `title.wav` and `tour0.wav` through `tour5.wav` to `python3 scripts/encore.py <directory>` with NumPy, SciPy and FFmpeg installed. The script trims to the target bar counts and blends the joins. Verify the tempo and loop by ear after replacing any recording.

The six faster battle arrangements draw on the earlier regional melodies. Edit `src/tour/music.ts` and run `node scripts/ports.mjs` for the mono 24 kHz battle WAVs. The second flag in Act 2 primes that region’s fight music. If decoding fails, the stage can use the earlier synthesized tune and the battle can use the Classic boss cue. The player caches up to four decoded tracks and fades the outgoing source over 90 ms.

## Desert Eagle-style shot

Vite embeds `src/audio/desert-eagle.wav` in both editions. The first trigger reads the sample directly, without a separate network request. The browser reuses one buffer and varies playback speed by up to 3.5%. Preserve the 44-byte PCM WAV header, mono 24 kHz sample rate and 16-bit little-endian format when replacing the file. The tests check attack, tail and sustained rapid-fire energy at 12 shots per second. The mix leaves transient detail audible above quieter passages.
