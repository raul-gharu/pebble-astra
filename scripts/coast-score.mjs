import { argv } from "node:process";
// Frostfall songbook. MIDI pitches, gestures in sixteenths. No sampled sound.
import { writeFileSync } from "node:fs";
const hz = 24000,
  pi = 2 * Math.PI,
  sin = Math.sin;
let noiseSeed = 381072;
const noise = () =>
  (noiseSeed = (Math.imul(noiseSeed, 1664525) + 1013904223) >>> 0) /
    2147483648 -
  1;
function session(name, bpm, bars, loop = false) {
  const step = (hz * 15) / bpm,
    mix = new Float64Array(Math.round(16 * bars * step));
  function add(n, v) {
    if (loop || n < mix.length) mix[n % mix.length] += v;
  }
  function note(at, pitch, beats, voice, volume) {
    const start = Math.round(at * step),
      f = 440 * 2 ** ((pitch - 69) / 12),
      seconds = (beats * step) / hz;
    const [rise, tail] = {
      keys: [0.004, 0.27],
      bell: [0.003, 0.38],
      bass: [0.002, 0.046],
      brass: [0.026, 0.09],
      reed: [0.014, 0.076],
      guitar: [0.002, 0.062],
      pad: [0.09, 0.29],
    }[voice];
    let p = 0;
    for (let i = 0; i < (seconds + tail) * hz; i++) {
      const t = i / hz,
        env =
          Math.min(1, t / rise) * Math.min(1, (seconds + tail - t) / tail) ** 2;
      p +=
        ((pi * f) / hz) *
        (1 +
          (voice === "reed" || voice === "brass"
            ? 0.004 * sin(35 * t) * Math.min(1, t * 6) -
              0.038 * Math.exp(-90 * t)
            : 0));
      const bite = Math.exp(-t * 12);
      let v;
      switch (voice) {
        case "bass":
          v =
            (sin(p + 0.44 * bite * sin(2 * p)) +
              0.39 * sin(p * 2) +
              0.17 * sin(3 * p) +
              0.19 * bite * sin(5 * p)) *
            Math.exp(-2.2 * t);
          break;
        case "brass":
          v =
            (sin(p) +
              0.62 * sin(2 * p) +
              0.31 * sin(3 * p) +
              0.24 * sin(4 * p) +
              0.11 * sin(5 * p)) *
            (0.68 + 0.32 * bite);
          break;
        case "reed":
          v =
            sin(p + 0.38 * sin(2 * p)) +
            0.21 * sin(2 * p) +
            0.16 * sin(3.004 * p) +
            0.095 * sin(5 * p);
          break;
        case "keys":
          v =
            (sin(p + 0.64 * bite * sin(3 * p)) +
              0.31 * sin(p * 1.003) +
              0.18 * bite * sin(5.02 * p)) *
            Math.exp(-2.8 * t);
          break;
        case "pad":
          v = sin(p) + 0.58 * sin(1.003 * p) + 0.28 * sin(2.01 * p);
          break;
        case "guitar":
          v =
            (sin(p) +
              0.57 * sin(2 * p) +
              0.45 * sin(3 * p) +
              0.22 * sin(5 * p) +
              0.21 * sin(7 * p) +
              noise() * 0.13 * bite) *
            Math.exp(-15 * t);
          break;
        case "bell":
          v =
            (sin(p) + 0.34 * sin(2.01 * p) + 0.15 * sin(4.23 * p)) *
            Math.exp(-4 * t);
          break;
      }
      add(start + i, v * env * volume);
    }
  }
  function drum(at, type, gain) {
    const start = Math.round(at * step);
    let prev = 0,
      low = 0;
    for (let i = 0; i < hz * (type === "hat" ? 0.087 : 0.36); i++) {
      const t = i / hz,
        n = noise(),
        hi = n - prev;
      prev = n;
      low += 0.48 * (n - low);
      let v;
      switch (type) {
        case "kick":
          v =
            0.72 *
              sin(pi * (54 * t + 2.9 * (1 - Math.exp(-54 * t)))) *
              Math.exp(-13 * t) +
            0.17 * hi * Math.exp(-260 * t);
          break;
        case "rim":
          v =
            (0.34 * sin(pi * 612 * t) + 0.29 * sin(pi * 820 * t) + 0.28 * n) *
            Math.exp(-61 * t);
          break;
        case "snare":
          v =
            0.28 * (n + 0.66 * low) * Math.exp(-18 * t) +
            0.29 * sin(pi * 185 * t) * Math.exp(-31 * t) +
            0.06 * hi * Math.exp(-55 * t);
          break;
        default:
          v = 0.092 * hi * Math.exp(-(type === "hat" ? 57 : 14) * t);
      }
      add(
        start + i,
        v * gain * Math.min(1, t * 1500) * Math.min(1, (0.36 - t) * 80),
      );
    }
  }
  function finish() {
    const wav = Buffer.alloc(44 + 2 * mix.length);
    wav.write("RIFF");
    wav.writeUInt32LE(wav.length - 8, 4);
    wav.write("WAVEfmt ", 8);
    for (const [pos, value, width] of [
      [16, 16, 4],
      [20, 1, 2],
      [22, 1, 2],
      [24, hz, 4],
      [28, hz * 2, 4],
      [32, 2, 2],
      [34, 16, 2],
      [40, wav.length - 44, 4],
    ])
      wav.writeUIntLE(value, pos, width);
    wav.write("data", 36);
    let energy = 0;
    for (let i = 0; i < mix.length; i++) {
      const delay = (d) =>
        i >= d ? mix[i - d] : loop ? mix[mix.length + i - d] : 0;
      const sum =
        mix[i] +
        0.112 * delay(Math.round(step * 3)) +
        0.046 * delay(1409) +
        0.032 * delay(2333);
      const wave = Math.round(
        27600 *
          Math.tanh(0.91 * sum) *
          (loop ? 1 : Math.min(1, (mix.length - i) / (0.32 * hz))),
      );
      energy += wave * wave;
      wav.writeInt16LE(wave, 44 + 2 * i);
    }
    writeFileSync("public/assets/music/" + name + ".wav", wav);
    console.log(
      name,
      bpm,
      "BPM",
      mix.length / hz,
      "s",
      (20 * Math.log10(Math.sqrt(energy / mix.length) / 32768)).toFixed(1),
      "dBFS RMS",
    );
  }
  return { note, drum, finish };
}
// Root and four-note voicing. Keep the ninth above the walking bass.
const changes = {
  D: [38, 53, 60, 64, 69],
  G: [31, 53, 59, 64, 69],
  C: [36, 52, 59, 62, 67],
  A: [33, 55, 61, 65, 70],
  F: [41, 52, 57, 60, 67],
  E: [40, 55, 59, 62, 66],
  B: [34, 53, 56, 62, 67],
  M: [33, 55, 60, 64, 71],
  H: [35, 53, 57, 62, 64],
  V: [40, 56, 62, 65, 71],
  S: [31, 53, 60, 62, 69],
  T: [38, 54, 60, 64, 71],
  L: [36, 52, 57, 62, 67],
};
// Staves are written as start:pitch:length. Gaps are rests, overlapping horns intentional.
const calls = [
  "0:69:2 3:72:1 5:74:3 9:77:1 11:76:2 14:72:1",
  "0:71:4 6:69:1 8:67:2 11:64:2 14:67:1",
  "1:64:1 3:67:2 6:71:3 10:74:1 12:76:2 15:79:1",
  "0:76:3 5:73:1 7:70:2 11:69:3",
  "0:72:2 3:76:1 5:77:2 8:81:4 14:79:1",
  "0:78:1 2:76:2 5:74:1 7:71:5 14:67:1",
  "0:70:2 3:74:2 6:77:4 11:74:1 14:68:1",
  "0:69:5 7:72:1 9:76:1 11:79:2 14:76:1",
  "0:77:6 8:76:3 12:74:3",
  "0:71:2 3:68:1 5:65:4 10:64:2 13:68:2",
  "2:69:1 4:72:2 7:74:1 9:79:5",
  "0:81:2 3:78:2 6:76:3 10:72:2 13:69:2",
  "0:76:4 6:74:1 8:72:6",
  "0:74:1 2:69:2 6:65:1 8:64:3 13:65:1 15:69:1",
  "0:79:3 4:76:2 7:74:1 10:71:3 14:69:1",
  "0:72:2 3:67:1 6:64:1 8:62:2 11:64:4",
];
const phrase = (s, fn) =>
  s.split(" ").forEach((n) => fn(...n.split(":").map(Number)));
