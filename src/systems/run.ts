import { Harbour, harbour, stages, type Phase } from "../boss/harbour.ts";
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
  upgradeCoastSave,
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
  encounter: Harbour | null = null;
  get phase() {
    return this.encounter?.phase ?? "traversal";
  }
  status: Status = "playing";
  lives: number | null;
  earned = 0;
  deaths = 0;
  private refills = 0;
  private peakAwards = 0;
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
  static restore(map: Section, raw: unknown) {
    const data = upgradeCoastSave(raw, map);
    if (!validSnapshot(data, map)) return null;
    const game = new Run(map, data.mode, data.runId);
    game.progress = copyProgress(data.progress);
    game.checkpoint = data.checkpoint ? copyProgress(data.checkpoint) : null;
    game.safe = map.anchors.get(data.anchor) ?? map.start;
    game.lives = data.lives;
    game.deaths = data.deaths;
    game.refills = data.refills ?? 0;
    game.peakAwards = data.peakAwards ?? data.progress.awards;
    game.earned = data.earned;
    if (data.phase === "traversal") game.player = game.spawn(data.hearts);
    else game.arrive(data.phase, data.hearts, data.bossHits, data.aid);
    return game;
  }
  snapshot(): Snapshot | null {
    if (
      this.status === "over" ||
      this.status === "finished" ||
      this.encounter?.state === "defeat"
    )
      return null;
    return {
      schema: 1,
      level: this.map.level,
      content: this.map.version,
      runId: this.id,
      mode: this.mode,
      phase: this.phase,
      ...(this.encounter
        ? { bossHits: this.encounter.hits, aid: [...this.encounter.aid] }
        : {}),
      hearts: this.player.hearts,
      lives: this.lives,
      deaths: this.deaths,
      refills: this.refills,
      peakAwards: this.peakAwards,
      earned: this.earned,
      anchor: this.encounter?.phase ?? this.safe.id,
      progress: copyProgress(this.progress),
      checkpoint: this.checkpoint ? copyProgress(this.checkpoint) : null,
    };
  }
  private arrive(
    phase: Phase,
    hearts: number,
    hits = 0,
    aid: number[] = [],
    speed = 0,
  ) {
    this.encounter = new Harbour(phase, this.mode, hits, aid);
    const world = stages[phase];
    const p = new Player(world, { x: 0, y: 0 });
    p.hearts = hearts;
    p.spawn({ surface: world.edges[0]!, s: harbour[phase].start }, speed);
    this.player = p;
    this.noticeUntil = 0;
    this.revision++;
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
  private harbourStep(a: Actions) {
    const e = this.encounter!,
      p = this.player,
      g = this.progress;
    const move = {
      from: p.p,
      velocity: { ...p.v },
      dive: p.dive,
      slide: p.sliding,
    };
    const health = p.hearts,
      hits = e.hits;
    if (!e.locked) {
      p.step(a);
      g.ticks++;
    }
    e.step(p, move);
    if (!p.hearts || p.p.y > 180) {
      this.lose();
      return;
    }
    if (e.phase === "chase") {
      for (const x of harbour.chase.hearts) {
        if (
          !e.aid.includes(x) &&
          p.hearts < rules[this.mode].hearts &&
          Math.abs(x - p.p.x) < 20 &&
          Math.abs(p.p.y + 22) < 22
        ) {
          e.aid.push(x);
          p.hearts++;
          this.revision++;
          this.tell("Heart restored");
        }
      }
      if (p.p.x >= harbour.chase.end) this.arrive("arena", p.hearts, 0, e.aid);
    } else if (e.state === "defeat") {
      if (hits !== e.hits) g.score += points.boss;
      if (e.age >= e.duration) {
        this.status = "finished";
        this.revision++;
      }
    }
    if (
      p.hearts !== health ||
      hits !== e.hits ||
      (!e.locked && g.ticks % 360 === 0)
    )
      this.revision++;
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
    if (
      (this.status === "playing" || this.status === "paused") &&
      this.encounter?.state !== "defeat"
    )
      this.lose();
  }
  private lose() {
    // Commit the new, playable state before displaying the defeat transition.
    this.encounter = null;
    this.deaths++;
    this.revision++;
    const back = this.checkpoint;
    let refilled = false;
    if (this.lives !== null && --this.lives === 0) {
      if (!back) {
        this.status = "over";
        return;
      }
      this.lives = rules.standard.lives;
      this.refills++;
      refilled = true;
    }
    if (!back) this.peakAwards = 0;
    this.progress = back ? copyProgress(back) : emptyProgress();
    this.checkpoint = back;
    this.safe =
      this.map.anchors.get(back?.flags.at(-1) ?? "") ?? this.map.start;
    this.player = this.spawn();
    this.status = "defeat";
    this.wait = defeatTicks;
    this.notice = back
      ? "Back at checkpoint " +
        back.flags.length +
        (refilled ? " · Lives restored" : "")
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
        // Roll back stones with the checkpoint, but never award the same
        // hundred twice by replaying the stretch since the flag.
        if (g.awards > this.peakAwards) {
          this.peakAwards = g.awards;
          this.lives++;
          this.earned++;
          this.revision++;
          this.tell("Extra life!");
        }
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
        "Checkpoint " +
          g.flags.length +
          " / " +
          this.map.checks.length +
          (g.flags.length === 1 ? " · Slide downhill" : ""),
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
    if (this.encounter) return this.harbourStep(a);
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
      this.arrive("chase", p.hearts, 0, [], Math.max(0, p.v.x));
    } else if (g.ticks % 360 === 0) this.revision++;
  }
}
export function timer(ticks: number) {
  const secs = Math.floor(ticks / tuning.hz);
  return Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
}
