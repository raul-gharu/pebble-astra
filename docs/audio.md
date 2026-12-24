# Music and sound effects

Open [the soundtrack player](soundtrack.html) after extracting the project. It uses the WAVs under `public/assets/music`. Select a track, then enable Loop and seek near the end to audition the transition. In the game, only the title, coast and harbour themes repeat.

| Cue       | Track               |  BPM | Length | Arrangement                                                       |
| --------- | ------------------- | ---: | -----: | ----------------------------------------------------------------- |
| title     | Pebble’s Adventure  |  120 |   32 s | 16 bars of electric piano, plucked bass and bell responses        |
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
2. Run `npm run audio:generate`. This overwrites all six tracks. The renderer produces 24 kHz mono PCM with 16-bit samples. Run `npm run validate:levels` to check format, duration, signal level and the amplitude step across each endpoint.
3. To use another original or licensed recording, remove the corresponding write step, replace the WAV or update the path in `src/assets/registry.ts` and update the validation rules as needed. Keep the new level ID in the level metadata and retain the common boss cue. Record source and terms in [the manifest](../ASSET_LICENSES.md). Keep the offline player labels and durations in sync.
4. Audition the loop, mute each channel, interrupt playback, resume, enter the harbour and check that the same source survives the arena change. Check the results and last-life cues once each. Verify any alternative encoding on the actual target browsers.

## Runtime

`src/audio/score.ts` creates one context with separate gain controls. It decodes and caches each requested cue, checks the requested ID again after decoding and stops the previous source before starting another. The story requests coast music ahead of play. The harbour cue loads near the final approach. Title and preview share a loop. All routes keep the same level theme. The fifth hit stops the boss theme for the breakdown and victory effects. Results start the fanfare.

`src/audio/effects.ts` caches short sounds, including a sampled pistol shot. Each row gives start and duration in seconds, initial and final frequency in Hz, amplitude and optional noise blend. The first request renders the sound into a reusable buffer. At most eight effect sources play concurrently. The pistol has a 45 ms cooldown, stone chimes have 55 ms and other effects have 90 ms. A single scrape loops during grounded slides. Fixed-step comparisons trigger jumps, dives, water transitions, bubbles, damage, robot clatter, pickups, flags, extra lives, boss hits and recovery of the stones. Menu selections have confirm and cancel sounds. Changing scenes clears active run effects.

## World Tour arrangements

Each region uses a 16-bar loop. The tempos in world order are 145, 116, 129, 158, 136 and 154 BPM. Edit the bass roots, call and response phrases, electric piano voicings, percussion and synth envelopes in `src/tour/music.ts`. Run `node scripts/ports.mjs` to regenerate just the six 24 kHz mono WAV files. `npm run audio:generate` includes those files and the Classic cues. The browser decodes the selected file into the music bus. A failed load or decode uses the arrangement directly. The pistol, impacts, surface contacts and boost sounds use the effects bus.

## Desert Eagle-style shot

Vite embeds `src/audio/desert-eagle.wav` in both editions. The first trigger reads the sample directly, without a separate network request. The browser reuses one buffer and varies playback speed by up to 3.5%. Preserve the 44-byte PCM WAV header, mono 24 kHz sample rate and 16-bit little-endian format when replacing the file. The tests check attack, tail and sustained rapid-fire energy at 12 shots per second. The mix leaves transient detail audible above quieter passages.
