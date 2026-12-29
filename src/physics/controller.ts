import { tuning as P } from "../config/physics.ts";
import { idle, type Actions } from "../input/actions.ts";
import { dt } from "./clock.ts";
import {
  approach,
  cap,
  clamp,
  diff,
  dot,
  plus,
  scale,
  type Vec,
} from "./math.ts";
import {
  at,
  centre,
  iceState,
  frame,
  offset,
  type Block,
  type Contact,
  type Terrain,
  type Surface,
} from "./surfaces.ts";
import { distance, sweep, sweepBox } from "./collision.ts";

function moving(b: Block | undefined, time: number, h: number) {
  return b?.motion
    ? scale(diff(offset(b, time + h), offset(b, time)), 1 / h)
    : { x: 0, y: 0 };
}
export function reaction(c: Contact, r: number, speed: number) {
  const { surface: e, s } = c;
  return (speed * speed * e.k) / (1 - r * e.k) - P.gravity * frame(e, s).n.y;
}
export class Player {
  readonly world: Terrain;
  p: Vec;
  v: Vec = { x: 0, y: 0 };
  ground: Contact | null = null;
  speed = 0;
  facing = 1;
  time = 0;
  tick = 0;
  radius: number = P.standing;
  dive = false;
  usedDive = false;
  swimming = false;
  skimming = false;
  skidding = false;
  hurt = 0;
  hearts = 3;
  lastEvent = "";
  wallJumps = false;
  tour = false;
  private wall = 0;
  private wallTime = 0;
  private grace = 0;
  private crestTime = 0;
  private queued = 0;
  private jumpActive = false;
  private reenter = 0;
  private dropping: Surface | undefined;
  constructor(world: Terrain, position: Vec) {
    this.world = world;
    this.p = { ...position };
  }
  get sliding() {
    return this.radius === P.tucked;
  }
  get pose() {
    if (this.hearts === 0) return "defeat";
    if (this.hurt > 1.72) return "hurt";
    if (this.swimming) return "swim";
    if (this.skimming) return "slide";
    if (this.dive) return "dive";
    if (!this.ground) return this.v.y < 0 ? "rise" : "fall";
    if (this.sliding) return "slide";
    if (this.skidding) return "skid";
    const v = Math.abs(this.speed);
    return v < 1 ? "idle" : v < 120 ? "walk" : v < 320 ? "run" : "sprint";
  }
  private attach(c: Contact, speed: number, time: number) {
    this.skimming = false;
    this.wallTime = 0;
    this.ground = c;
    this.p = centre(c, this.radius, time);
    this.speed = clamp(speed, -P.limit, P.limit);
    this.v = plus(
      scale(frame(c.surface, c.s).t, this.speed),
      moving(c.surface.block, time, dt / P.substeps),
    );
    this.grace = P.coyote;
    this.jumpActive = false;
    this.usedDive = false;
    this.dive = false;
  }
  spawn(c: Contact, speed = 0) {
    this.crestTime = 0;
    this.attach(c, speed, this.time);
    if (speed) this.facing = Math.sign(speed);
  }
  private leave(reason: string) {
    this.ground = null;
    this.lastEvent = reason;
  }
  private resize(tuck: boolean) {
    if (tuck === this.sliding) return;
    const next = tuck ? P.tucked : P.standing;
    const target = this.ground ? centre(this.ground, next, this.time) : this.p;
    if (!tuck) {
      for (const item of this.world.nearby(target, target, next)) {
        if (
          "top" in item &&
          item.block !== this.ground?.surface.block &&
          !item.block.broken &&
          !item.block.oneWay &&
          distance(target, at(item.block, this.time)) < next - P.skin
        )
          return;
      }
    }
    this.p = target;
    this.radius = next;
  }
  private inLagoon(margin = 0) {
    return this.world.water.find(
      (w) =>
        w.skim && this.p.x >= w.x - margin && this.p.x <= w.x + w.w + margin,
    );
  }
  private jump() {
    const c = this.ground;
    let n = c ? frame(c.surface, c.s).n : { x: 0, y: -1 };
    // Tilt the velocity up into the flipper kick at the end of a skim.
    // Conserve speed before the normal jump impulse and its safety cap.
    if (
      c &&
      this.crestTime > 0 &&
      this.v.y <= 0 &&
      Math.abs(this.speed) >= P.kickMin
    ) {
      this.v = { x: this.speed * 0.8, y: -Math.abs(this.speed) * 0.6 };
      n = { x: 0, y: -1 };
    }
    this.crestTime = 0;
    if (!c) this.v.y = Math.min(this.v.y, 0);
    this.v = cap(plus(this.v, n, P.jump), P.limit);
    this.grace = 0;
    this.queued = 0;
    this.skimming = false;
    this.jumpActive = true;
    this.leave("jump");
  }
  private water(a: Actions, h: number) {
    this.crestTime = Math.max(0, this.crestTime - h);
    this.reenter = Math.max(0, this.reenter - h);
    // On an open pool the surface supports a fast belly slide. Keep using
    // air sweeps for the exit bank, so either shore can be approached.
    const pool = this.inLagoon();
    const ride =
      pool &&
      a.slide &&
      !this.swimming &&
      !this.reenter &&
      this.v.y >= 0 &&
      Math.abs(this.v.x) >= P.skimMin &&
      this.p.y >= pool.y - P.tucked - P.skin &&
      this.p.y <= pool.y - P.tucked + P.limit * h + P.skin;
    if (ride) {
      if (!this.skimming) {
        const speed = this.ground ? this.speed : this.v.x;
        this.leave("skim");
        this.resize(true);
        this.v = { x: speed, y: 0 };
        this.p.y = pool.y - P.tucked;
        this.usedDive = this.dive = this.jumpActive = false;
        this.skimming = true;
      }
      this.grace = P.coyote;
      return;
    }
    // Keep the tucked collider until landing or swimming, including a
    // release less than one radius from the far slope.
    this.skimming = false;
    const margin = this.swimming ? P.waterMargin : -P.waterMargin;
    const zone = this.world.water.find(
      (b) =>
        this.p.x >= b.x - margin &&
        this.p.x <= b.x + b.w + margin &&
        this.p.y >= b.y - margin &&
        this.p.y <= b.y + b.h + margin,
    );
    if (!this.swimming && zone && !this.reenter) {
      this.crestTime = 0;
      this.swimming = true;
      this.jumpActive = false;
      this.grace = 0;
      this.queued = 0;
      this.dive = false;
      this.usedDive = false;
      this.resize(false);
      this.leave("splash");
      this.v = cap(scale(this.v, 0.68), P.swim);
    } else if (
      this.swimming &&
      (!zone || (this.queued > 0 && this.p.y < zone.y + 22))
    ) {
      const launch = !!zone || (a.y < 0 && this.v.y < -95);
      this.swimming = false;
      if (launch) {
        this.v.y = Math.min(-P.jump * 0.86, this.v.y);
        this.jumpActive = !!zone;
      }
      this.reenter = 0.09;
      this.queued = 0;
      this.lastEvent = launch ? "breach" : "exit";
    }
  }
  private groundStep(a: Actions, h: number) {
    const c = this.ground!;
    const { surface: e, s } = c;
    const f = frame(e, s);
    if (reaction(c, this.radius, this.speed) < -P.releaseTolerance) {
      this.leave("detach");
      this.grace = 0;
      this.airStep(a, h, e);
      return;
    }
    const traction = P.drag[e.material];
    // A decisive first step, gentler acceleration as the runner opens out.
    const drive =
      P.drive +
      (this.tour ? 150 * Math.max(0, 1 - Math.abs(this.speed) / 260) : 0);
    const brake = P.brake + (this.tour ? (e.block ? 330 : 135) : 0);
    const input = clamp(a.x, -1, 1);
    const dir = Math.sign(input);
    const opposing = this.speed * input < 0;
    this.skidding = opposing && Math.abs(this.speed) > 175 && !this.sliding;
    if (input && this.sliding && !a.slide && Math.abs(this.speed) < 80) {
      // A forced crouch under a lintel must never trap a stopped player.
      this.speed = approach(this.speed, dir * 80, drive * h);
    } else if (
      input &&
      this.sliding &&
      !opposing &&
      Math.abs(this.speed) < P.paddleSlide &&
      a.slide &&
      this.inLagoon(P.skimApproach)
    ) {
      // Low speed flipper strokes keep a held Slide from stalling on the bank.
      this.speed = approach(
        this.speed,
        dir * P.paddleSlide,
        drive * Math.abs(input) * h,
      );
    } else if (input && !this.sliding) {
      if (opposing) {
        // Spend only the time needed to brake. Otherwise a small gravity
        // impulse can consume every subsequent tick on an uphill restart.
        const braking = Math.min(h, Math.abs(this.speed) / brake);
        this.speed =
          approach(this.speed, 0, brake * braking) +
          drive * input * (h - braking);
      } else if (Math.abs(this.speed) < P.run)
        this.speed = approach(
          this.speed,
          dir * P.run,
          drive * Math.abs(input) * h,
        );
      else if (Math.abs(this.speed) > P.run)
        this.speed = approach(
          this.speed,
          dir * P.run,
          traction.run * h * (this.tour ? 0.72 : 1),
        );
    } else {
      const friction = this.sliding
        ? traction.slide * (this.tour ? 0.63 : 1)
        : this.tour && e.block && e.material !== "ice"
          ? 860
          : traction.run;
      this.speed = approach(
        this.speed,
        0,
        (friction + (opposing ? brake : 0)) * h,
      );
    }
    const carving = this.sliding && this.speed * f.t.y > 0 && this.inLagoon();
    const pumping = this.tour && this.sliding && this.speed * f.t.y > 0;
    const downhill = P.gravity * f.t.y * (carving ? 1.24 : pumping ? 1.14 : 1);
    // Static friction holds on gentle slopes instead of accumulating tiny steps.
    if (input || this.speed !== 0 || Math.abs(downhill) > traction.run)
      this.speed += downhill * h;
    if (this.sliding && Math.abs(this.speed) > P.slide)
      this.speed = approach(
        this.speed,
        Math.sign(this.speed) * P.slide,
        45 * h,
      );
    this.speed = clamp(this.speed, -P.limit, P.limit);
    if (Math.abs(this.speed) < 1e-7) this.speed = 0;
    if (Math.abs(this.speed) > 1) this.facing = Math.sign(this.speed);
    // Consume centre distance, including the unused part at each connected seam.
    let amount = this.speed * h;
    let edge = e,
      along = s,
      exit = false;
    for (let joins = 0; joins < 12; joins++) {
      const factor = 1 - this.radius * edge.k;
      const target = along + amount / factor;
      const bounded = clamp(target, 0, edge.length);
      amount -= (bounded - along) * factor;
      along = bounded;
      if (bounded === target) break;
      const next = target < 0 ? edge.previous : edge.next;
      if (!next) {
        exit = true;
        break;
      }
      edge = next;
      along = amount < 0 ? edge.length : 0;
    }
    const contact = { surface: edge, s: along };
    const destination = centre(contact, this.radius, this.time + h);
    const move = diff(destination, this.p);
    const hit = sweep(this.world, this.p, move, this.radius, this.time, h, e);
    if (hit) {
      this.p = plus(plus(this.p, move, hit.u), hit.n, hit.push + P.skin);
      if (hit.contact) {
        this.attach(hit.contact, this.speed, this.time + h);
        return;
      }
      const alongAtHit = clamp(
        s + (this.speed * h * hit.u) / (1 - this.radius * e.k),
        0,
        e.length,
      );
      if (Math.abs(dot(hit.n, f.t)) > 0.01) {
        this.speed = 0;
        const correction = dot(
          diff(
            this.p,
            centre({ surface: e, s: alongAtHit }, this.radius, this.time + h),
          ),
          f.t,
        );
        this.attach(
          {
            surface: e,
            s: clamp(
              alongAtHit + correction / (1 - this.radius * e.k),
              0,
              e.length,
            ),
          },
          0,
          this.time + h,
        );
      } else this.leave("blocked");
      return;
    }
    this.attach(contact, this.speed, this.time + h);
    if (exit) {
      this.p = plus(this.p, frame(edge, along).t, amount);
      this.leave("edge");
    }
  }
  private airStep(a: Actions, h: number, departed?: Surface) {
    this.skidding = false;
    if (this.skimming) {
      this.v.x = approach(
        this.v.x,
        0,
        (P.skimDrag + (a.x * this.v.x < 0 ? P.brake : 0)) * h,
      );
    } else if (this.swimming) {
      const axis = cap({ x: a.x, y: a.y }, 1);
      this.v = cap(
        plus(scale(this.v, Math.exp(-P.drift * h)), axis, P.paddle * h),
        P.swim,
      );
      if (a.x) this.facing = Math.sign(a.x);
    } else {
      if (a.x && !this.dive) {
        if (this.v.x * a.x < 0 || Math.abs(this.v.x) < P.run)
          this.v.x = approach(
            this.v.x,
            Math.sign(a.x) * P.run,
            (P.airDrive + (this.tour ? (this.v.x * a.x < 0 ? 270 : 42) : 0)) *
              Math.abs(a.x) *
              h,
          );
        this.facing = Math.sign(a.x);
      }
      this.v = cap(
        {
          x: this.v.x,
          y:
            this.v.y +
            P.gravity *
              (this.tour && this.jumpActive && a.jump && Math.abs(this.v.y) < 85
                ? 0.85
                : 1) *
              h,
        },
        P.limit,
      );
    }
    let remaining = h;
    for (let pass = 0; pass < 5 && remaining > 1e-8; pass++) {
      const now = this.time + h - remaining;
      const delta = scale(this.v, remaining);
      const hit = sweep(
        this.world,
        this.p,
        delta,
        this.radius,
        now,
        remaining,
        undefined,
        departed,
      );
      if (!hit) {
        this.p = plus(this.p, delta);
        return;
      }
      this.p = plus(plus(this.p, delta, hit.u), hit.n, hit.push + P.skin);
      if (
        this.wallJumps &&
        hit.block &&
        !hit.block.oneWay &&
        Math.abs(hit.n.x) > 0.95 &&
        !this.swimming
      ) {
        this.wall = Math.sign(hit.n.x);
        this.wallTime = 0.11;
      }
      const obstacle = moving(hit.block, now, remaining);
      remaining *= 1 - hit.u;
      const relative = diff(this.v, obstacle);
      const closing = dot(relative, hit.n);
      if (hit.contact && !this.swimming && hit.n.y < -0.05 && closing <= 0) {
        const c = hit.contact;
        const tangent = frame(c.surface, c.s).t;
        let v = dot(relative, tangent);
        if (this.skimming) {
          v = this.v.x;
          this.crestTime = P.crestTime;
        }
        if (
          this.dive &&
          a.slide &&
          tangent.y * v > 0 &&
          Math.abs(tangent.y) > 0.14 &&
          this.inLagoon()
        ) {
          // Redirect a portion of impact energy, never exceeding impact speed.
          v = Math.sign(v) * Math.hypot(v, closing * 0.72);
        }
        this.attach(c, v, this.time + h - remaining);
        this.lastEvent = "land";
        if (remaining > 1e-8) {
          const start = this.time;
          this.time += h - remaining;
          this.groundStep(a, remaining);
          this.time = start;
        }
        return;
      }
      if (closing < 0) this.v = plus(this.v, hit.n, -closing);
    }
  }
  dropThrough() {
    if (!this.ground) return;
    this.dropping = this.ground.surface;
    this.leave("drop");
    this.grace = 0;
    // Clear the shallow one-way contact tolerance on the next substep.
    this.v.y = Math.max(this.v.y, 80);
  }
  damage() {
    if (this.hurt >= 1e-8 || !this.hearts) return false;
    this.crestTime = 0;
    this.hearts--;
    this.skimming = false;
    this.hurt = P.invulnerable;
    this.leave("damage");
    this.v = { x: -this.facing * 140, y: -215 };
    this.grace = 0;
    this.dive = this.jumpActive = false;
    this.queued = 0;
    return true;
  }
  launch(vy: number, vx = this.v.x) {
    this.rebound();
    this.wallTime = this.queued = 0;
    this.v = cap({ x: vx, y: vy }, P.limit);
  }
  rebound() {
    this.leave("bounce");
    this.v.y = -285;
    this.dive = this.usedDive = this.jumpActive = false;
    this.grace = 0;
  }
  step(a: Actions = idle) {
    if (!this.hearts) return;
    this.tick++;
    this.hurt = Math.max(0, this.hurt - dt);
    if (a.pressJump) this.queued = P.buffer;
    const h = dt / P.substeps;
    for (let i = 0; i < P.substeps; i++) {
      this.time = (this.tick - 1) * dt + i * h;
      const block = this.ground?.surface.block;
      if (block && (block.broken || iceState(block, this.time) === "open"))
        this.dropThrough();
      this.water(a, h);
      if (this.ground)
        this.resize(a.slide && Math.abs(this.speed) >= P.slideMin);
      this.wallTime = Math.max(0, this.wallTime - h);
      if (
        this.wallTime > 0 &&
        !this.ground &&
        !this.swimming &&
        this.queued > 0
      ) {
        this.facing = this.wall;
        this.v = { x: this.wall * 232, y: -415 };
        this.wallTime = this.grace = this.queued = 0;
        this.jumpActive = true;
        this.dive = false;
        this.lastEvent = "wall";
      }
      const canJump = this.ground || this.grace > 1e-8;
      if (!this.swimming && canJump && this.queued > 0) this.jump();
      else if (
        !this.swimming &&
        !this.skimming &&
        !this.ground &&
        i === 0 &&
        a.pressSlide &&
        !this.usedDive
      ) {
        this.dive = true;
        this.usedDive = true;
        this.jumpActive = false;
        this.grace = 0;
        this.v = cap(
          {
            x: this.v.x + this.facing * P.diveForward,
            y: Math.max(100, this.v.y + P.diveDown),
          },
          P.dive,
        );
        this.lastEvent = "dive";
      }
      if (this.jumpActive && !a.jump) {
        if (this.v.y < 0) this.v.y *= P.cut;
        this.jumpActive = false;
      }
      this.grace = Math.max(0, this.grace - h);
      this.queued = Math.max(0, this.queued - h);
      const from = this.p;
      if (this.ground) this.groundStep(a, h);
      else this.airStep(a, h, this.dropping);
      this.dropping = undefined;
      if (this.hurt < 1e-8)
        for (const hazard of this.world.hazards) {
          const move = diff(
            offset(hazard, this.time + h),
            offset(hazard, this.time),
          );
          if (
            sweepBox(
              from,
              diff(diff(this.p, from), move),
              this.radius,
              at(hazard, this.time),
            )
          ) {
            this.damage();
            break;
          }
        }
    }
    this.time = this.tick * dt;
  }
}
