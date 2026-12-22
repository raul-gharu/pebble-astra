import type { Player } from "../physics/controller";
import { clamp } from "../physics/math";
import meta from "./clips.json" with { type: "json" };
import collars from "./collars.json" with { type: "json" };
export type Clip = keyof typeof meta.clips;
const cycle = new Set<Clip>([
  "idle",
  "walk",
  "jog",
  "sprint",
  "dash",
  "swim",
  "fast",
  "balance",
  "skid",
  "slide",
  "victory",
  "look",
  "crouch",
  "coil",
]);
export function frameAt(name: Clip, tick: number) {
  const [base, length, hold] = meta.clips[name] as [number, number, number];
  const step = Math.max(0, Math.floor(tick / hold));
  return base + (cycle.has(name) ? step % length : Math.min(step, length - 1));
}
function motion(p: Player): Clip {
  if (!p.hearts) return "defeat";
  if (p.pose === "hurt") return "hurt";
  if (p.swimming) return Math.hypot(p.v.x, p.v.y) > 160 ? "fast" : "swim";
  if (p.skimming) return "slide";
  if (p.dive) return "dive";
  const ground = p.ground;
  if (!ground) return p.v.y < 0 ? "jump" : "fall";
  if (p.sliding) return "slide";
  if (p.skidding) return "skid";
  const speed = Math.abs(p.speed);
  if (speed < 1) {
    const { s, surface } = ground;
    return (!surface.next && surface.length - s < 10) ||
      (!surface.previous && s < 10)
      ? "balance"
      : "idle";
  }
  return speed < 108
    ? "walk"
    : speed < 240
      ? "jog"
      : speed < 390
        ? "sprint"
        : "dash";
}
// The physics lab only needs a stateless sample.
export function pose(p: Player) {
  return frameAt(motion(p), p.tick);
}
export class HeroAnimation {
  private last?: Player;
  private mode: Clip = "idle";
  private age = 0;
  private phase = 0;
  private landing = 0;
  private grounded = false;
  private flow = 0;
  private lift = 0;
  frame = 0;
  get clip(): Clip {
    if (this.mode === "idle" && this.age % 330 >= 234) return "wait";
    if (this.mode === "slide" && this.age < 12) return "tuck";
    if (this.landing > 0) return "land";
    return this.mode;
  }
  // Advance once per simulation step. No render-time input is written to Player.
  sample(p: Player, reduced: boolean, gaze = 0, charge = 0) {
    const action = motion(p);
    const base: Clip =
        action === "idle" && gaze
          ? gaze < 0
            ? "look"
            : "crouch"
          : action === "slide" && charge >= 18
            ? "coil"
            : action,
      changed = this.last !== p;
    if (changed) {
      this.phase = 0;
      this.grounded = !!p.ground;
      this.flow = p.facing;
      this.lift = 0;
      this.last = p;
      this.landing = 0;
    }
    this.age = changed || base !== this.mode ? 0 : this.age + 1;
    this.mode = base;
    if (reduced && base === "idle") this.age = 0;
    const speed = Math.abs(p.speed);
    const stride =
      base === "walk" || base === "jog" || base === "sprint" || base === "dash";
    if (!this.grounded && p.ground) this.landing = 8;
    if (!(stride || base === "idle")) this.landing = 0;
    this.grounded = !!p.ground;
    const name = this.clip;
    if (stride)
      this.phase =
        (this.phase + clamp(speed / 60, 0.3, 10) / (40 + speed * 0.12)) % 1;
    else this.phase = 0;
    if (stride && name !== "land")
      this.frame = meta.clips[name][0]! + Math.floor(this.phase * 8);
    else
      this.frame = frameAt(
        name,
        name === "land"
          ? 8 - this.landing
          : name === "wait"
            ? (this.age % 330) - 234
            : reduced && name === "idle"
              ? 0
              : this.age,
      );
    if (this.landing) this.landing--;
    const aim = p.facing * (1 + Math.min(1, Math.hypot(p.v.x, p.v.y) / 360));
    this.flow += (aim - this.flow) * (reduced ? 1 : p.swimming ? 0.085 : 0.18);
    this.lift += (clamp(-p.v.y / 110, -3, 3) - this.lift) * 0.15;
  }
  draw(
    c: CanvasRenderingContext2D,
    sheet: HTMLImageElement,
    x: number,
    y: number,
    p: Player,
    reduced: boolean,
    celebrate?: number,
  ) {
    const won = celebrate !== undefined;
    const id = won ? frameAt("victory", reduced ? 12 : celebrate) : this.frame;
    const angle = won
      ? 0
      : p.ground
        ? p.ground.surface.angle - p.ground.surface.k * p.ground.s
        : p.dive
          ? 0.72 * p.facing
          : p.swimming
            ? clamp(p.v.y / 360, -0.8, 0.8) * p.facing
            : 0;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.rotate(angle);
    if (!won && p.hurt > 0)
      c.globalAlpha = reduced ? 0.74 : p.tick % 12 < 5 ? 0.55 : 1;
    const facing = won ? 1 : p.facing;
    c.scale(facing, 1);
    const [u, v] = collars[id] as [number, number];
    const phase = reduced
      ? 0
      : (celebrate ?? p.tick) * (p.swimming ? 0.095 : 0.17);
    const flow = won ? 1 : this.flow * facing;
    const len = Math.round(14 + Math.abs(flow) * 6),
      rise = p.swimming ? 7 : won ? 5 : p.sliding ? 6 : 4;
    for (let i = len; i >= 0; i--) {
      const s = i / len;
      const xx = Math.round(u - i * (flow < 0 ? -1 : 1));
      const yy = Math.round(
        v -
          s * (rise + (won ? 0 : this.lift)) +
          (p.swimming ? 3 : 2) * Math.sin(phase - i * 0.31) * s,
      );
      const w = i > len - 3 ? 3 : 5;
      c.fillStyle = "#962441";
      c.fillRect(xx, yy, 1, w);
      c.fillStyle = "#fa3c4e";
      c.fillRect(xx, yy, 1, w - 1);
      if (i % 15 < 8) {
        c.fillStyle = "#ff8166";
        c.fillRect(xx, yy, 1, 1);
      }
      if (s > 0.47 && s < 0.9) {
        c.fillStyle = "#af2142";
        c.fillRect(xx, yy + 6, 1, 2);
        c.fillStyle = "#ed3449";
        c.fillRect(xx, yy + 5, 1, 2);
      }
    }
    c.drawImage(
      sheet,
      (id % meta.columns) * meta.cell,
      Math.floor(id / meta.columns) * meta.cell,
      meta.cell,
      meta.cell,
      -meta.pivot[0]!,
      -meta.pivot[1]!,
      meta.cell,
      meta.cell,
    );
    c.restore();
  }
}
