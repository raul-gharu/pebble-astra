// Each effect is mixed into a mono buffer once. Sweep rows specify
// start, duration, initial and final Hz, amplitude and amount of filtered noise.
type Stroke = [number, number, number, number, number, number?];
const sounds: Record<string, Stroke[]> = {
  surf: [
    [0, 1.5, 144, 63, 0.055, 0.95],
    [0.38, 1.2, 370, 65, 0.033, 1],
  ],
  wind: [
    [0, 1.4, 418, 211, 0.024, 0.84],
    [0.24, 1.6, 247, 208, 0.031, 0.75],
  ],
  power: [
    [0, 1.2, 65, 58, 0.052, 0.22],
    [0.7, 0.25, 151, 92, 0.039, 0.68],
  ],
  kick: [
    [0, 0.105, 216, 56, 0.35, 0.49],
    [0.02, 0.12, 816, 390, 0.11, 0.3],
  ],
  snow: [[0, 0.061, 192, 70, 0.078, 0.93]],
  sand: [
    [0, 0.09, 190, 44, 0.09, 0.78],
    [0.022, 0.07, 880, 150, 0.025, 0.8],
  ],
  metal: [
    [0, 0.086, 514, 448, 0.05, 0.3],
    [0, 0.055, 142, 95, 0.099, 0.6],
  ],
  land: [
    [0, 0.16, 127, 44, 0.27, 0.41],
    [0.01, 0.131, 340, 186, 0.097, 0.97],
  ],
  ping: [
    [0, 0.055, 1850, 1280, 0.043, 0.42],
    [0.007, 0.086, 3145, 2480, 0.027, 0.12],
  ],
  chain: [
    [0, 0.12, 880, 880, 0.116],
    [0.054, 0.16, 1318, 1318, 0.129],
    [0.12, 0.21, 1760, 1760, 0.081],
  ],
  relay: [
    [0, 0.11, 659, 661, 0.2],
    [0.075, 0.12, 988, 988, 0.17],
    [0.13, 0.31, 1318, 1320, 0.16],
    [0.206, 0.32, 1976, 1976, 0.075],
  ],
  spring: [
    [0, 0.16, 190, 876, 0.29],
    [0.056, 0.2, 425, 1180, 0.14],
  ],
  charge: [
    [0, 0.24, 287, 1230, 0.17],
    [0.11, 0.13, 790, 1540, 0.16],
  ],
  boost: [
    [0, 0.23, 680, 133, 0.36, 0.47],
    [0.04, 0.3, 214, 65, 0.24],
  ],
  gem: [
    [0, 0.18, 988, 991, 0.32],
    [0.034, 0.22, 1481, 1483, 0.18],
    [0, 0.08, 2450, 2450, 0.07],
  ],
  jump: [
    [0, 0.155, 263, 613, 0.32],
    [0.02, 0.12, 534, 1230, 0.063],
  ],
  dive: [
    [0, 0.24, 638, 85, 0.23, 0.76],
    [0.04, 0.12, 267, 70, 0.16],
  ],
  splash: [
    [0, 0.34, 320, 82, 0.31, 0.92],
    [0.06, 0.16, 180, 460, 0.18],
    [0.145, 0.16, 282, 668, 0.15],
  ],
  bubbles: [
    [0, 0.095, 370, 720, 0.17],
    [0.128, 0.083, 513, 962, 0.12],
  ],
  clatter: [
    [0, 0.2, 126, 50, 0.31, 0.5],
    [0.038, 0.14, 1370, 800, 0.18, 0.35],
    [0.12, 0.18, 435, 79, 0.25, 0.5],
  ],
  hurt: [
    [0, 0.23, 309, 76, 0.33, 0.13],
    [0.058, 0.21, 239, 62, 0.21],
  ],
  heal: [
    [0, 0.24, 659, 659, 0.23],
    [0.081, 0.3, 831, 831, 0.25],
    [0.172, 0.32, 988, 988, 0.19],
  ],
  life: [
    [0, 0.23, 392, 392, 0.28],
    [0.085, 0.19, 494, 494, 0.24],
    [0.17, 0.2, 587, 587, 0.23],
    [0.25, 0.28, 740, 740, 0.22],
    [0.39, 0.5, 784, 784, 0.21],
  ],
  flag: [
    [0, 0.25, 349, 349, 0.29],
    [0.12, 0.29, 523, 523, 0.22],
    [0.21, 0.45, 659, 659, 0.2],
    [0.21, 0.4, 880, 880, 0.12],
  ],
  impact: [
    [0, 0.31, 175, 34, 0.47, 0.27],
    [0.04, 0.21, 554, 553, 0.24],
    [0.12, 0.28, 880, 879, 0.19],
  ],
  break: [
    [0, 0.4, 185, 36, 0.42, 0.35],
    [0.146, 0.34, 139, 35, 0.39, 0.55],
    [0.33, 0.56, 107, 42, 0.4, 0.69],
    [0.46, 0.4, 710, 85, 0.25],
  ],
  cheer: [
    [0, 0.42, 587, 587, 0.23],
    [0.12, 0.42, 740, 740, 0.26],
    [0.24, 0.42, 880, 880, 0.2],
    [0.39, 0.64, 1175, 1175, 0.19],
  ],
  yes: [
    [0, 0.084, 546, 717, 0.17],
    [0.047, 0.105, 783, 878, 0.15],
  ],
  no: [[0, 0.123, 460, 295, 0.21]],
  scrape: [[0, 0.72, 120, 135, 0.25, 1]],
};
export type Effect =
  | "kick"
  | "snow"
  | "metal"
  | "sand"
  | "land"
  | "ping"
  | "chain"
  | "relay"
  | "surf"
  | "wind"
  | "power"
  | "fire"
  | "boost"
  | "spring"
  | "charge"
  | "gem"
  | "jump"
  | "dive"
  | "splash"
  | "bubbles"
  | "clatter"
  | "hurt"
  | "heal"
  | "life"
  | "flag"
  | "impact"
  | "break"
  | "cheer"
  | "yes"
  | "no"
  | "scrape";
