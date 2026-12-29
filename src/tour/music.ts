// Two eight-bar phrases. Degrees and bass roots are in semitones. A negative
// beat leaves air for the rhythm section. Render once and loop on the audio clock.
const tunes = [
  {
    bpm: 145,
    key: 39,
    bass: [0, 5, 7, 5, 0, 5, 10, 7],
    hook: [7, -1, 12, 14, 15, -1, 12, 10, 7, 5, 3, 5, 7, -1, 5, 3],
  },
  {
    bpm: 116,
    key: 38,
    bass: [0, 5, 9, 7, 4, 5, 2, 7],
    hook: [4, -1, 7, 9, -1, 12, 11, 9, 7, 4, 2, -1, 4, -1, 7, 2],
  },
  {
    bpm: 129,
    key: 37,
    bass: [0, 0, 8, 10, 0, 3, 5, 7],
    hook: [0, 12, -1, 10, 7, 5, 7, -1, 3, 7, 10, 12, -1, 15, 14, 10],
  },
  {
    bpm: 158,
    key: 41,
    bass: [0, 7, 8, 10, 3, 5, 8, 7],
    hook: [12, 10, 7, 3, 5, 7, 10, -1, 14, 15, 14, 10, 12, -1, 7, 10],
  },
  {
    bpm: 136,
    key: 36,
    bass: [0, 1, 0, 5, 8, 7, 5, 1],
    hook: [0, 0, -1, 7, 6, 5, 3, 0, 12, -1, 10, 7, 6, 5, 1, -1],
  },
  {
    bpm: 154,
    key: 38,
    bass: [0, 8, 3, 10, 0, 5, 8, 7],
    hook: [12, 7, 15, 14, 12, 10, 7, -1, 3, 10, 7, 14, 12, 15, 19, 17],
  },
];
export function soundtrack(ctx: AudioContext, w: number) {
  const samples = arrange(w);
  const buffer = ctx.createBuffer(1, samples.length, 24000);
  buffer.getChannelData(0).set(samples);
  return buffer;
}
// Four-bar answers in the upper voice. Each port has its own turnaround.
const answers = [
  [15, 14, 12, 7, 10, 12, 17, 15, 14, 10, 7, 5, 3, 7, 12, 10],
  [11, 12, 14, 16, 12, 7, 9, 4, 7, 9, 11, 14, 12, 9, 7, 4],
  [7, 10, 14, 12, 10, 7, 3, 0, 3, 5, 6, 7, 10, 12, 15, 14],
  [19, 17, 15, 12, 14, 10, 7, 10, 14, 15, 19, 17, 15, 10, 7, 12],
  [7, 8, 7, 3, 0, 3, 7, 12, 13, 12, 10, 8, 7, 6, 5, 1],
  [19, 15, 14, 12, 7, 10, 14, 15, 17, 15, 19, 22, 19, 17, 14, 7],
];
export const battleBpm = [166, 138, 156, 172, 150, 164];
export function arrange(w: number, battle = false) {
  const song = tunes[w]!,
    rate = 24000,
    beat = Math.round((rate * 60) / (battle ? battleBpm[w]! : song.bpm)),
    size = beat * 64;
  const out = new Float32Array(size),
    tau = Math.PI * 2;
  let seed = 234 + w;
  function put(i: number, v: number) {
    const j = i % size;
    out[j] = out[j]! + v;
  }
  function note(
    at: number,
    pitch: number,
    duration: number,
    gain: number,
    voice: number,
  ) {
    const n = Math.round(beat * duration),
      f = (440 * 2 ** ((pitch - 69) / 12) * tau) / rate;
    const start = Math.round(at * beat);
    for (let i = 0; i < n; i++) {
      const time = i / n,
        theta = i * f;
      const env = Math.min(1, i / 86) * (1 - time) ** (voice === 0 ? 1 : 2);
      let sample = Math.sin(theta);
      if (voice === 0)
        sample += 0.23 * Math.sin(2 * theta) + 0.17 * Math.sin(3 * theta);
      if (voice === 1)
        sample += 0.35 * Math.sin(2.003 * theta) + 0.1 * Math.sin(4 * theta);
      if (voice === 2)
        sample =
          Math.sin(
            theta +
              (0.8 + w * 0.09) *
                Math.sin(theta * (w === 1 ? 3 : 2)) *
                (1 - time),
          ) +
          0.21 * Math.sin(1.008 * theta) +
          0.13 * Math.sign(sample);
      // A bell on the coast, mallets in the reef, reed and brass inland.
      if (voice === 3) {
        const partial = [3.01, 4.02, 2.002, 1.997, 1.5, 2.51][w]!;
        sample =
          Math.sin(theta + 0.24 * Math.sin(theta * partial) * (1 - time)) +
          0.3 * Math.sin(partial * theta) * (1 - time) +
          0.16 * Math.sin(theta * 1.006);
      }
      if (voice === 0)
        sample += 0.31 * Math.sin(4 * theta) * Math.exp(-time * 13);
      const v = sample * gain * env;
      put(start + i, v);
      if (voice === 2) put(start + i + Math.round(beat * 0.75), v * 0.28);
    }
  }
  function hit(at: number, type: number) {
    const n = Math.floor(rate * [0.24, 0.18, 0.076][type]!),
      start = Math.round(at * beat);
    for (let i = 0; i < n; i++) {
      const t = i / rate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      const v =
        type === 0
          ? 0.42 * Math.sin(tau * (53 * t - 1.93 * Math.exp(-55 * t)))
          : type === 1
            ? 0.19 * noise + 0.13 * Math.sin(tau * 178 * t)
            : 0.068 * noise;
      put(start + i, v * Math.min(1, i / 18) * (1 - i / n) ** 3);
    }
  }
  for (let bar = 0; bar < 16; bar++) {
    const b = bar * 4,
      root = song.key + song.bass[bar % 8]!;
    for (const step of w === 2
      ? [0, 1, 2, 3]
      : w === 1
        ? [0, 1.75, 2.5]
        : [0, 0.75, 2, 2.75])
      hit(b + step, 0);
    for (const step of [1, 3]) hit(b + step, 1);
    for (let j = 0; j < 8; j++)
      hit(b + j / 2 + (j % 2 && w === 1 ? 0.063 : 0), 2);
    if (bar % 4 === 3)
      for (let j = 0; j < 3; j++) hit(b + 3.25 + 0.25 * j, j === 1 ? 2 : 1);
    // Battle variation. A low octave reply, a different snare pickup in
    // each port and a rising brass answer over the second eight bars.
    if (battle) {
      for (const z of [0, 1.5, 2.75]) {
        note(b + z, root + 12, 0.38, 0.105, 2);
        note(b + z, root + 19, 0.3, 0.066, 1);
      }
      const pattern = [
        [2, 6, 11],
        [1, 7, 13],
        [3, 5, 14],
        [2, 7, 9, 14],
        [6, 10, 15],
        [3, 7, 10, 13],
      ][w]!;
      for (const k of pattern) {
        hit(b + k / 4, k >= 13 ? 1 : 2);
        if (bar % 4 === 2 || bar >= 12)
          note(b + k / 4, root + 24 + (k % 2 ? 7 : 12), 0.33, 0.11, 3);
      }
      if (bar % 4 === 3)
        for (const [j, n] of [0, 7, 12, 15].entries())
          note(b + 2 + j * 0.5, root + 12 + n, 0.52, 0.15, 2);
    }
    const chorus = battle ? bar < 6 || bar >= 10 : bar >= 8 && bar < 14;
    const turnaround = bar % 4 === 3;
    const swing = w === 1 ? 0.052 : w === 4 ? 0.029 : 0.019;
    const bass = chorus
      ? [0, 3, 5, 7, 8, 11, 14]
      : w === 1
        ? [0, 3, 6, 9, 11, 14]
        : [0, 3, 6, 8, 11, 14];
    for (const [j, sub] of bass.entries()) {
      const offset =
        turnaround && sub === 14
          ? song.bass[(bar + 1) % 8]! - song.bass[bar % 8]! - 1
          : (chorus ? [0, 12, 10, 7, 0, 7, 12] : [0, 12, 7, 0, 7, 12])[j]!;
      note(
        b + sub / 4 + (sub % 2 ? swing : 0),
        root + offset,
        sub === 3 ? 0.27 : 0.51,
        0.228,
        0,
      );
    }
    // Electric piano shells and clipped offbeat sevenths.
    const major = w === 1 || [3, 8, 10].includes(song.bass[bar % 8]!);
    for (const a of [major ? 4 : 3, 7, major ? 11 : 10, 14])
      for (const step of bar % 2 ? [0.5, 2.25, 3.5] : [0.5, 1.75, 3.25])
        note(b + step, root + 12 + a, step === 0.5 ? 0.89 : 0.49, 0.052, 1);
    for (let j = 0; j < 8; j++) {
      const slot = 8 * (bar % 2) + j;
      const answer = battle ? bar % 4 < 2 : bar % 4 >= 2;
      const k = (answer ? answers[w]! : song.hook)[slot]!;
      if (k < 0 || (turnaround && j === 6) || (bar === 7 && j > 3)) continue;
      const at = b + j * 0.5 + (j % 2 ? swing : 0);
      const lift = chorus && j % 3 === 1 ? 12 : 0;
      note(
        at,
        song.key + 24 + k + lift,
        j % 3 === 0 ? 0.78 : 0.43,
        answer ? 0.176 : 0.134,
        answer ? 3 : 2,
      );
      if (chorus && j % 2 === 1)
        note(at + 0.234, song.key + 12 + k, 0.24, 0.103, 2);
      if (bar % 4 === 1 && j % 2 === 0)
        note(at + 0.25, root + 19 + (j === 4 ? 5 : 0), 0.38, 0.075, 3);
    }
    if (turnaround) {
      for (const j of [0, 1, 3])
        note(b + 3 + j * 0.25, root + 19 + j * 2, 0.23, 0.096, 3);
    }
  }
  // Circular room taps preserve the loop around the first downbeat.
  const dry = out.slice(),
    tap = Math.round(beat * 0.375);
  for (let i = 0; i < size; i++) {
    const v =
      dry[i]! +
      0.086 * dry[(i + size - tap) % size]! +
      0.055 * dry[(i + size - 2 * tap) % size]!;
    out[i] = 0.84 * Math.tanh(v * 1.22);
  }
  return out;
}