function dance(title) {
  const score = session(
    title ? "title" : "frostfall",
    title ? 120 : 150,
    title ? 16 : 48,
    true,
  );
  const { note, drum } = score;
  const chart = title
    ? "CMEADGCLFEMTDGCA"
    : "DGCADGCAFE MTDGCAHVM TFB SAEADGFE SA DGCADGCA F E M T D S L A".replaceAll(
        " ",
        "",
      );
  const lead = title
    ? [15, 7, 5, 3, 13, 14, 2, 12, 4, 5, 7, 11, 0, 1, 15, 3]
    : [
        0, 1, 2, 3, 13, 14, 15, 3, 4, 5, 7, 11, 0, 14, 12, 3, 8, 9, 7, 11, 4, 6,
        10, 3, 5, 3, 13, 1, 4, 5, 10, 3, 0, 1, 2, 3, 13, 14, 15, 3, 4, 5, 7, 11,
        0, 10, 12, 3,
      ];
  if (chart.length !== lead.length) throw Error(chart.length);
  [...chart].forEach((id, b) => {
    const start = b * 16,
      [root, ...h] = changes[id],
      next = changes[chart[(b + 1) % chart.length]][0];
    const middle = !title && b >= 16 && b < 32,
      finale = !title && b >= 32,
      fill = b % 8 === 7;
    const swing = (u) => start + u + (u % 2 === 1 ? 0.11 : 0);
    const bass =
      middle && b < 24
        ? [
            [0, 0, 5],
            [6, 7, 1],
            [9, 12, 3],
            [13, 7, 1],
          ]
        : b % 2
          ? [
              [0, 0, 2.4],
              [3, 7, 1],
              [6, 12, 1.3],
              [8, 0, 2.5],
              [11, 7, 1],
              [13, 12, 1],
            ]
          : [
              [0, 0, 2.6],
              [3, 12, 0.8],
              [5, 7, 1],
              [7, 0, 2.2],
              [10, 12, 1.5],
              [13, 0, 1.1],
            ];
    for (const [at, offset, len] of bass)
      note(swing(at), root + offset, len, "bass", 0.336);
    note(swing(15), next + (b % 4 === 1 ? 1 : -1), 0.83, "bass", 0.23);
    h.forEach((n, k) => {
      const comp = title
        ? [
            [0, 4],
            [6, 2],
            [11, 3],
          ]
        : middle
          ? [
              [0, 7],
              [10, 3],
            ]
          : [
              [0, 1.6],
              [3, 1.2],
              [6, 2.1],
              [11, 1.3],
              [14, 1.15],
            ];
      for (const [u, l] of comp)
        note(swing(u) + k * 0.034, n, l, "keys", u === 0 ? 0.083 : 0.066);
      if (middle || title) note(start, n, 13, "pad", 0.028);
      if (!title && k > 0)
        for (const u of b % 2 ? [2, 5, 9, 13] : [2, 7, 10, 15])
          note(swing(u) + 0.037 * k, n + 12, 0.56, "guitar", 0.058);
    });
    phrase(calls[lead[b]], (u, n, l) => {
      const instrument = title
        ? b % 4 === 2
          ? "bell"
          : "keys"
        : middle
          ? b >= 24
            ? "keys"
            : "reed"
          : b % 4 === 1 || b % 4 === 3
            ? "brass"
            : "reed";
      note(swing(u), n, l, instrument, title ? 0.215 : 0.175);
      if (finale || (u === 0 && b % 4 === 0))
        note(swing(u) + 0.045, n - 12, l, "brass", 0.073);
      if ((title && b > 7) || (finale && l >= 2))
        note(swing(u) + 0.08, n + 12, l, "bell", 0.047);
    });
    if (b % 4 === 3)
      for (const [u, k] of [
        [8, 3],
        [10, 2],
        [14, 1],
        [15, 2],
      ])
        note(swing(u), h[k] + 12, 0.62, "guitar", 0.113);
    for (let u = 0; u < 16; u += 2)
      drum(swing(u), u === 14 && b % 2 ? "open" : "hat", u % 4 ? 0.81 : 0.47);
    for (const u of b % 2 ? [0, 3, 7, 10] : [0, 6, 9, 14])
      drum(swing(u), "kick", u === 0 ? 0.86 : 0.6);
    for (const u of [4, 12])
      drum(swing(u), title && b < 8 ? "rim" : "snare", 0.96);
    if (fill)
      for (const u of [9, 11, 13, 14, 15])
        drum(swing(u), "snare", 0.23 + 0.08 * (u - 9));
    else drum(swing(b % 2 ? 10 : 7), "rim", 0.23);
  });
  score.finish();
}
if (argv.includes("--legacy-title")) dance(true);
dance(false);
function cue(name, bpm, chart, melody) {
  const { note, drum, finish } = session(name, bpm, chart.length);
  const story = name === "intro",
    win = name === "victory";
  [...chart].forEach((ch, b) => {
    const start = b * 16,
      [root, ...h] = changes[ch],
      last = b === chart.length - 1;
    note(start, root, last ? 9 : 5, "bass", 0.3);
    if (!last) note(start + 9, root + 7, 2, "bass", 0.23);
    h.forEach((n, i) => {
      note(start + 0.08 * i, n, last ? 8 : 5, win ? "brass" : "keys", 0.086);
      if (!last) note(start + 7 + i * 0.06, n, 6, "pad", 0.049);
    });
    phrase(melody[b], (u, p, l) => {
      note(
        start + u,
        p,
        l,
        win ? "brass" : story && b !== 2 && b !== 3 ? "bell" : "reed",
        0.208,
      );
      if (win || b === 7) note(start + u + 0.06, p - 12, l, "keys", 0.127);
    });
    drum(start, "kick", 0.61);
    if (!last)
      for (const u of [4, 10, 12]) drum(start + u, win ? "snare" : "rim", 0.52);
    if (win || b === 7) drum(start, "open", 0.8);
  });
  finish();
}
cue("intro", 320 / 3, "FLHVMADG", [
  calls[4],
  calls[15],
  "0:65:2 3:71:2 6:74:1 9:77:1 11:76:4",
  calls[9],
  "0:76:5 8:72:4",
  "0:70:2 5:69:1 8:64:5",
  calls[0],
  "0:67:1 2:71:1 4:74:1 6:79:5",
]);
cue("victory", 144, "FDGL", [
  "0:72:2 3:76:1 5:77:5 12:81:2",
  calls[0],
  calls[14],
  "0:84:9",
]);
cue("gameover", 96, "EML", [
  "0:78:2 4:76:1 7:74:2 12:71:3",
  "0:72:2 3:69:3 8:67:2 12:64:3",
  "0:60:6 8:48:2",
]);
