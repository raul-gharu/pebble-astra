import { hazard } from "../entities/machinery.ts";
import { points, rules, defeatTicks, type Mode } from "../config/rules.ts";
import { tuning } from "../config/physics.ts";
import { sample, contact } from "../entities/bots.ts";
import type { Actions } from "../input/actions.ts";
import { Player } from "../physics/controller.ts";
import { diff, type Vec } from "../physics/math.ts";
import { sweepBox } from "../physics/collision.ts";
import type {
  Section,
  Anchor,
  Pickup,
} from "../levels/frostfall-coast/section.ts";
import {
  copyProgress,
  emptyProgress,
  validSnapshot,
  type Snapshot,
  type Progress,
} from "./progress.ts";

type Status = "playing" | "paused" | "defeat" | "over" | "finished";
export class Run {
  readonly map: Section;
  readonly mode: Mode;
  readonly id: string;
  player: Player;
  status: Status = "playing";
  lives: number | null;
  earned = 0;
  deaths = 0;
  progress = emptyProgress();
  checkpoint: Progress | null = null;
  safe: Anchor;
  revision = 0;
  notice = "";
  noticeUntil = 0;
  private wait = 0;
  constructor(map: Section, mode: Mode, id: string) {
    this.map = map;
    this.mode = mode;
    this.id = id;
    this.lives = rules[mode].lives;
    this.safe = map.start;
    this.player = this.spawn();
  }
  static restore(map: Section, data: unknown) {
    if (!validSnapshot(data, map)) return null;
    const game = new Run(map, data.mode, data.runId);
    game.progress = copyProgress(data.progress);
    game.checkpoint = data.checkpoint ? copyProgress(data.checkpoint) : null;
    game.safe = map.anchors.get(data.anchor)!;
    game.lives = data.lives;
    game.deaths = data.deaths;
    game.earned = data.earned;
    game.player = game.spawn(data.hearts);
    return game;
  }
  snapshot(): Snapshot | null {
    if (this.status === "over" || this.status === "finished") return null;
    return {
      schema: 1,
      level: this.map.level,
      content: this.map.version,
      runId: this.id,
      mode: this.mode,
      phase: "traversal",
      hearts: this.player.hearts,
      lives: this.lives,
      deaths: this.deaths,
      earned: this.earned,
      anchor: this.safe.id,
      progress: copyProgress(this.progress),
      checkpoint: this.checkpoint ? copyProgress(this.checkpoint) : null,
    };
  }
  private spawn(hearts: number = rules[this.mode].hearts) {
    const p = new Player(this.map.world, { x: 0, y: 0 });
    p.hearts = hearts;
    p.tick = this.progress.ticks;
    p.time = p.tick / tuning.hz;
    if (this.safe.waterY !== undefined) {
      p.p = { x: this.safe.x, y: this.safe.waterY };
      p.swimming = true;
    } else p.spawn(this.safe.contact);
    return p;
  }
  pause() {
    if (this.status === "playing" || this.status === "defeat") {
      this.status = "paused";
      this.revision++;
    }
  }
  resume() {
    if (this.status === "paused")
      this.status = this.wait > 0 ? "defeat" : "playing";
  }
  restart() {
    if (this.status === "playing" || this.status === "paused") this.lose();
  }
  private lose() {
    // Commit the new, playable state before displaying the defeat transition.
    this.deaths++;
    this.revision++;
    if (this.lives !== null && --this.lives === 0) {
      this.status = "over";
      return;
    }
    const back = this.mode === "easy" ? this.checkpoint : null;
    this.progress = back ? copyProgress(back) : emptyProgress();
    this.checkpoint = back;
    this.safe =
      this.map.anchors.get(back?.flags.at(-1) ?? "") ?? this.map.start;
    this.player = this.spawn();
    this.status = "defeat";
    this.wait = defeatTicks;
    this.notice = back
      ? "Back at checkpoint " + back.flags.length
      : "Try again";
    this.noticeUntil = this.progress.ticks + 75;
  }
  private tell(message: string) {
    this.notice = message;
    this.noticeUntil = this.progress.ticks + 75;
  }
  private pickup(item: Pickup) {
    const g = this.progress;
    if (g.taken.includes(item.id)) return;
    if (item.kind === "heart") {
      if (this.player.hearts >= rules[this.mode].hearts) return;
      this.player.hearts++;
      this.tell("Heart restored");
    } else {
      g.gems++;
      g.score += points.pebble;
      if (this.lives !== null && g.gems >= (g.awards + 1) * points.extraAt) {
        g.awards++;
        this.lives++;
        this.earned++;
        this.revision++;
        this.tell("Extra life!");
      }
    }
    g.taken.push(item.id);
  }
  private collect(from: Vec) {
    const p = this.player;
    const move = diff(p.p, from);
    for (const item of this.map.nearbyGifts(p.p.x, 42)) {
      if (Math.abs(item.x - p.p.x) > 42) continue;
      const r = item.kind === "gem" ? 7 : 8;
      if (
        sweepBox(from, move, p.radius, {
          x: item.x - r,
          y: item.y - r,
          w: r * 2,
          h: r * 2,
        })
      )
        this.pickup(item);
    }
  }
  private markSafe() {
    const p = this.player,
      g = this.progress;
    const flag = this.map.checks[g.flags.length];
    if (flag && p.p.x >= flag.x - 0.001) {
      g.flags.push(flag.id);
      this.checkpoint = copyProgress(g);
      this.safe = flag;
      p.hearts = rules[this.mode].hearts;
      this.tell(
        "Checkpoint " + g.flags.length + " / " + this.map.checks.length,
      );
      this.revision++;
    } else if ((p.ground || p.swimming) && !p.sliding && p.hurt <= 0) {
      for (const a of this.map.safe) {
        if (
          Math.abs(a.x - p.p.x) <= 12 &&
          (a.waterY !== undefined
            ? p.swimming
            : a.contact.surface === p.ground?.surface) &&
          a.x <= p.p.x
        )
          this.safe = a;
      }
    }
  }
  step(a: Actions) {
    if (this.status === "defeat") {
      if (--this.wait <= 0) this.status = "playing";
      return;
    }
    if (this.status !== "playing") return;
    const p = this.player,
      g = this.progress;
    const from = p.p,
      velocity = p.v,
      diving = p.dive,
      sliding = p.sliding,
      health = p.hearts;
    if (
      a.y > 0.5 &&
      p.ground?.surface.branch === "main" &&
      this.map.gateAt(p.p.x)
    )
      p.dropThrough();
    p.step(a);
    g.ticks++;
    for (const t of this.map.threats) {
      if (Math.abs(t.x - p.p.x) > 50 || p.hurt > 0) continue;
      const next = hazard(t, g.ticks, this.mode);
      const before = hazard(t, g.ticks - 1, this.mode);
      if (
        next.live &&
        sweepBox(
          from,
          diff(diff(p.p, from), diff(next, before)),
          p.radius,
          before,
        )
      )
        p.damage();
    }
    if (!p.hearts || p.p.y > this.map.bottom || p.p.x < -80) {
      this.lose();
      return;
    }
    for (const b of this.map.bots) {
      if (Math.abs(b.x - p.p.x) > 145 || g.defeated.includes(b.id)) continue;
      const result = contact(
        p,
        from,
        diving,
        sliding,
        velocity,
        sample(b, g.ticks - 1, this.mode),
        sample(b, g.ticks, this.mode),
      );
      if (result === "defeated") {
        g.defeated.push(b.id);
        g.score += points.enemy;
        this.tell("+" + points.enemy);
      }
      if (!p.hearts) {
        this.lose();
        return;
      }
    }
    if (health !== p.hearts) this.revision++;
    this.collect(from);
    this.markSafe();
    if (p.p.x >= this.map.finish) {
      this.status = "finished";
      this.revision++;
    } else if (g.ticks % 360 === 0) this.revision++;
  }
}
export function timer(ticks: number) {
  const secs = Math.floor(ticks / tuning.hz);
  return Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
}