// A short pressure pulse, a noisy crack, the slide and two softer
// reflections. Synthesize once locally, like the other effects.
function pistolReport() {
  const rate = 24000;
  const data = new Float32Array(rate * 0.24);
  let seed = 7781,
    low = 0,
    body = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    low += 0.53 * (noise - low);
    body += 0.106 * (low - body);
    const crack = (noise - 0.45 * low) * Math.exp(-t * 145);
    const blast =
      body * 3.6 * Math.exp(-t * 24) + 1.2 * (low - body) * Math.exp(-t * 57);
    const thump =
      (Math.sin(t * 810) + 0.4 * Math.sin(t * 1348)) * Math.exp(-t * 61);
    const slide =
      t > 0.043 ? (noise - low) * 0.46 * Math.exp(-(t - 0.043) * 260) : 0;
    const echo = 0.17 * (data[i - 769] ?? 0) + 0.085 * (data[i - 1583] ?? 0);
    const gate = Math.min(1, i / 7, (data.length - 1 - i) / 320);
    data[i] =
      gate *
      0.78 *
      Math.tanh(1.15 * crack + blast + 0.68 * thump + slide + echo);
  }
  return data;
}
export function renderSound(id: Effect) {
  if (id === "fire") return pistolReport();
  const rate = 24000,
    strokes = sounds[id]!,
    data = new Float32Array(
      Math.ceil(Math.max(...strokes.map(([u, l]) => u + l)) * rate),
    );
  let seed = 802;
  for (const [u, l, f, g, v, noise = 0] of strokes) {
    let phase = 0,
      low = 0,
      slow = 0;
    for (let i = 0; i < Math.floor(l * rate); i++) {
      const t = i / rate,
        q = t / l,
        index = Math.round(u * rate) + i;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      low += 0.48 * (seed / 2147483648 - 1 - low);
      slow += 0.14 * (low - slow);
      phase += ((Math.PI * 2) / rate) * (f + (g - f) * q);
      const env =
        id === "scrape"
          ? Math.min(1, t * 200, (l - t) * 200) *
            (0.76 + 0.16 * Math.sin(t * 35))
          : Math.min(1, t * 180) * (1 - q) ** 2;
      data[index] =
        data[index]! +
        v *
          env *
          ((Math.sin(phase) + 0.17 * Math.sin(phase * 2.01)) * (1 - noise) +
            noise * (2 * low - 1.55 * slow));
    }
  }
  return data;
}
export class Effects {
  private active = new Set<AudioBufferSourceNode>();
  private last = new Map<Effect, number>();
  private buffers = new Map<Effect, AudioBuffer>();
  private ice: AudioBufferSourceNode | undefined;
  private output: GainNode;
  private ctx: AudioContext;
  constructor(ctx: AudioContext, output: GainNode) {
    this.ctx = ctx;
    this.output = output;
  }
  play(id: Effect) {
    const c = this.ctx,
      t = c.currentTime;
    const cooldown = id === "fire" ? 0.045 : id === "gem" ? 0.055 : 0.09;
    if (t - (this.last.get(id) ?? -1) < cooldown) return;
    if (this.active.size >= 8) {
      // Keep rapid fire audible even when several pickups coincide.
      if (id !== "fire") return;
      const oldest = [...this.active].find((s) => !s.loop);
      if (!oldest) return;
      oldest.stop();
      this.active.delete(oldest);
    }
    this.last.set(id, t);
    let clip = this.buffers.get(id);
    if (!clip) {
      const samples = renderSound(id);
      clip = c.createBuffer(1, samples.length, 24000);
      clip.getChannelData(0).set(samples);
      this.buffers.set(id, clip);
    }
    const s = c.createBufferSource();
    s.buffer = clip;
    if (id === "fire" && s.playbackRate)
      s.playbackRate.value = 0.965 + 0.07 * Math.random();
    s.loop = id === "scrape";
    if (s.loop) this.ice = s;
    s.connect(this.output);
    this.active.add(s);
    s.onended = () => {
      this.active.delete(s);
      s.disconnect();
    };
    s.start();
  }
  slide(on: boolean) {
    if (on && !this.ice) this.play("scrape");
    else if (!on && this.ice) {
      this.ice.stop();
      this.ice = undefined;
    }
  }
  clear() {
    for (const s of this.active) {
      s.stop();
      s.disconnect();
    }
    this.active.clear();
    this.last.clear();
    this.ice = undefined;
  }
}
