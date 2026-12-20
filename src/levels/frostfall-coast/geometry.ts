import data from "./section.json" with { type: "json" };
import {
  Path,
  frame,
  type Contact,
  type Surface,
} from "../../physics/surfaces.ts";
import { tuning, type Material } from "../../config/physics.ts";

export const coast = data;
export const pools: {
  x: number;
  y: number;
  w: number;
  h: number;
  skim: true;
}[] = [];
export const main = new Path("main", 0, 0);
export const loops: { x: number; y: number; radius: number }[] = [];
export type Shelf = {
  id: string;
  x: number;
  end: number;
  y: number;
  path: Path;
  secret: boolean;
};
export const shelves: Shelf[] = [];
const tip = (path: Path) => {
  const e = path.edges.at(-1)!;
  return frame(e, e.length).point;
};
function ramp(path: Path, width: number, depth: number) {
  const r = 145;
  let lo = 0,
    hi = 0.55;
  for (let n = 0; n < 40; n++) {
    const a = (lo + hi) / 2;
    if (width * Math.tan(a) - 2 * r * (1 / Math.cos(a) - 1) < Math.abs(depth))
      lo = a;
    else hi = a;
  }
  if (hi >= 0.42) throw Error("Ramp too steep");
  const bend = hi * Math.sign(depth);
  path
    .arc(r, -bend)
    .line((width - 2 * r * Math.sin(hi)) / Math.cos(hi), "ice")
    .arc(r, bend);
}
if (!Object.hasOwn(tuning.drag, data.material)) throw Error("Unknown material");
const flat = (x: number) =>
  main.line(
    x - (main.edges.length ? tip(main).x : 0),
    data.material as Material,
  );
for (const row of data.terrain) {
  const [kind, ...args] = row;
  const [x, a, l, r] = args as [number, number, number, number];
  flat(x);
  if (kind === "loop") {
    main.arc(290, -0.57).line(330, "ice").arc(180, 0.57).line(160, "ice");
    const entry = tip(main);
    loops.push({ ...entry, radius: a });
    main.arc(a, 2 * Math.PI, "ice", "loop").line(235, "ice");
    ramp(main, 1020, -entry.y);
  } else {
    const turn = kind === "hill" ? -a : a;
    main.arc(r, -turn).line(l, "ice").arc(r, turn);
    if (kind === "lagoon") {
      const { y } = tip(main),
        water = data.lagoon.surface;
      main.line(Number(args[4]), "ice");
      const width = 2 * (tip(main).x - x) - Number(args[4]);
      pools.push({ x, y: water, w: width, h: y - water + 10, skim: true });
    }
    if (kind === "basin") main.line(44, "rock");
    main.arc(r, turn).line(l, "ice").arc(r, -turn);
  }
}
flat(data.bounds[2]!);
function shelf(id: string, coords: number[], secret = false) {
  const [x, end, y] = coords as [number, number, number];
  const path = new Path(id, x, y).line(
    end - x,
    secret ? "rock" : "ice",
    "upper",
  );
  shelves.push({ id, x, end, y, path, secret });
}
export const beds = data.forks.map((f) => {
  const bed = new Path(f.id, f.from, 0);
  ramp(bed, f.ramp, f.depth);
  bed.line(f.to - f.from - 2 * f.ramp, "rock");
  ramp(bed, f.ramp, -f.depth);
  f.shelves.forEach((s, n) => shelf(f.id + "-ledge-" + n, s));
  return bed;
});
shelf("lagoon-crest", data.lagoon.shelf, true);
for (const [name, ...rest] of data.pockets)
  shelf(String(name), rest as number[], true);
const land = main.edges.filter((e) => e.branch !== "loop");
// Binary search by branch. Only the two circular rings have multi-valued heights.
export function track(x: number, edges: Surface[] = land): Contact {
  let l = 0,
    h = edges.length;
  while (l + 1 < h) {
    const i = (l + h) >> 1;
    if (edges[i]!.start.x <= x) l = i;
    else h = i;
  }
  const surface = edges[l]!;
  if (surface.k === 0)
    return {
      surface,
      s: Math.max(
        0,
        Math.min(
          surface.length,
          (x - surface.start.x) / Math.cos(surface.angle),
        ),
      ),
    };
  let lo = 0,
    hi = surface.length;
  for (let n = 0; n < 22; n++) {
    const mid = (lo + hi) / 2;
    if (frame(surface, mid).point.x < x) lo = mid;
    else hi = mid;
  }
  return { surface, s: (lo + hi) / 2 };
}
export function floor(x: number, edges?: Surface[]) {
  const c = track(x, edges);
  return frame(c.surface, c.s).point.y;
}
export const basinAt = (x: number) =>
  data.forks.find((f) => x >= f.from && x <= f.to);
export function routeAt(x: number, y: number) {
  const f = basinAt(x);
  if (!f) {
    if (
      x >= data.lagoon.shelf[0]! &&
      x < data.lagoon.shelf[1]! &&
      y < data.lagoon.shelf[2]!
    )
      return 1;
    return pools.some((w) => x > w.x && x < w.x + w.w && y > w.y) ? 2 : 0;
  }
  if (shelves.some((s) => x >= s.x - 50 && x <= s.end + 60 && y <= s.y - 4))
    return 1;
  return y > floor(x) + 10 ? 2 : 0;
}
export function gateAt(x: number) {
  return data.forks.find((f) => x >= f.gate - 105 && x <= f.gate + 135);
}
