import data from "./section.json" with { type: "json" };
import { Path, Terrain, frame, type Contact } from "../../physics/surfaces.ts";
import { type Bot, isKind } from "../../entities/bots.ts";
import { firstLevel } from "../registry.ts";
import type { Vec } from "../../physics/math.ts";

// This short traversal exercises the run rules before branching routes are authored.
const bank = new Path("coast", 0, 0)
  .line(670)
  .arc(185, -0.42)
  .line(104, "ice")
  .arc(185, 0.84)
  .line(104, "ice")
  .arc(185, -0.42)
  .line(1600, "ice");
const inlet = frame(bank.edges.at(-1)!, 1600).point.x;
bank
  .arc(96, -1.05)
  .line(140, "ice")
  .arc(96, 1.05)
  .line(635, "rock")
  .arc(96, 1.05)
  .line(140, "ice")
  .arc(96, -1.05);
const shore = frame(bank.edges.at(-1)!, bank.edges.at(-1)!.length).point.x;
bank.line(1100).line(1500, "ice");
export function track(x: number): Contact {
  const surface = bank.edges.findLast((e) => e.start.x <= x) ?? bank.edges[0]!;
  let lo = 0,
    hi = surface.length;
  for (let i = 0; i < 23; i++) {
    const mid = (lo + hi) / 2;
    if (frame(surface, mid).point.x < x) lo = mid;
    else hi = mid;
  }
  return { surface, s: (lo + hi) / 2 };
}
export function floor(x: number) {
  const c = track(x);
  return frame(c.surface, c.s).point.y;
}
export type Pickup = Vec & { id: string; kind: "heart" | "gem" };
export type Anchor = {
  id: string;
  x: number;
  contact: Contact;
  waterY?: number;
};
function anchor(id: string, x: number): Anchor {
  return { id, x, contact: track(x) };
}
const bots: Bot[] = data.bots.map(([id, kind, x]) => {
  if (typeof id !== "string" || !isKind(kind) || typeof x !== "number")
    throw Error("Invalid enemy");
  return { id, kind, x, y: kind === "aqua" ? 72 : floor(x) - 11 };
});
const checks = data.checkpoints.map((x, i) => anchor("flag-" + (i + 1), x));
const start = anchor("start", data.start);
const spikes = data.spikes.map((x, i) => ({
  id: "teeth-" + i,
  x: x - 18,
  y: floor(x) - 15,
  w: 36,
  h: 15,
}));
const water = [{ x: inlet - 10, y: 6, w: shore - inlet + 20, h: 232 }];
const world = new Terrain([bank], [], water, spikes);
const gifts: Pickup[] = data.health.map((x, i) => ({
  id: "heart-" + i,
  x,
  y: floor(x) - 30,
  kind: "heart",
}));
const safe = [start, ...checks];
for (let x = 175; x < data.finish - 50; x += 25) {
  const nearSpikes = Math.min(...data.spikes.map((pos) => Math.abs(pos - x)));
  const wet = x > inlet + 128 && x < shore - 128;
  const y = wet
    ? 64 + 25 * Math.sin(x / 74)
    : floor(x) - 17 - Math.max(0, 1 - (nearSpikes / 118) ** 2) * 55;
  if (
    !gifts.some((g) => g.kind === "heart" && Math.abs(g.x - x) < 18) &&
    !checks.some((c) => Math.abs(c.x - x) < 22)
  )
    gifts.push({ id: "stone-" + x, kind: "gem", x, y });
  if (
    x % 100 === 0 &&
    nearSpikes > 80 &&
    Math.abs(floor(x)) < 0.01 &&
    !bots.some((b) => Math.abs(x - b.x) < 136) &&
    !checks.some((c) => Math.abs(c.x - x) < 75)
  )
    safe.push(anchor("ground-" + x, x));
}
for (const x of [3000, 3400])
  safe.push({ ...anchor("water-" + x, x), waterY: 64 });
for (const x of [750, 980, 1120]) safe.push(anchor("bank-" + x, x));
safe.sort((a, b) => a.x - b.x);
export const section = {
  level: firstLevel.id,
  version: data.version,
  start,
  finish: data.finish,
  checks,
  safe,
  world,
  bots,
  gifts,
  anchors: new Map(safe.map((a) => [a.id, a])),
  items: new Map(gifts.map((g) => [g.id, g])),
  enemies: new Set(bots.map((b) => b.id)),
};
export type Section = typeof section;
