import { Player } from "../physics/controller.ts";
import { clamp, type Vec } from "../physics/math.ts";
import { sweepBox } from "../physics/collision.ts";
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

export interface Command {
  move: Actions;
  fire: boolean;
  aim?: number;
}
export interface Checkpoint {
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
  chain = 0;
  lastKill = -300;
  constructor(act: number, trial = false, resume?: Checkpoint) {
    this.map = course(act);
    this.trial = trial;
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
    const par = this.map.finish / 330 + (this.map.id % 2 ? 25 : 0);
    const pace = this.time / 60;
    return !this.falls &&
      pace < par * 1.1 &&
      (this.trial || this.fish >= this.map.loot.length * 0.34)
      ? "S"
      : !this.falls && pace < par * 1.5
        ? "A"
        : this.falls < 3
          ? "B"
          : "C";
  }
  get info() {
    if (this.boss) {
      const b = this.boss;
      return b.open
        ? "Core open  •  Fire!"
        : region(this.map.id).boss +
            "  •  " +
            (b.warning ? "Watch for " : "") +
            b.move;
    }
    if (this.time < this.until) return this.notice;
    const x = this.player.p.x;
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
    return (
      this.map.hints.find((h) => x >= h.x - 128 && x < h.x + 465)?.label ?? ""
    );
  }
  private revive() {
    const c = this.checkpoint;
    this.flag = c.flag;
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
    this.dust.length = this.bullets.length = 0;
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
    p.hearts = 5;
    p.spawn(this.map.contact(c.flag ? this.map.flags[c.flag - 1]! : 86));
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
      this.points += this.chain * (Math.abs(this.player.v.x) > 325 ? 300 : 200);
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
    if (!p.ground && !p.swimming) {
      p.v.x -= Math.cos(this.aim) * 13;
      p.v.y -= Math.sin(this.aim) * 18;
    }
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
        for (const bot of this.bots)
          if (bot.life && Math.abs(s.x - bot.x) < 48)
            test(square(bot, 14), () => this.hit(bot, 1, Math.sign(s.dx)));
        const b = this.boss;
        if (b)
          test(square(b, 29), () => {
            if (!b.open || b.flash) return;
            b.strike(1);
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
      for (const block of this.map.blocks)
        if (
          !block.oneWay &&
          !block.broken &&
          !this.map.features.some((f) => f.block === block)
        )
          test(block, () => {});
      s.x += s.dx * t;
      s.y += s.dy * t;
      s.dy += s.gravity;
      if (touch) {
        s.age = 0;
        touch();
        this.sparks(s, "#ffd04a", 4);
      }
      if (Math.abs(s.x - p.p.x) > 535) s.age = 0;
    }
  }
  private collect() {
    const p = this.player;
    this.map.loot.forEach((o) => {
      const i = o.slot;
      if (o.kind === "heart" && p.hearts === 5) return;
      if (!close(o, p.p, 20) || this.taken.has(i)) return;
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
        this.points += 1250;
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
    if (this.springLock) this.springLock--;
    if (this.dash) this.dash--;
    if (p.ground && a.slide && p.hurt < 1.7) {
      this.charge = Math.min(48, this.charge + 1);
      if (this.charge === 18) this.events.push("charge");
    } else {
      if (a.releaseSlide && this.charge >= 18 && p.ground) {
        const dir = Math.sign(a.x) || p.facing;
        p.speed =
          dir *
          Math.min(710, Math.max(Math.abs(p.speed), 360 + this.charge * 7));
        this.dash = 32;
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
      if (f.kind === "jet" && p.swimming) p.v.x = Math.min(300, p.v.x + 20);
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
    p.lastEvent = "";
    p.step(this.dash ? { ...a, slide: true } : a);
    const ev = String(p.lastEvent);
    if (ev === "jump" || ev === "wall" || ev === "breach")
      this.events.push("jump");
    if (ev === "splash" || ev === "breach") {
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
    this.events.push("cheer");
    this.sparks(this.boss ?? this.player.p, "#ffcc38", 36);
    this.bullets.length = 0;
  }
  step(cmd: Command) {
    this.events.length = 0;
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
    this.collect();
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
          if (!p.ground) p.rebound();
        } else this.hurt();
      }
      if (!p.hearts) return;
    }
    if (!this.boss && p.p.x >= this.map.finish) {
      if (this.map.id % 2 === 0) {
        this.win();
        return;
      }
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
      b.tick(p.p.x - start, (x, y, dx, dy, gravity) =>
        this.shot(start + x, y, dx, dy, true, gravity),
      );
      b.x += start;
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
        b.strike(2);
        p.launch(-280, -260);
        this.events.push("impact");
        if (!b.hp) this.win();
      }
    }
    if (p.hearts) this.shots();
  }
}
