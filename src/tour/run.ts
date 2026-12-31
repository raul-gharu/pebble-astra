import {
  advanceCrossings,
  powerUp,
  resetCrossings,
  rail,
} from "./crossings.ts";
import { lessons, station, canShoot, cross } from "./stunts.ts";
import { Player } from "../physics/controller.ts";
import { clamp, type Vec } from "../physics/math.ts";
import { sweepBox, sweepEdge } from "../physics/collision.ts";
import type { Actions } from "../input/actions.ts";
import type { Effect } from "../audio/effects.ts";
import { course, type Course } from "./course.ts";
import {
  octant,
  moveBot,
  Warden,
  type Shot,
  type Burst,
  type Unit,
} from "./combat.ts";
import { region } from "./atlas.ts";
import { intersects } from "./signatures.ts";

export interface Command {
  move: Actions;
  fire: boolean;
  aim?: number;
}
export interface Checkpoint {
  damage?: number;
  moves?: number;
  fast?: number;
  act: number;
  flag: number;
  fish: number;
  score: number;
  ticks: number;
  collected: number[];
  defeated: number[];
  broken: number[];
  falls: number;
}
const square = (v: Vec, r: number) => ({
  x: v.x - r,
  y: v.y - r,
  w: r * 2,
  h: r * 2,
});
const close = (a: Vec, b: Vec, r: number) =>
  Math.abs(a.x - b.x) < r && Math.abs(a.y - b.y) < r;
export class TourRun {
  readonly map: Course;
  readonly trial: boolean;
  readonly practice: boolean;
  player: Player;
  bots: Unit[];
  boss: Warden | null = null;
  bullets: Shot[] = [];
  dust: Burst[] = [];
  events: Effect[] = [];
  taken = new Set<number>();
  time = 0;
  fish = 0;
  points = 0;
  falls = 0;
  flag = 0;
  checkpoint: Checkpoint;
  charge = 0;
  dash = 0;
  rearm = 0;
  aim = 0;
  springLock = 0;
  power = 0;
  shield = false;
  gun: "triple" | "rapid" | "standard" = "standard";
  state: "active" | "respawn" | "won" | "results" = "active";
  wait = 0;
  shake = 0;
  notice = "";
  until = 0;
  flash = 0;
  bestChain = 0;
  damage = 0;
  moves = 0;
  fast = 0;
  get tricks() {
    return this.moves.toString(2).split("1").length - 1;
  }
  get pad() {
    const b = this.boss;
    if (
      b?.unlocked ||
      b?.transition ||
      (!b &&
        (!this.map.bonusDeck.broken ||
          Math.abs(this.player.p.x - this.map.practice) > 850))
    )
      return;
    return station(
      this.map.w,
      b ? this.map.finish + b.mark : this.map.practice,
      this.time,
      b?.phase ?? 1,
    );
  }
  private trip() {
    const q = this.pad;
    if (!q) return;
    this.events.push("relay");
    this.sparks(q, "#79ffdb", 21);
    this.shake = 4;
    if (this.boss) {
      this.boss.unlocked = true;
      // One recovery opportunity per new phase, never a clean-grade reset.
      if (this.boss.phase > 1 && this.player.hearts < 5) {
        this.player.hearts++;
        this.events.push("heal");
      }
      this.points += 500;
      this.bullets.forEach((s) => {
        if (s.hostile) s.age = 0;
      });
    } else {
      this.moves |= 16;
      this.map.bonusDeck.broken = this.map.bonusEnd.broken = false;
      this.points += 1000;
      this.effect(q, "points", 1000);
      this.say("Express route  •  Follow the gold");
    }
  }
  get crossing() {
    return this.map.crossings.find(
      (c) => this.player.p.x > c.x - 337 && this.player.p.x < c.end - 184,
    );
  }
  get highPearls() {
    return this.map.crossings.filter((a) => this.taken.has(a.slot)).length;
  }
  get gradeTip() {
    if (this.falls) return "Retry without a fall";
    if (this.damage) return "Go for a clean run";
    if (this.tricks < 2) return "Try a dash + backshot";
    if (this.fast < 90) return "Carry speed for 1.5s";
    if (!this.trial && this.fish < this.map.loot.length * 0.34)
      return "Find more fish";
    return this.rank === "S" ? "Perfect line" : "Beat the par time";
  }
  chain = 0;
  lastKill = -300;
  kicks = 2;
  stop = 0;

