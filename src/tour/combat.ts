import { clamp, type Vec } from "../physics/math.ts";
import type { Kind } from "./course.ts";
import { pattern, signatures, type Zone } from "./signatures.ts";
export interface Unit extends Vec {
  base: Vec;
  type: Kind;
  life: number;
  flash: number;
  wind: number;
  push: number;
}
export type Shot = Vec & {
  dx: number;
  dy: number;
  age: number;
  hostile: boolean;
  gravity: number;
};
export type Burst = Vec & {
  t: number;
  life: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
};
export function octant(x: number, y: number, fallback: number) {
  return Math.hypot(x, y) < 0.23
    ? fallback === 1
      ? 0
      : Math.PI
    : (Math.round((Math.atan2(y, x) * 4) / Math.PI) * Math.PI) / 4;
}
export function moveBot(
  b: Unit,
  t: number,
  target: Vec,
  ground: (x: number) => number,
) {
  const h = b.type,
    u = t + b.base.x;
  if (b.flash > 0) b.flash--;
  b.push *= 0.82;
  if (h === "hunter")
    b.x =
      clamp(
        b.x + clamp((target.x - b.x) * 0.08, -3.7, 3.7),
        b.base.x - 210,
        b.base.x + 210,
      ) + b.push;
  else
    b.x =
      b.base.x +
      (h === "sentry" ? 0 : Math.sin(u / 31) * (h === "guard" ? 23 : 44)) +
      b.push * 5;
  b.y = b.base.y;
  if (h === "wing" || (h === "sub" && b.base.y > 0))
    b.y += Math.sin(u / 16) * 19;
  else if (Math.abs(b.base.y + 15) < 1) b.y = ground(b.x) - 15;
  if (h === "hunter" && u % 120 < 37)
    b.y -= Math.sin(((u % 120) * Math.PI) / 37) * 39;
  if (b.wind > 0) b.wind--;
}
export const bossMoves = [
  ["Ram", "Salvo", "Quake"],
  ["Spiral", "Dive", "Salvo"],
  ["Laser", "Rain", "Ram"],
  ["Quake", "Rain", "Dive"],
  ["Rain", "Quake", "Spiral"],
  ["Laser", "Spiral", "Dive"],
] as const;
export type Attack = (typeof bossMoves)[number][number];
export type Fire = (
  x: number,
  y: number,
  dx: number,
  dy: number,
  gravity?: number,
) => void;
export class Warden {
  transition = 0;
  zones: Zone[] = [];
  clean = true;
  get signature() {
    const [title, hint] = signatures[this.w]!;
    if (this.w === 5 && this.zones.some((z) => z.y === -136))
      return title + " • Slide under the beam";
    return title + " • " + hint;
  }
  x = 345;
  y = -88;
  cycle = 0;
  age = 0;
  hp = 15;
  unlocked = false;
  get mark() {
    return [
      [185, 68, 231],
      [141, 252, 82],
      [202, 97, 242],
      [166, 82, 229],
      [184, 66, 221],
      [172, 66, 215],
    ][this.w]![this.phase - 1]!;
  }
  get recovery() {
    return [146, 160, 138, 153, 166, 144][this.w]!;
  }
  get resting() {
    return !this.transition && this.age >= this.recovery;
  }
  flash = 0;
  target = 0;
  w: number;
  constructor(world: number) {
    this.w = world;
  }
  get phase() {
    return this.hp > 10 ? 1 : this.hp > 5 ? 2 : 3;
  }
  strike(damage: number) {
    const stop = 15 - this.phase * 5;
    this.hp = Math.max(stop, this.hp - damage);
    this.flash = damage > 1 ? 16 : 8;
    if (this.hp === stop && stop > 0) {
      this.unlocked = false;
      this.age = 0;
      this.transition = 1;
      this.clean = true;
      this.zones = [];
      this.cycle++;
    }
  }
  get move() {
    return bossMoves[this.w]![this.cycle % 3]!;
  }
  get warning() {
    return !this.transition && this.age < 62 - this.phase * 6;
  }
  get open() {
    return this.resting && this.unlocked;
  }
  get laser() {
    return this.move === "Laser" && this.age >= 78 && this.age < 108;
  }
  tick(px: number, emit: Fire) {
    if (this.transition) {
      const t = this.transition++;
      this.flash = Math.max(0, this.flash - 1);
      if (t <= 16) this.target = clamp(px, 44, 380);
      this.x = 345 - 36 * Math.sin((Math.PI * t) / this.duration);
      this.y = -88 - 25 * Math.sin((Math.PI * t) / this.duration);
      this.zones = pattern(this.w, this.phase, t, this.target);
      if (t >= this.duration) {
        this.transition = 0;
        this.zones = [];
        this.age = 0;
      }
      return;
    }
    const age = ++this.age,
      phase = this.phase,
      move = this.move;
    this.flash = Math.max(0, this.flash - 1);
    if (age === 1) this.target = px;
    const a = 62 - phase * 6;
    const u = clamp((age - a) / (this.recovery - a), 0, 1);
    const bend = Math.sin(u * Math.PI);
    this.y = -88 + 7 * Math.sin(age * 0.08);
    this.x = 345;
    if (this.resting) {
      if (this.open) {
        const drop = Math.min(1, (age - this.recovery) / 18);
        this.y = -88 + 61 * drop;
        this.x = 345 - ([55, 18, 43, 69, 26, 35][this.w]! + 6 * phase) * drop;
      }
      if (age > this.recovery + (this.unlocked ? 153 - phase * 8 : 57)) {
        this.cycle++;
        this.age = 0;
      }
      return;
    }
    if (this.warning) {
      if (move === "Dive") this.x += ((this.target - 345) * age) / a;
      return;
    }
    switch (move) {
      case "Ram":
        this.x -= (this.w === 0 ? 309 : 262) * bend;
        this.y += 63 * Math.min(1, bend * 4);
        break;
      case "Dive":
        this.x = this.target + (345 - this.target) * Math.max(0, 2 * u - 1);
        this.y += 60 * bend;
        if (age === a + Math.round((this.recovery - a) / 2))
          for (const dir of [-1, 1]) emit(this.x, -13, dir * 4, 0);
        break;
      case "Salvo":
        if ((age - a) % (26 - phase * 4) === 0) {
          const rad = Math.atan2(56, px - this.x);
          emit(this.x, this.y, Math.cos(rad) * 4, Math.sin(rad) * 4);
        }
        break;
      case "Quake":
        this.y += 54 * bend;
        if (age === 68 || age === 112 || (phase === 3 && age === 135))
          emit(this.x, -12, -3.7 - phase * 0.42, 0);
        break;
      case "Rain":
        if ((age - a) % 13 === 0)
          emit(38 + ((age * 19) % 354), -200, 0, 1.5, 0.07);
        break;
      case "Spiral":
        if ((age - a) % (13 - phase * 2) === 0)
          emit(this.x, this.y, -3.1, Math.sin(age * 0.16) * 2.2);
        break;
      case "Laser":
        this.y = -33;
        break;
    }
  }
  get duration() {
    return (this.phase === 2 ? 185 : 210) + this.w * 6;
  }
}
