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
  const song = tunes[w]!,
    rate = 22050,
    beat = Math.round((rate * 60) / song.bpm),
    size = beat * 64;
  const buffer = ctx.createBuffer(1, size, rate),
    out = buffer.getChannelData(0),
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
      put(start + i, v * (1 - i / n) ** 3);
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
    for (const [at, offset] of [
      [0, 0],
      [0.75, 12],
      [1.5, 7],
      [2, 0],
      [2.75, 7],
      [3.5, 12],
    ] as const)
      note(b + at, root + offset, 0.53, 0.24, 0);
    for (const a of [0, 7, w === 1 ? 16 : 15])
      for (const step of [0.5, 1.75, 3.25])
        note(b + step, root + 12 + a, 0.74, 0.071, 1);
    for (let j = 0; j < 8; j++) {
      const k = song.hook[(8 * (bar % 2) + j + (bar > 7 ? 4 : 0)) % 16]!;
      if (k < 0) continue;
      const lift = bar % 4 === 2 ? 5 : bar % 4 === 3 ? 7 : 0;
      note(
        b + j * 0.5,
        song.key + 24 + k + lift,
        j % 3 === 0 ? 0.72 : 0.44,
        0.147,
        2,
      );
      if (bar > 7 && j % 2)
        note(b + j * 0.5 + 0.25, song.key + 12 + k + lift, 0.25, 0.093, 2);
    }
  }
  return buffer;
}
