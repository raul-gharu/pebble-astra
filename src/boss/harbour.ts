import layout from "../levels/frostfall-coast/harbour.json" with { type: "json" };
import { Path, Terrain, type Block, type Box } from "../physics/surfaces.ts";
import { clamp, diff, type Vec } from "../physics/math.ts";
import { sweepBox } from "../physics/collision.ts";
import type { Mode } from "../config/rules.ts";
import type { Player } from "../physics/controller.ts";

export const harbour = layout;
export const requiredHits = 5;
const { chase, arena } = layout;
const wall = (x: number): Block => ({
  id: "wall-" + x,
  x,
  y: -330,
  w: 18,
  h: 350,
});
const dock = new Path("pier", 0, 0).line(chase.end + 410, "snow");
const ring = new Path("dock", 0, 0).line(arena.width, "snow");
export const stages = {
  chase: new Terrain(
    [dock],
    [
      wall(-8),
      ...chase.crates.map((x) => ({
        id: "crate-" + x,
        x,
        y: -42,
        w: 108,
        h: 16,
        oneWay: true,
      })),
    ],
  ),
  arena: new Terrain(
    [ring],
    [
      wall(-8),
      wall(arena.width - 10),
      ...arena.ledges.map((x) => ({
        id: "shelf-" + x,
        x,
        y: -54,
        w: 82,
        h: 14,
        oneWay: true,
      })),
    ],
  ),
};
export type Phase = "chase" | "arena";
export type Pattern = "sweep" | "volley" | "drill";
export type State =
  "entrance" | "tell" | "attack" | "return" | "exposed" | "hurt" | "defeat";
export type ContactMove = {
  from: Vec;
  velocity: Vec;
  dive: boolean;
  slide: boolean;
};
export interface Missile extends Vec {
  kind: "ball" | "wave";
  dx: number;
  dy: number;
  gravity: number;
  target: number;
  life: number;
}
const mid = arena.centre;
const mix = (a: number, b: number, t: number) => a + (b - a) * clamp(t, 0, 1);
const smooth = (t: number) => t * t * (3 - 2 * t);
const rect = (x: number, y: number, w: number, h: number): Box => ({
  x: x - w / 2,
  y: y - h / 2,
  w,
  h,
});

export function coreContact(p: Player, m: ContactMove, core: Vec) {
  const hit = sweepBox(
    m.from,
    diff(p.p, m.from),
    p.radius,
    rect(core.x, core.y, 32, 30),
  );
  if (!hit) return false;
  const toward = (core.x - m.from.x) * m.velocity.x > 0;
  const slide =
    (m.slide || p.sliding) &&
    toward &&
    Math.abs(m.velocity.x) >= 110 &&
    Math.abs(m.from.y) <= 20;
  const dive =
    (m.dive || p.dive) &&
    m.velocity.y > 0 &&
    (toward || Math.abs(m.from.x - core.x) < 18) &&
    Math.hypot(m.velocity.x, m.velocity.y) >= 140;
  const stomp = hit.n.y < -0.5 && m.from.y < core.y - 16 && m.velocity.y > 25;
  return slide || dive || stomp;
}

