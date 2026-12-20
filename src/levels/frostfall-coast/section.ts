import { Terrain, frame, type Contact } from "../../physics/surfaces.ts";
import { type Bot, type Kind } from "../../entities/bots.ts";
import { firstLevel } from "../registry.ts";
import type { Vec } from "../../physics/math.ts";
import {
  coast as data,
  main,
  pools,
  beds,
  shelves,
  loops,
  basinAt,
  floor,
  track,
  gateAt,
} from "./geometry.ts";
export { floor, track };
export type Pickup = Vec & { id: string; kind: "heart" | "gem" };
export type Anchor = {
  id: string;
  x: number;
  contact: Contact;
  waterY?: number;
};
function anchor(id: string, x: number, contact = track(x)): Anchor {
  return { id, x, contact };
}
const start = anchor("start", data.start);
// All routes trigger the same flag by crossing its x. A restart puts Pebble
// on safe main ice, even when the flag was reached on a shelf or underwater.
const checks = data.checkpoints.map((x, i) => {
  const heights = [floor(x)];
  for (const s of shelves) if (x >= s.x && x < s.end) heights.push(s.y);
  const bay = basinAt(x);
  if (bay && floor(x, beds[data.forks.indexOf(bay)]!.edges) > bay.water + 110)
    heights.push(bay.water + 124);
  return { ...anchor("flag-" + (i + 1), x), heights };
});
const spikes = data.spikes.map((x, i) => ({
  id: "teeth-" + i,
  x: x - 18,
  y: floor(x) - 15,
  w: 36,
  h: 15,
}));
const water = data.forks.map((f) => ({
  x: f.from,
  y: f.water,
  w: f.to - f.from,
  h: f.depth - f.water + 8,
}));
const platforms = data.platforms.map((b) => ({ ...b, oneWay: true }));
const world = new Terrain(
  [main, ...beds, ...shelves.map((s) => s.path)],
  platforms,
  [...water, ...pools],
  spikes,
);
const bots: Bot[] = [];
function bot(kind: Kind, x: number, y: number) {
  bots.push({ id: kind + "-" + x, kind, x, y });
}
for (const kind of ["frostbot", "snowhopper"] as const)
  for (const x of data.enemies[kind]) bot(kind, x, floor(x) - 11);
for (const x of data.enemies.aqua) bot("aqua", x, basinAt(x)!.water + 62);
for (const x of data.enemies.lookouts)
  bot("frostbot", x, shelves.find((s) => x >= s.x && x < s.end)!.y - 11);
