import { regions } from "./atlas.ts";
import { course } from "./course.ts";
import type { Checkpoint, TourRun } from "./run.ts";

export interface TourOptions {
  act: number;
  trial: boolean;
  practice?: boolean;
  resume?: Checkpoint;
}
type RecordTime = { ticks: number; rank: string; pearls: number };
const key = "pebble.tour.v1";
const int = (v: number, max = 99999999) =>
  Number.isSafeInteger(v) && v >= 0 && v <= max;
function valid(c: Checkpoint) {
  if (
    !c ||
    !int(c.act, regions.length * 2 - 1) ||
    !int(c.flag, 2) ||
    !int(c.fish) ||
    !int(c.score) ||
    !int(c.ticks) ||
    (c.moves !== undefined && !int(c.moves, 31)) ||
    (c.damage !== undefined && !int(c.damage)) ||
    (c.fast !== undefined && !int(c.fast)) ||
    !int(c.falls)
  )
    return false;
  const m = course(c.act);
  const list = (a: number[], limit: number) =>
    Array.isArray(a) &&
    a.length <= limit &&
    new Set(a).size === a.length &&
    a.every((i) => int(i, limit - 1));
  return (
    list(c.collected, m.saveKinds.length) &&
    list(c.defeated, m.enemies.length) &&
    list(c.broken, m.features.length) &&
    c.broken.every((i) => m.features[i]?.block) &&
    c.collected.filter((i) => m.saveKinds[i] === "fish").length === c.fish
  );
}
export class Progress {
  resume: Checkpoint | undefined;
  records = new Map<number, RecordTime>();
  stored = true;
  constructor(read = () => localStorage.getItem(key)) {
    try {
      const raw = read();
      if (!raw || raw.length > 64000) return;
      const data = JSON.parse(raw);
      if (valid(data.resume)) this.resume = data.resume;
      for (let i = 0; i < regions.length * 4; i++) {
        const r = data.records?.[i];
        if (
          r &&
          int(r.ticks) &&
          r.ticks > 0 &&
          ["S", "A", "B", "C"].includes(r.rank)
        )
          this.records.set(i, {
            ticks: r.ticks,
            rank: r.rank,
            pearls: int(r.pearls, 4) ? r.pearls : 0,
          });
      }
    } catch {
      this.stored = false;
    }
  }
  save(g: TourRun) {
    if (g.practice) return;
    const done = g.state === "results";
    if (g.trial && !done) return;
    if (!g.trial)
      this.resume = done
        ? undefined
        : { ...g.checkpoint, ticks: g.time, falls: g.falls };
    if (done) {
      const i = g.map.id * 2 + Number(g.trial),
        prev = this.records.get(i);
      const rank =
        prev && "SABC".indexOf(prev.rank) < "SABC".indexOf(g.rank)
          ? prev.rank
          : g.rank;
      this.records.set(i, {
        ticks: Math.min(g.time, prev?.ticks ?? Infinity),
        rank,
        pearls: Math.max(prev?.pearls ?? 0, g.highPearls),
      });
    }
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          resume: this.resume,
          records: Object.fromEntries(this.records),
        }),
      );
      this.stored = true;
    } catch {
      this.stored = false;
    }
  }
}