export class Harbour {
  phase: Phase;
  mode: Mode;
  hits: number;
  aid: number[];
  state: State = "entrance";
  age = 0;
  clock = 0;
  cycle = 0;
  craft: Vec;
  missiles: Missile[] = [];
  private fired = new Set<number>();
  private origin: Vec;
  constructor(phase: Phase, mode: Mode, hits = 0, aid: number[] = []) {
    this.mode = mode;
    this.phase = phase;
    this.hits = hits;
    this.aid = [...aid];
    this.cycle = hits;
    this.craft = this.origin = {
      x: phase === "arena" ? 343 : chase.start + 180,
      y: -87,
    };
  }
  get config() {
    return layout[this.mode];
  }
  get pattern() {
    return layout.patterns[this.cycle % 3] as Pattern;
  }
  get tier() {
    return Math.floor(this.hits / 2);
  }
  get locked() {
    return (
      this.phase === "arena" &&
      (this.state === "entrance" || this.state === "defeat")
    );
  }
  get duration() {
    switch (this.state) {
      case "entrance":
        return 300;
      case "tell":
        return this.config.tell - this.tier * 10;
      case "attack":
        return this.config.attack;
      case "return":
        return 88;
      case "exposed":
        return this.config.window;
      case "hurt":
        return 118;
      case "defeat":
        return 192;
    }
  }
  get fraction() {
    return clamp(this.age / this.duration, 0, 1);
  }
  get targets() {
    return this.tier === 2
      ? [75, 211, 340, 142]
      : this.tier === 1
        ? [340, 142, 269]
        : [88, 213, 336];
  }
  advanceLine() {
    if (this.phase === "arena" && this.state === "entrance")
      this.age = this.age < 150 ? 149 : this.duration - 1;
  }
  get title() {
    if (this.phase === "chase") return "Follow the drill ship";
    switch (this.state) {
      case "entrance":
        return this.age < 150
          ? "Blubber  ·  I put your island on ice!"
          : "Pebble  ·  Let’s thaw out those stones.";
      case "tell":
      case "attack":
        return this.pattern === "drill"
          ? "Drill drop  ·  Jump the waves"
          : this.pattern === "volley"
            ? "Snowballs  ·  Avoid the marks"
            : "Sweep  ·  Jump or take the ledges";
      case "return":
        return "Get ready to strike";
      case "exposed":
        return "CORE OPEN  ·  Slide, dive or stomp!";
      case "hurt":
        return "Core hit!  " + this.hits + " / " + requiredHits;
      case "defeat":
        return this.age < 96
          ? "Blubber  ·  That voids the warranty!"
          : "The island lights up again!";
    }
  }
  private enter(state: State) {
    this.state = state;
    this.age = 0;
    this.origin = { ...this.craft };
    this.missiles = [];
  }
  private launch(target: number, life: number) {
    const start = this.craft,
      // Keep the arc in frame even with the longer Easy flight.
      gravity = 480 / (life * life);
    this.missiles.push({
      ...start,
      target,
      kind: "ball",
      life,
      dx: (target - start.x) / life,
      dy: (-10 - start.y) / life - (gravity * life) / 2,
      gravity,
    });
  }
  private projectiles(p: Player, m: ContactMove) {
    for (const b of this.missiles) {
      const delta = { x: b.dx, y: b.dy + b.gravity / 2 };
      if (
        sweepBox(
          m.from,
          diff(diff(p.p, m.from), delta),
          p.radius,
          rect(b.x, b.y, 16, b.kind === "ball" ? 16 : 22),
        )
      )
        p.damage();
      b.x += delta.x;
      b.y += delta.y;
      b.dy += b.gravity;
      b.life--;
    }
    this.missiles = this.missiles.filter((b) => b.life > 0);
  }
  private pursue(p: Player, m: ContactMove) {
    const x = p.p.x;
    this.craft = {
      x: x + 179 + 12 * Math.sin(this.clock / 33),
      y: -89 + 9 * Math.cos(this.clock / 24),
    };
    for (const k of chase.grinders)
      if (
        Math.abs(k - x) < 60 &&
        sweepBox(m.from, diff(p.p, m.from), p.radius, rect(k, -11, 34, 22))
      )
        p.damage();
    for (const [i, target] of chase.shots.entries()) {
      if (this.mode === "easy" && i % 3 === 1) continue;
      if (
        x >= target - (this.mode === "easy" ? 440 : 346) &&
        !this.fired.has(target)
      ) {
        this.fired.add(target);
        this.launch(target, this.mode === "easy" ? 71 : 59);
      }
    }
  }
  private attack() {
    const q = this.fraction;
    if (this.pattern === "sweep") {
      const charge = clamp((q - 0.16) * (1.85 + this.tier * 0.2), 0, 1);
      this.craft = {
        x: mix(363, 60, charge),
        y: -95 + 69 * clamp(Math.min(q / 0.16, (0.88 - q) / 0.17), 0, 1),
      };
    } else if (this.pattern === "volley") {
      this.craft = { x: mid + Math.sin(q * 2 * Math.PI) * 48, y: -109 };
      const flight = this.config.flight - this.tier * 4;
      this.targets.forEach((target, i) => {
        if (
          this.age ===
          1 +
            Math.floor(
              (i * (this.duration - flight - 8)) / (this.targets.length - 1),
            )
        )
          this.launch(target, flight);
      });
    } else {
      const impact = 48;
      this.craft = { x: mid, y: mix(-117, -29, (this.age / impact) ** 2) };
      if (this.age === impact)
        for (const sign of [-1, 1]) {
          this.missiles.push({
            x: mid,
            y: -11,
            dx: (sign * (this.config.wave + this.tier * 13)) / 60,
            dy: 0,
            gravity: 0,
            life: 123,
            kind: "wave",
            target: mid + sign * 212,
          });
        }
    }
  }
  step(p: Player, m: ContactMove) {
    this.clock++;
    this.age++;
    if (this.phase === "chase") {
      this.pursue(p, m);
      this.projectiles(p, m);
      return;
    }
    const q = this.fraction;
    switch (this.state) {
      case "entrance":
        this.craft = { x: 343, y: -87 + 4 * Math.sin(this.age / 23) };
        if (q >= 1) this.enter("tell");
        break;
      case "tell": {
        const x = this.pattern === "sweep" ? 363 : mid;
        const y =
          this.pattern === "sweep"
            ? -95
            : this.pattern === "volley"
              ? -109
              : -117;
        const t = smooth(Math.min(q * 2, 1));
        this.craft = {
          x: mix(this.origin.x, x, t),
          y: mix(this.origin.y, y, t),
        };
        if (q >= 1) this.enter("attack");
        break;
      }
      case "attack": {
        const before = this.craft;
        this.attack();
        this.projectiles(p, m);
        const relative = diff(diff(p.p, m.from), diff(this.craft, before));
        if (
          this.pattern !== "volley" &&
          p.p.y > -53 &&
          sweepBox(m.from, relative, p.radius, rect(before.x, before.y, 54, 33))
        )
          p.damage();
        if (q >= 1) this.enter("return");
        break;
      }
      case "return":
        this.craft = {
          x: mix(this.origin.x, mid, smooth(q)),
          y: mix(this.origin.y, -24, smooth(q)) - 42 * Math.sin(Math.PI * q),
        };
        if (q >= 1) this.enter("exposed");
        break;
      case "exposed":
        if (coreContact(p, m, this.craft)) {
          this.hits++;
          if (!p.ground) p.rebound();
          this.enter(this.hits === requiredHits ? "defeat" : "hurt");
        } else if (q >= 1) {
          this.cycle++;
          this.enter("tell");
        }
        break;
      case "hurt":
        this.craft = {
          x: mid + 7 * Math.sin(this.age * 0.7) * (1 - q),
          y: -24 - 62 * smooth(q),
        };
        if (q >= 1) {
          this.cycle++;
          this.enter("tell");
        }
        break;
      case "defeat":
        break;
    }
  }
}
