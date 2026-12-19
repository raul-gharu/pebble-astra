// Seal the Deal. 32 bars, 4/4 at 160 BPM, in D minor. All positions in sixteenths.
// The last bar is a dominant turnaround. Release tails wrap to the opening downbeat.
import { writeFileSync } from "node:fs";
const hz = 24000,
  step = (hz * 60) / 160 / 4,
  tau = Math.PI * 2;
const mix = new Float64Array(step * 16 * 32);
let seed = 754328;
const noise = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
const sine = Math.sin;
const timbres = {
  horn: [1, 0.65, 0.48, 0.28, 0.14, 0.1, 0.04],
  bow: [1, 0.27, 0.4, 0.25, 0.15, 0.15, 0.07, 0.06, 0.04],
  bass: [1, 0.37, 0.18, 0.14, 0.12, 0.07],
  pluck: [1, 0.54, 0.35, 0.19],
};
function tone(at, n, dur, kind, vol) {
  const pitch = tau * 440 * 2 ** ((n - 69) / 12),
    len = step * dur;
  const brass = kind === "horn",
    string = kind === "bow",
    bass = kind === "bass";
  const attack = hz * (string ? 0.041 : brass ? 0.019 : 0.003),
    tail = hz * (string ? 0.18 : brass ? 0.095 : 0.047);
  const wave = timbres[kind];
  const start = Math.round(at * step);
  let phase = 0;
  for (let i = 0; i < len + tail; i++) {
    const t = i / hz,
      bloom = Math.min(1, i / attack);
    phase +=
      (pitch / hz) *
      (1 +
        (string ? 0.005 : brass ? 0.003 : 0.0006) * sine(32 * t + at) -
        0.018 * (1 - bloom));
    const amp = bloom * Math.min(1, (len + tail - i) / tail) ** 2;
    let s = 0;
    for (let h = 0; h < wave.length; h++)
      s +=
        wave[h] *
        sine(phase * (h + 1)) *
        (h === 0
          ? 1
          : bass || kind === "pluck"
            ? Math.exp(-t * 7)
            : 0.2 + 0.8 * bloom);
    const decay = kind === "pluck" ? 8 : bass ? 2 : 1;
    mix[(start + i) % mix.length] += vol * amp * s * Math.exp(-t * decay);
  }
}
function drum(at, type, v) {
  const kick = type === 0,
    snare = type === 1;
  let last = 0;
  for (let i = 0; i < hz * (kick ? 0.29 : snare ? 0.24 : 0.105); i++) {
    const t = i / hz,
      r = noise(),
      h = r - last;
    last = r;
    const s = kick
      ? sine(tau * (51 * t + 2.65 * (1 - Math.exp(-46 * t)))) *
          Math.exp(-14 * t) +
        0.1 * h * Math.exp(-260 * t)
      : snare
        ? (0.7 * r + 0.16 * h) * Math.exp(-24 * t) +
          0.63 * sine(tau * 183 * t) * Math.exp(-33 * t)
        : h * Math.exp(-52 * t);
    mix[(Math.round(at * step) + i) % mix.length] +=
      s * v * (kick ? 0.67 : snare ? 0.39 : 0.108);
  }
}
// Bass fundamental and four close-position upper voices.
const chords = [
  [38, 53, 57, 60, 64],
  [34, 53, 57, 60, 62],
  [31, 53, 58, 62, 69],
  [33, 52, 55, 58, 61],
  [41, 52, 57, 60, 67],
  [36, 52, 55, 62, 70],
  [39, 55, 58, 62, 65],
  [33, 55, 58, 61, 64],
];
const form = [
  0, 0, 1, 3, 2, 1, 7, 3, 0, 4, 2, 5, 1, 2, 7, 3, 6, 1, 4, 5, 6, 2, 7, 3, 0, 1,
  2, 3, 1, 2, 7, 3,
];
const motifs = [
  [
    [0, 74, 2.5],
    [3, 69, 0.8],
    [6, 72, 2],
    [9, 74, 1],
    [11, 77, 2],
    [14, 76, 1],
  ],
  [
    [0, 74, 4],
    [6, 65, 1],
    [8, 69, 2],
    [11, 72, 2],
    [14, 69, 1],
  ],
  [
    [0, 70, 1],
    [2, 74, 1.6],
    [5, 77, 3.5],
    [10, 81, 2],
    [13, 79, 2],
  ],
  [
    [0, 76, 2],
    [3, 73, 2],
    [6, 70, 3],
    [11, 69, 1],
    [13, 73, 1],
    [15, 76, 0.8],
  ],
  [
    [0, 81, 5],
    [6, 79, 2],
    [8, 77, 3],
    [12, 76, 1],
    [14, 72, 1],
  ],
  [
    [0, 76, 3],
    [4, 74, 1],
    [7, 67, 1],
    [10, 72, 3],
    [14, 70, 1],
  ],
  [
    [0, 79, 5],
    [7, 77, 2],
    [10, 74, 4],
  ],
  [
    [0, 70, 1.5],
    [3, 69, 1.5],
    [6, 73, 1.5],
    [9, 76, 2],
    [12, 79, 2],
  ],
];
form.forEach((id, i) => {
  const bar = i * 16,
    [root, ...notes] = chords[id];
  const bridge = i >= 16 && i < 24,
    last = i >= 24,
    fill = i % 8 === 7;
  const phrase = motifs[i % 8 === 1 && id === 0 ? 1 : id];
  for (const [u, n, l] of phrase) {
    const note = n + (i === 1 ? -12 : 0);
    tone(bar + u, note, l, bridge || i % 4 === 1 ? "bow" : "horn", 0.148);
    if (last || u === 0) tone(bar + u + 0.044, note - 12, l, "horn", 0.089);
  }
  for (const [u, off, l] of [
    [0, 0, 2.4],
    [3, 12, 0.76],
    [5, 7, 1],
    [7, 0, 1.85],
    [10, 12, 1.2],
    [12, 7, 1],
    [14, 0, 1.6],
  ]) {
    if (bridge && u === 5) continue;
    tone(bar + u, root + off, l, "bass", 0.35);
  }
  notes.forEach((n, j) => {
    if (bridge || j % 2 === 0)
      tone(bar + j * 0.03, n, bridge ? 14 : 6, "bow", 0.041);
    for (const beat of [3, 6, 11, 14])
      tone(bar + beat + 0.027 * j, n, 1.35, last ? "horn" : "pluck", 0.062);
  });
  for (let k = 0; k < 8; k++) {
    const n = notes[[0, 2, 1, 3, 2, 3, 0, 1][k]];
    tone(bar + k * 2, n + (k % 3 ? 0 : 12), 1.22, "bow", 0.059);
    drum(bar + 2 * k, 2, k % 2 ? 0.94 : 0.64);
  }
  for (const u of [0, 6, 10, 14]) drum(bar + u, 0, u === 0 ? 1 : 0.74);
  for (const u of [4, 12]) drum(bar + u, 1, 1);
  if (fill)
    for (const u of [9, 11, 13, 14, 15])
      drum(bar + u, 1, 0.32 + 0.09 * (u - 9));
  else drum(bar + 15, 2, 0.5);
});
const wav = Buffer.alloc(44 + mix.length * 2);
wav.write("RIFF");
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
[16, 1, 1, hz, hz * 2, 2, 16].forEach((n, i) => {
  const offset = [16, 20, 22, 24, 28, 32, 34][i];
  wav.writeUIntLE(n, offset, [4, 2, 2, 4, 4, 2, 2][i]);
});
wav.write("data", 36);
wav.writeUInt32LE(wav.length - 44, 40);
for (let i = 0; i < mix.length; i++) {
  const echo = mix[(i + mix.length - step * 3) % mix.length];
  wav.writeInt16LE(
    Math.round(27700 * Math.tanh(0.82 * (mix[i] + 0.092 * echo))),
    44 + i * 2,
  );
}
writeFileSync("public/assets/music/boss.wav", wav);