const threats = [
  ...data.icicles.map((x) => ({
    id: "ice-" + x,
    x,
    y: floor(x),
    kind: "ice" as const,
  })),
  ...data.machines.map((x) => ({
    id: "gear-" + x,
    x,
    y: floor(x),
    kind: "gear" as const,
  })),
];
const gifts: Pickup[] = [];
const safe = [start, ...checks];
function item(id: string, x: number, y: number, kind: Pickup["kind"] = "gem") {
  gifts.push({ id, x, y, kind });
}
function clear(x: number) {
  return (
    !bots.some((b) => Math.abs(x - b.x) < 150) &&
    !data.spikes.some((p) => Math.abs(x - p) < 105) &&
    !threats.some((t) => Math.abs(t.x - x) < 126) &&
    !loops.some((l) => Math.abs(l.x - x) < 192) &&
    !checks.some((c) => Math.abs(x - c.x) < 90) &&
    !platforms.some((b) => b.cycle && x > b.x - 35 && x < b.x + b.w + 35)
  );
}
for (const x of data.health) {
  // Keep the old heart ID but place it in reach of the slower swim line.
  const at = x === 7050 ? data.lagoon.heart : x;
  item("heart-" + x, at, floor(at) - 24, "heart");
}
const config = data.gems;
for (
  let origin = 175;
  origin < data.finish - 150;
  origin += config.step * config.group + config.gap
) {
  for (let j = 0; j < config.group; j++) {
    const x = origin + j * config.step;
    if (
      Math.abs(x - data.lagoon.lip) < 155 ||
      data.spikes.some((k) => Math.abs(x - k) < 155) ||
      data.health.some((k) => Math.abs(k - x) < 29) ||
      checks.some((k) => Math.abs(k.x - x) < 36) ||
      loops.some((l) => Math.abs(l.x - x) < 94) ||
      x >= data.finish
    )
      continue;
    item("stone-" + x, x, floor(x) - 18);
  }
}
// A trail across the water, a deeper reward and an arc above the exit lip.
// Preserve the IDs of the former spike arc so returning saves keep their score.
for (const pool of pools) {
  for (let x = pool.x + 255; x < pool.x + pool.w - 240; x += 42)
    item("spray-" + x, x, pool.y - 12);
  for (let x = pool.x + 390; x < pool.x + pool.w - 280; x += 67)
    if (!gifts.some((g) => Math.abs(g.x - x) < 28 && g.y > pool.y))
      item("reef-" + x, x, floor(x) - 25);
  const lip = data.lagoon.lip;
  const arc = [
    [-104, 54],
    [-62, 35],
    [-20, 17],
    [40, -50],
    [80, -94],
    [119, -119],
    [153, -128],
  ] as const;
  arc.forEach(([dx, y], i) =>
    item("arc-" + lip + "-" + (40 * i - 120), lip + dx, y),
  );
}
for (const spike of data.spikes) {
  // Lead a close pair with one jump, retaining the original collection IDs.
  const gear = data.machines.find((x) => x < spike && spike - x < 120);
  const centre = gear === undefined ? spike : Math.round((gear + spike) / 2);
  for (let d = -120; d <= 120; d += 40) {
    const x = centre + d;
    item(
      "arc-" + spike + "-" + d,
      x,
      floor(x) - 18 - 62 * (1 - (d / 120) ** 2),
    );
  }
}
for (const l of loops) {
  const n = Math.ceil((2 * Math.PI * (l.radius - 17)) / config.loopStep);
  for (let j = 1; j < n; j++) {
    const a = (2 * Math.PI * j) / n;
    item(
      "ring-" + Math.round(l.x) + "-" + j,
      l.x + Math.sin(a) * (l.radius - 17),
      l.y - l.radius + Math.cos(a) * (l.radius - 17),
    );
  }
}
for (let x = 300; x < data.finish - 80; x += 130) {
  const c = track(x);
  if (
    !pools.some((p) => x >= p.x && x < p.x + p.w) &&
    clear(x) &&
    !gateAt(x) &&
    Math.abs(Math.sin(frame(c.surface, c.s).angle)) < 0.075
  )
    safe.push(anchor("land-" + x, x, c));
}
for (const s of shelves) {
  for (
    let x = s.x + 42;
    x < s.end - 24;
    x += s.secret ? 30 : config.upperStep
  ) {
    if (s.secret && Math.abs(s.end - x) < 68) continue;
    if (s.secret || (x - s.x) % 415 < 237)
      item(s.id + "-" + x, x, s.y - (s.secret ? 32 : 18));
  }
  if (s.secret) item(s.id + "-heart", s.end - 36, s.y - 23, "heart");
  else
    for (let x = s.x + 95; x < s.end - 70; x += 220)
      if (clear(x)) safe.push(anchor("high-" + x, x, track(x, s.path.edges)));
}
for (const f of data.forks) {
  for (let x = f.from + f.ramp; x < f.to - f.ramp; x += config.waterStep) {
    if ((x - f.from) % 490 < 350)
      item("blue-" + x, x, f.water + 65 + 36 * Math.sin(x / 135));
  }
  for (let x = f.from + f.ramp + 60; x < f.to - f.ramp; x += 240)
    if (clear(x))
      safe.push({ ...anchor("water-" + x, x), waterY: f.water + 56 });
}
gifts.sort((a, b) => a.x - b.x);
safe.sort((a, b) => a.x - b.x);
const cells = new Map<number, Pickup[]>();
for (const g of gifts) {
  const n = Math.floor(g.x / 256);
  if (!cells.has(n)) cells.set(n, []);
  cells.get(n)!.push(g);
}
export function nearbyGifts(x: number, range: number) {
  const out: Pickup[] = [];
  for (
    let n = Math.floor((x - range) / 256);
    n <= Math.floor((x + range) / 256);
    n++
  )
    out.push(...(cells.get(n) ?? []));
  return out;
}
export const section = {
  level: firstLevel.id,
  version: data.version,
  start,
  finish: data.finish,
  bottom: data.bounds[3]!,
  checks,
  safe,
  world,
  bots,
  gifts,
  threats,
  nearbyGifts,
  gateAt,
  anchors: new Map(safe.map((a) => [a.id, a])),
  items: new Map(gifts.map((g) => [g.id, g])),
  enemies: new Set(bots.map((b) => b.id)),
};
export type Section = typeof section;