  gait = 0;
  gaze = 0;
  idle = 0;
  respawnGlow = 0;
  private buffered: Actions | undefined;
  private queuedShot: number | undefined;
  readonly echoes: (Vec & {
    age: number;
    kind:
      | "shell"
      | "blast"
      | "nova"
      | "wake"
      | "land"
      | "points"
      | "kick"
      | "hit"
      | "debris";
    value: number;
    vx: number;
    vy: number;
  })[] = [];
  private effect(
    pos: Vec,
    kind: TourRun["echoes"][number]["kind"],
    value = 0,
    vx = 0,
    vy = 0,
  ) {
    let q = this.echoes.find((o) => !o.age);
    if (!q) {
      if (this.echoes.length >= 72) return;
      q = { x: 0, y: 0, age: 0, kind, value, vx, vy };
      this.echoes.push(q);
    }
    Object.assign(q, { x: pos.x, y: pos.y, kind, value, vx, vy, age: 1 });
  }
  private scatter(pos: Vec) {
    this.effect(pos, "blast");
    for (let j = 0; j < 6; j++)
      this.effect(
        pos,
        "debris",
        j,
        Math.sin(j * 2.39 + this.time) * 2.8,
        -1.4 - j * 0.55,
      );
  }
  constructor(
    act: number,
    trial = false,
    resume?: Checkpoint,
    practice = false,
  ) {
    this.map = course(act);
    this.trial = trial;
    this.practice = practice && !!(act % 2);
    this.bots = this.map.enemies.map((b) => ({
      ...b,
      base: b,
      type: b.kind,
      life: b.kind === "guard" ? 3 : b.kind === "sentry" ? 2 : 1,
      flash: 0,
      wind: 70,
      push: 0,
    }));
    this.checkpoint = resume ?? {
      act,
      flag: 0,
      fish: 0,
      score: 0,
      ticks: 0,
      collected: [],
      defeated: [],
      broken: [],
      falls: 0,
    };
    this.player = this.revive();
  }
  get rank() {
    const par = this.map.finish / 330 + (this.map.id % 2 ? 30 : 0);
    const pace = this.time / 60;
    return !this.falls &&
      this.damage === 0 &&
      this.tricks >= 2 &&
      this.fast >= 90 &&
      pace < par * 1.1 &&
      (this.trial || this.fish >= this.map.loot.length * 0.34)
      ? "S"
      : !this.falls && this.damage <= 2 && this.tricks >= 1 && pace < par * 1.5
        ? "A"
        : this.falls < 3
          ? "B"
          : "C";
  }
  get info() {
    if (this.boss) {
      const b = this.boss;
      if (b.transition) {
        if (!b.zones.length && b.transition > 105)
          return "Next • " + lessons[this.map.w]!;
        return b.signature;
      }
      if (b.phase > 1 && b.age < 55 && !b.unlocked)
        return "New guard • " + lessons[this.map.w]!;
      if (!b.unlocked) return lessons[this.map.w]!;
      return b.open
        ? "Core open  •  Fire!"
        : region(this.map.id).boss +
            "  •  " +
            (b.warning ? "Watch for " : "") +
            b.move;
    }
    const area = this.crossing;
    if (area) {
      if (this.time < this.until && this.taken.has(area.slot))
        return this.notice;
      if (area.power) {
        if (!area.lights.every((l) => l.on))
          return "Hit the second lamp  •  " + Math.ceil(area.power / 60) + "s";
        return "Bridge lit  •  " + Math.ceil(area.power / 60) + "s";
      }
      if (
        this.player.p.x < area.x - 20 &&
        area === this.map.crossings[0] &&
        !this.taken.has(area.slot)
      )
        return "Hold Jump on gold for the high route";
      if (this.player.p.x < area.x + 295) return area.lesson;
      if (this.time < this.until) return this.notice;
      return "";
    }
    if (this.pad && this.player.p.x < this.map.practice + 140)
      return lessons[this.map.w]!;
    if (this.time < this.until) return this.notice;
    if (
      this.map.galleries.some(
        (r) =>
          !r.lit && this.player.p.x > r.x - 425 && this.player.p.x < r.x - 70,
      )
    )
      return "Jump and shoot the bullseye";
    const x = this.player.p.x;
    if (!this.trial && !this.flag && !this.boss && this.map.id === 0) {
      if (x > 630 && x < 1340 && !(this.moves & 4))
        return this.charge >= 18
          ? "Release Slide to dash!"
          : "Hold Slide until the bar turns gold";
      if (x >= 1340 && x < 2020 && !(this.moves & 1))
        return "Fire backwards to build speed";
      if (x >= 2020 && x < 2610 && !(this.moves & 2))
        return "Jump and fire down for lift";
    }
    if (
      this.map.features.some(
        (f) =>
          f.kind === "grate" &&
          x > f.x - 80 &&
          x < f.x + f.w &&
          this.player.p.y < 8 &&
          this.player.p.y > -36,
      )
    )
      return "Hold Down to drop through";
    if (this.player.swimming)
      return "Swim up or down  •  Jump near the surface";
    const hint =
      this.map.hints.find((h) => x >= h.x - 128 && x < h.x + 465)?.label ?? "";
    return this.moves & 4 && hint.startsWith("Hold Slide") ? "" : hint;
  }
  private revive() {
    const c = this.checkpoint;
    resetCrossings(this.map.crossings);
    this.flag = c.flag;
    this.damage = c.damage ?? 0;
    this.fast = c.fast ?? 0;
    this.moves = c.moves ?? 0;
    this.map.bonusDeck.broken = this.map.bonusEnd.broken = true;
    this.points = c.score;
    this.fish = c.fish;
    this.falls = c.falls;
    this.taken = new Set(c.collected);
    this.bots.forEach((b, i) => {
      b.life = c.defeated.includes(i)
        ? 0
        : b.type === "guard"
          ? 3
          : b.type === "sentry"
            ? 2
            : 1;
      b.x = b.base.x;
      b.flash = b.push = 0;
      b.wind = 70;
    });
    this.map.features.forEach((f, i) => {
      if (f.block) f.block.broken = c.broken.includes(i);
    });
    this.time = Math.max(this.time, c.ticks);
    this.boss = null;
    this.dust.length = this.bullets.length = this.echoes.length = 0;
    this.kicks = 2;
    this.stop = this.gaze = this.gait = this.idle = 0;
    this.respawnGlow = c.falls ? 36 : 0;
    this.buffered = undefined;
    this.queuedShot = undefined;
    this.lastKill = -300;
    for (const g of this.map.galleries) {
      g.lit = false;
      for (const d of g.decks) d.broken = true;
    }
    this.shield = false;
    this.gun = "standard";
    this.charge =
      this.dash =
      this.power =
      this.rearm =
      this.springLock =
      this.flash =
      this.chain =
      this.until =
      this.aim =
        0;
    const p = new Player(this.map.terrain, { x: 0, y: 0 });
    p.wallJumps = true;
    p.tour = true;
    p.hearts = 5;
    p.spawn(this.map.contact(c.flag ? this.map.flags[c.flag - 1]! : 86));
    if (this.practice) {
      this.flag = 2;
      p.spawn(this.map.contact(this.map.finish + 44));
      this.boss = new Warden(this.map.w);
      this.boss.x += this.map.finish;
    }
    return p;
  }
  private record() {
    this.checkpoint = {
      act: this.map.id,
      flag: this.flag,
      fish: this.fish,
      score: this.points,
      ticks: this.time,
      falls: this.falls,
      damage: this.damage,
      moves: this.moves,
      fast: this.fast,
      collected: [...this.taken],
      defeated: this.bots.flatMap((b, i) => (b.life ? [] : [i])),
      broken: this.map.features.flatMap((f, i) => (f.block?.broken ? [i] : [])),
    };
  }
  private say(label: string) {
    this.notice = label;
    this.until = this.time + 88;
  }
  private sparks(v: Vec, color: string, n = 8) {
    for (let i = 0; i < n; i++) {
      let q = this.dust.find((d) => !d.life);
      if (!q) {
        if (this.dust.length >= 96) return;
        q = { x: 0, y: 0, t: 0, life: 0, dx: 0, dy: 0, color, size: 0 };
        this.dust.push(q);
      }
      const r = i * 2.4 + this.time;
      q.x = v.x;
      q.y = v.y;
      q.t = q.life = 10 + (i % 11);
      q.dx = Math.cos(r) * (1 + (i % 4));
      q.dy = Math.sin(r) * (1 + (i % 3)) - 1;
      q.color = i % 3 ? color : "#fff";
      q.size = 1 + (i % 3);
    }
  }
  private hurt() {
    const p = this.player;
    if (p.hurt > 0) return;
    if (this.shield) {
      this.shield = false;
      p.hurt = 1;
      this.events.push("impact");
      this.sparks(p.p, "#52faff");
      return;
    }
    if (!p.damage()) return;
    if (this.boss?.transition) this.boss.clean = false;
    this.damage++;
    this.events.push("hurt");
    this.charge = this.dash = 0;
    this.shake = 9;
    if (!p.hearts) {
      this.state = "respawn";
      this.wait = 51;
      this.checkpoint.falls = ++this.falls;
      this.checkpoint.ticks = this.time;
      this.events.push("break");
    }
  }
  private hit(b: Unit, amount: number, dir: number) {
    if (
      b.type === "guard" &&
      amount === 1 &&
      Math.abs(this.player.p.y - b.y) < 24 &&
      this.player.p.x < b.x &&
      b.base.x > 1200
    ) {
      if (!b.flash) {
        this.say("Armour  •  Slide or jump on top");
        this.events.push("impact");
      }
      b.flash = 10;
      this.sparks(b, "#ffbd39", 3);
      return;
    }
    b.life = Math.max(0, b.life - amount);
    b.flash = 7;
    b.push = dir * 2.2;
    this.sparks(b, "#ff943c", b.life ? 4 : 15);
    this.events.push(b.life ? "impact" : "break");
    if (!b.life) {
      this.chain =
        this.time - this.lastKill < 100 ? Math.min(this.chain + 1, 5) : 1;
      this.lastKill = this.time;
      this.bestChain = Math.max(this.chain, this.bestChain);
      const reward = this.chain * (Math.abs(this.player.v.x) > 325 ? 300 : 200);
      this.points += reward;
      this.scatter(b);
      this.effect(b, "points", reward);
      if (this.chain >= 2) {
        this.stop = 2;
        this.shake = Math.max(this.shake, 3);
        this.events.push("chain");
      }
      // A rush at speed discharges into nearby machines once.
      if (this.chain >= 2 && Math.abs(this.player.v.x) > 325) {
        for (const other of this.bots)
          if (other.life && close(other, b, 96)) {
            other.life--;
            other.flash = 7;
            if (!other.life) {
              this.points += 200;
              this.effect(other, "points", 200);
              this.scatter(other);
            }
          }
      }
      if (this.chain >= 2) this.say("Rush combo ×" + this.chain);
    }
  }
  private shot(
    x: number,
    y: number,
    dx: number,
    dy: number,
    hostile = false,
    gravity = 0,
  ) {
    let q = this.bullets.find((b) => b.age <= 0);
    if (!q) {
      if (this.bullets.length >= 64) return;
      q = { x, y, dx, dy, age: 0, hostile, gravity };
      this.bullets.push(q);
    }
    q.x = x;
    q.y = y;
    q.dx = dx;
    q.dy = dy;
    q.hostile = hostile;
    q.gravity = gravity;
    q.age = hostile ? 160 : 48;
  }
  private shoot(cmd: Command) {
    const p = this.player;
    if (this.rearm > 0) this.rearm--;
    if (this.flash > 0) this.flash--;
    if (!cmd.fire) {
      if (!this.flash) this.aim = p.facing > 0 ? 0 : Math.PI;
      return;
    }
    this.aim = cmd.aim ?? octant(cmd.move.x, cmd.move.y, p.facing);
    if (this.rearm) return;
    this.rearm = this.gun === "rapid" ? 5 : 10;
    this.flash = 4;
    this.events.push("fire");
    for (const delta of this.gun === "triple" ? [-0.19, 0, 0.19] : [0]) {
      const angle = this.aim + delta;
      this.shot(
        p.p.x,
        p.p.y + 2,
        Math.cos(angle) * 14 + p.v.x / 180,
        Math.sin(angle) * 14,
      );
    }
    const dx = Math.cos(this.aim),
      dy = Math.sin(this.aim);
    if (!p.swimming)
      this.effect(
        { x: p.p.x + dx * 10, y: p.p.y + dy * 10 - 3 },
        "shell",
        0,
        -Math.sign(dx) * 1.15 + p.v.x / 115,
        -2.6,
      );
    if (p.swimming) return;
    // Firing against established motion pumps speed without turning.
    const speed = p.ground ? p.speed : p.v.x;
    if (speed * dx < -80 && !this.boss) {
      const kick =
        Math.sign(speed) *
        Math.min(p.sliding ? 78 : 54, Math.max(0, 710 - Math.abs(speed)));
      if (Math.abs(kick) > 1) this.moves |= 1;
      if (p.ground) p.speed += kick;
      else p.v.x += kick;
      this.effect(p.p, "kick", p.facing);
    } else if (!p.ground) p.v.x -= dx * (dy > 0.65 ? 42 : 10);
    else if (!this.boss && p.speed * dx > 380) p.speed -= dx * 13;
    if (!p.ground && dy > 0.65 && this.kicks && !p.dive) {
      this.kicks--;
      this.moves |= 2;
      p.v.y = Math.max(-475, p.v.y - 148 * dy);
      this.effect({ x: p.p.x, y: p.p.y + 16 }, "kick", 0);
      this.events.push("kick");
    } else if (!p.ground && dy < 0) p.v.y -= dy * 18;
  }
  private shots() {
    const p = this.player;
    for (const s of this.bullets) {
      if (!s.age) continue;
      s.age--;
      const v = { x: s.dx, y: s.dy };
      let t = 1;
      let touch: (() => void) | undefined;
      function test(
        box: { x: number; y: number; w: number; h: number },
        onHit: () => void,
      ) {
        const hit = sweepBox(s, v, s.hostile ? 5 : 2, box);
        if (hit && hit.u <= t) {
          touch = onHit;
          t = hit.u;
        }
      }
      if (s.hostile) {
        test(square(p.p, p.radius * 0.75), () => this.hurt());
      } else {
        for (const a of this.map.crossings)
          for (const [index, lamp] of a.lights.entries()) {
            if (lamp.on || Math.abs(s.x - lamp.x) > 39) continue;
            test(square(lamp, 14), () => {
              const ready = powerUp(a, index);
              if (ready) this.effect(lamp, "nova");
              this.sparks(lamp, "#70ffe4", 15);
              this.events.push("relay");
            });
          }
        const pad = this.pad;
        if (pad && canShoot(this.map.w, s))
          test(square(pad, 17), () => this.trip());
        for (const relay of this.map.galleries) {
          if (relay.lit || Math.abs(s.x - relay.x) > 52) continue;
          test(relay, () => {
            relay.lit = true;
            for (const d of relay.decks) d.broken = false;
            this.sparks(relay, "#8afff1", 18);
            this.events.push("relay");
            this.say("Sky route open  •  Ride the green pad");
          });
        }
        for (const bot of this.bots)
          if (bot.life && Math.abs(s.x - bot.x) < 48)
            test(square(bot, 14), () => this.hit(bot, 1, Math.sign(s.dx)));
        const b = this.boss;
        if (b)
          test(square(b, 29), () => {
            if (!b.open || b.flash) return;
            this.strike(b, 1);
            this.stop = 2;
            this.shake = 5;
            this.events.push("impact");
            if (!b.hp) this.win();
          });
      }
      for (const f of this.map.features)
        if (f.block && !f.block.broken)
          test(f, () => {
            if (f.block && !s.hostile) {
              f.block.broken = true;
              this.points += 80;
              this.events.push("break");
              this.sparks(s, "#68e7ff", 14);
            }
          });
      for (const block of this.map.obstacles(s.x))
        if (!block.broken) test(block, () => {});
      // Stop shots at the exact track surface before a target behind a crest.
      // One-way decks and the painted inside of a loop remain permeable.
      if (!s.hostile) {
        const end = { x: s.x + s.dx, y: s.y + s.dy };
        for (const edge of this.map.terrain.nearby(s, end, 3)) {
          if ("top" in edge || edge.branch === "loop") continue;
          const hit = sweepEdge(edge, s, v, 2);
          if (hit && hit.u < t) {
            t = hit.u;
            touch = () => {};
          }
        }
      }
      s.x += s.dx * t;
      s.y += s.dy * t;
      s.dy += s.gravity;
      if (touch) {
        s.age = 0;
        if (!s.hostile) {
          this.effect(s, "hit", Math.sign(s.dx));
          if (!this.boss && Math.abs(s.x - p.p.x) < 200)
            this.events.push("ping");
        }
        touch();
        this.sparks(s, "#ffd04a", 4);
      }
      if (Math.abs(s.x - p.p.x) > 535) s.age = 0;
    }
  }
  private collect() {
    const p = this.player;
    this.map.prizes(p.p.x).forEach((o) => {
      const i = o.slot;
      if (
        this.map.galleries.some(
          (r) => !r.lit && i >= r.prize && i < r.prize + 6,
        )
      )
        return;
      if (this.map.hidden(i)) return;
      if (o.kind === "heart" && p.hearts === 5) return;
      const crest =
        o.kind === "pearl" && this.map.crossings.find((a) => a.slot === i);
      if (!close(o, p.p, crest ? 28 : 20) || this.taken.has(i)) return;
      this.taken.add(i);
      this.sparks(o, "#ffcd46", 4);
      if (o.kind === "fish") {
        this.fish++;
        this.points += 100;
        this.events.push("gem");
        return;
      }
      this.events.push("heal");
      this.points += 250;
      if (o.kind === "heart") {
        p.hearts = Math.min(5, p.hearts + 1);
        this.say("Heart restored");
      } else if (o.kind === "pearl") {
        if (crest) {
          this.events.push("chain");
          this.kicks = 2;
          this.effect(o, "nova");
          this.points += 2250;
          this.effect(o, "points", 2500);
          this.say("High pearl  " + this.highPearls + " / 4  •  +2500");
          return;
        }
        this.points += 1250;
        this.effect(o, "points", 1500);
        this.say("Secret pearl  +1500");
      } else if (o.kind === "shield") {
        this.shield = true;
        this.say("Bubble shield");
      } else {
        this.power = 420;
        this.gun = o.kind;
        this.say(
          o.kind === "triple"
            ? "Triple shot  •  7 seconds"
            : "Rapid fire  •  7 seconds",
        );
      }
    });
    if (
      this.flag < this.map.flags.length &&
      p.p.x >= this.map.flags[this.flag]!
    ) {
      this.flag++;
      p.hearts = 5;
      this.record();
      this.say("Checkpoint " + this.flag + "  •  Full health");
      this.events.push("flag");
    }
  }
  private travel(a: Actions) {
    const p = this.player;
    const { fire, cracked } = advanceCrossings(
      this.map.crossings,
      p,
      this.time,
    );
    if (fire) this.hurt();
    if (cracked) this.events.push("break");
    if (this.springLock) this.springLock--;
    if (this.dash) this.dash--;
    if (p.ground && a.slide && p.hurt < 1.7 && Math.abs(p.speed) > 18) {
      this.charge = Math.min(48, this.charge + 1);
      if (this.charge === 18) this.events.push("charge");
    } else {
      if (a.releaseSlide && this.charge >= 18 && p.ground) {
        const dir = Math.sign(a.x) || p.facing;
        p.speed =
          dir *
          Math.min(710, Math.max(Math.abs(p.speed), 360 + this.charge * 7));
        this.dash = 32;
        this.moves |= 4;
        this.shake = 3;
        this.events.push("boost");
        this.sparks(p.p, "#9cffff", 12);
      }
      this.charge = 0;
    }
    for (const f of this.map.features) {
      if (p.p.x < f.x - 6 || p.p.x > f.x + f.w + 6) continue;
      const high = f.y - p.p.y;
      if (
        f.kind === "grate" &&
        a.y > 0.5 &&
        p.ground?.surface.branch === "tour"
      )
        p.dropThrough();
      if (
        f.kind === "spring" &&
        high < 19 &&
        high > -6 &&
        p.v.y >= 0 &&
        !this.springLock
      ) {
        p.launch(-612, p.v.x);
        this.springLock = 24;
        this.events.push("spring");
        this.sparks(p.p, "#ffda50");
      }
      if (
        f.kind === "boost" &&
        p.ground &&
        Math.abs(high) < 18 &&
        !this.springLock &&
        (!p.ground.surface.block || p.ground.surface.block.y === f.y + 7)
      ) {
        p.speed = Math.max(660, p.speed);
        this.dash = 19;
        this.springLock = 20;
        this.events.push("boost");
        this.sparks(p.p, "#85fffe");
      }
      if (f.kind === "spikes" && Math.abs(high) < 10) this.hurt();
      if (f.kind === "jet" && p.swimming && p.p.y < 145 && a.x >= 0)
        p.v.x = Math.min(300, p.v.x + 7);
      if (
        (f.kind === "fan" || f.kind === "jet") &&
        high < 110 &&
        high >= 0 &&
        !p.swimming &&
        !this.springLock
      ) {
        p.launch(-538, Math.max(235, p.v.x));
        this.springLock = 26;
        this.events.push("spring");
      }
      if (f.kind === "belt" && p.ground && high < 12)
        p.speed = Math.min(558, p.speed + 16);
      if (
        f.kind === "beam" &&
        this.time % 155 > 90 &&
        high < 27 &&
        high > 0 &&
        !p.sliding
      )
        this.hurt();
    }
    for (const r of this.map.galleries) {
      if (!r.lit || this.springLock) continue;
      if (p.p.x >= r.x - 18 && p.p.x < r.x + 52 && Math.abs(p.p.y + 70) < 26) {
        p.launch(-608, 378);
        this.springLock = 28;
        this.events.push("relay");
        this.sparks(p.p, "#62ffdd", 14);
      } else if (
        p.ground?.surface.block === r.decks[3] &&
        p.p.x > r.decks[3]!.x + 115
      ) {
        p.speed = Math.max(696, p.speed);
        this.dash = 24;
        this.springLock = 45;
        this.events.push("boost");
      }
    }
    if (
      !this.boss &&
      !this.map.bonusDeck.broken &&
      p.ground &&
      p.p.x >= this.map.practice + 62 &&
      p.p.x < this.map.practice + 145 &&
      !this.springLock
    ) {
      p.launch(-598, 420);
      this.springLock = 30;
      this.events.push("spring");
    }
    // A pressed jump on the golden takeoff rail redirects the impulse
    // vertically. No forced launch. Short hops still use the lower road.
    const section = this.crossing;
    if (
      section &&
      p.ground &&
      a.pressJump &&
      p.p.x >= section.x + rail.start &&
      p.p.x <= section.x + rail.end
    ) {
      p.launch(-561, p.v.x);
      this.events.push("spring");
      this.sparks(p.p, "#ffdb74", 12);
    }
    const fall = p.ground ? 0 : p.v.y;
    p.lastEvent = "";
    p.step(this.dash ? { ...a, slide: true } : a);
    if (p.ground) {
      this.kicks = 2;
      if (fall > 205) {
        this.effect({ x: p.p.x, y: p.p.y + p.radius }, "land");
        this.sparks(
          { x: p.p.x, y: p.p.y + p.radius },
          this.map.w === 1 ? "#ffdf8f" : "#bbebff",
          fall > 350 ? 11 : 5,
        );
        this.events.push("land");
        if (fall > 490) this.shake = Math.max(this.shake, 3);
      }
      if (!p.sliding && Math.abs(p.speed) > 65) {
        this.gait += Math.abs(p.speed) / 60;
        if (this.gait > 56) {
          this.gait %= 56;
          this.events.push(
            p.ground.surface.block || this.map.w === 2 || this.map.w >= 4
              ? "metal"
              : this.map.w === 1
                ? "sand"
                : "snow",
          );
        }
      }
    }
    this.gaze = p.ground && Math.abs(p.speed) < 2 ? Math.sign(a.y) : 0;
    this.idle =
      p.ground && Math.abs(p.speed) < 2 && !this.gaze ? this.idle + 1 : 0;
    const ev = String(p.lastEvent);
    if (ev === "jump" || ev === "wall" || ev === "breach")
      this.events.push("jump");
    if (ev === "splash" || ev === "breach") {
      this.effect(p.p, "wake");
      this.events.push("splash");
      this.sparks(p.p, "#5be8ff", 15);
    }
    if (ev === "dive") this.events.push("dive");
    if (p.ground && Math.abs(p.speed) > 290 && this.time % 5 === 0)
      this.sparks({ x: p.p.x - p.facing * 11, y: p.p.y + 9 }, "#a0ecff", 3);
    if (p.p.x < 16) {
      p.spawn(this.map.contact(16));
    }
    if (p.p.y > 580) {
      p.spawn(
        this.map.contact(this.flag ? this.map.flags[this.flag - 1]! : 86),
      );
      this.hurt();
    }
  }
  private win() {
    if (this.state !== "active") return;
    this.points += this.boss ? 5000 : 1000;
    this.wait = 90;
    this.shake = 10;
    this.state = "won";
    if (this.boss) this.scatter(this.boss);
    this.events.push("cheer");
    this.sparks(this.boss ?? this.player.p, "#ffcc38", 36);
    this.bullets.length = 0;
  }
  private remember(input: Actions): Actions {
    const b = this.buffered;
    if (!b) return input;
    return {
      ...input,
      pressJump: b.pressJump || input.pressJump,
      releaseJump: b.releaseJump || input.releaseJump,
      pressSlide: b.pressSlide || input.pressSlide,
      releaseSlide: b.releaseSlide || input.releaseSlide,
    };
  }
  step(cmd: Command) {
    this.events.length = 0;
    if (this.respawnGlow) this.respawnGlow--;
    for (const q of this.echoes)
      if (q.age) {
        q.x += q.vx;
        q.y += q.vy;
        if (q.kind === "debris" || q.kind === "shell") q.vy += 0.21;
        q.age++;
        if (
          q.age >
          (q.kind === "points"
            ? 42
            : q.kind === "nova"
              ? 40
              : q.kind === "wake" || q.kind === "debris"
                ? 26
                : q.kind === "shell"
                  ? 16
                  : 12)
        )
          q.age = 0;
      }
    for (const q of this.dust)
      if (q.life) {
        q.x += q.dx;
        q.y += q.dy;
        q.dy += 0.19;
        q.life--;
      }
    if (this.shake) this.shake--;
    if (this.state !== "active") {
      if (this.state === "results") return;
      if (--this.wait <= 0) {
        if (this.state === "respawn") {
          this.player = this.revive();
          this.state = "active";
        } else this.state = "results";
      }
      return;
    }
    this.time++;
    if (this.stop) {
      this.stop--;
      this.buffered = this.remember(cmd.move);
      if (cmd.fire)
        this.queuedShot =
          cmd.aim ?? octant(cmd.move.x, cmd.move.y, this.player.facing);
      return;
    }
    if (this.buffered) {
      cmd = { ...cmd, move: this.remember(cmd.move) };
      this.buffered = undefined;
      if (this.queuedShot !== undefined) {
        if (!cmd.fire) cmd = { ...cmd, fire: true, aim: this.queuedShot };
        this.queuedShot = undefined;
      }
    }
    if (cmd.fire || this.boss) this.idle = 0;
    if (this.player.swimming && this.time % 81 === 0)
      this.events.push("bubbles");
    else if (!this.boss && this.time % 232 === 16)
      this.events.push(
        this.map.w < 2 ? "surf" : this.map.w === 3 ? "wind" : "power",
      );
    if (this.power && !--this.power) this.gun = "standard";
    this.travel(cmd.move);
    if (!this.player.hearts) return;
    this.shoot(cmd);
    this.map.movePrizes(this.player.time);
    this.collect();
    if (!this.boss && Math.abs(this.player.v.x) >= 450) this.fast++;
    const pad = this.pad;
    if (
      pad &&
      cross(
        this.map.w,
        this.player.p.x - pad.x,
        this.player.p.y - pad.y,
        this.player,
      )
    )
      this.trip();
    const p = this.player;
    for (const b of this.bots) {
      if (!b.life || Math.abs(b.base.x - p.p.x) > 450) continue;
      moveBot(b, this.time, p.p, this.map.height);
      if (
        b.wind <= 0 &&
        Math.abs(b.x - p.p.x) < 236 &&
        ["sentry", "wing", "sub"].includes(b.type)
      ) {
        const rad = Math.atan2(p.p.y - b.y, p.p.x - b.x);
        this.shot(b.x, b.y, Math.cos(rad) * 2.65, Math.sin(rad) * 2.65, true);
        b.wind = 112 - this.map.w * 6;
      }
      if (close(b, p.p, 22)) {
        if (
          p.sliding ||
          p.dive ||
          (!p.ground && p.v.y > 30 && p.p.y < b.y - 5)
        ) {
          this.hit(b, 3, p.facing);
          if (!p.ground) {
            p.rebound();
            this.kicks = Math.min(2, this.kicks + 1);
            this.moves |= 8;
          }
        } else this.hurt();
      }
      if (!p.hearts) return;
    }
    if (!this.boss && p.p.x >= this.map.finish) {
      if (this.map.id % 2 === 0) {
        this.win();
        return;
      }
      // A clean start after a long technical approach. Damage still counts
      // towards the grade. The arena lock prevents repeated heals.
      this.player.hearts = 5;
      this.boss = new Warden(this.map.w);
      this.boss.x += this.map.finish;
      this.bullets.length = 0;
    }
    const b = this.boss;
    if (b) {
      const start = this.map.finish;
      if (p.p.x < start + 12 || p.p.x > start + 412) {
        const edge = clamp(p.p.x, start + 12, start + 412);
        if (p.ground) p.spawn(this.map.contact(edge));
        else {
          p.p.x = edge;
          p.v.x = 0;
        }
      }
      const wasTransition = b.transition;
      b.tick(p.p.x - start, (x, y, dx, dy, gravity) =>
        this.shot(start + x, y, dx, dy, true, gravity),
      );
      b.x += start;
      if (wasTransition) {
        if (b.zones.some((z) => intersects(z, p.p.x - start, p.p.y, p.sliding)))
          this.hurt();
        if (!b.transition && b.clean) {
          this.points += 1000;
          this.effect(p.p, "points", 1000);
          this.events.push("chain");
        }
        if (p.hearts) this.shots();
        return;
      }
      if (b.age === b.recovery && b.unlocked) this.events.push("chain");
      if (
        !b.open &&
        (close(b, p.p, 31) ||
          (b.laser && Math.abs(p.p.y + 27) < 18 && p.p.x < b.x && !p.sliding))
      )
        this.hurt();
      if (
        b.open &&
        close(b, p.p, 31) &&
        !b.flash &&
        (p.sliding || p.dive || (!p.ground && p.v.y > 0))
      ) {
        this.strike(b, 2);
        p.launch(-280, -260);
        this.events.push("impact");
        if (!b.hp) this.win();
      }
    }
    if (p.hearts) this.shots();
  }
  private strike(b: Warden, amount: number) {
    b.strike(amount);
    if (b.transition || !b.hp) {
      this.bullets.forEach((s) => {
        if (s.hostile) s.age = 0;
      });
      this.sparks(b, region(this.map.id).colors[4], 20);
      this.effect(b, "nova");
    }
  }
}
