import { tuning as P, type Material } from "../config/physics.ts";
import { plus, type Vec } from "./math.ts";

export interface Box extends Vec {
  w: number;
  h: number;
}
export interface Water extends Box {
  skim?: boolean;
}
export interface Block extends Box {
  id: string;
  oneWay?: boolean;
  broken?: boolean;
  cycle?: number;
  terrace?: boolean;
  reef?: boolean;
  material?: Material;
  motion?: {
    travel: Vec;
    period: number;
    orbit?: boolean;
    swing?: boolean;
    ride?: { at: number; from: number; to: number };
  };
}
export interface Surface {
  id: string;
  branch: string;
  material: Material;
  start: Vec;
  angle: number;
  k: number;
  length: number;
  previous?: Surface;
  next?: Surface;
  block?: Block;
}
export interface Frame {
  point: Vec;
  t: Vec;
  n: Vec;
  angle: number;
}
export interface Contact {
  surface: Surface;
  s: number;
}
export function iceState(b: Block, time: number) {
  if (!b.cycle) return "solid";
  const t = (Math.floor(time * P.hz + 1e-6) + b.x) % b.cycle;
  return t < b.cycle - 131 ? "solid" : t < b.cycle - 70 ? "cracking" : "open";
}
export function offset(b: Block, time: number) {
  if (!b.motion) return { x: 0, y: 0 };
  const { period, travel, orbit } = b.motion;
  const ride = b.motion.ride;
  if (ride)
    return {
      x: 0,
      y:
        ride.from +
        (ride.to - ride.from) *
          Math.max(0, Math.min(1, (time - ride.at) * P.hz)),
    };
  const angle = (time * 2 * Math.PI) / period;
  if (b.motion.swing) {
    const dx = travel.x * Math.sin(angle);
    return { x: dx, y: Math.sqrt(84 ** 2 - dx ** 2) - 84 };
  }
  return {
    x: travel.x * Math.sin(angle),
    y: travel.y * (orbit ? Math.cos(angle) : Math.sin(angle)),
  };
}
export function at(b: Block, time: number): Box {
  return { ...plus(b, offset(b, time)), w: b.w, h: b.h };
}
// s measures distance on the authored edge, not along X or the offset circle path.
export function frame(edge: Surface, s: number, time = 0): Frame {
  const { start, angle: a, k, block } = edge,
    angle = a - k * s;
  const t = { x: Math.cos(angle), y: Math.sin(angle) },
    n = { x: t.y, y: -t.x };
  let point = k
    ? {
        x: start.x + (Math.sin(a) - n.x) / k,
        y: start.y + (-Math.cos(a) - n.y) / k,
      }
    : plus(start, t, s);
  if (block) point = plus(point, offset(block, time));
  return { point, t, n, angle };
}
export function centre(c: Contact, r: number, time = 0) {
  const f = frame(c.surface, c.s, time);
  return plus(f.point, f.n, r);
}

export class Path {
  readonly edges: Surface[] = [];
  private origin: Vec;
  private heading: number;
  readonly id: string;
  constructor(id: string, x: number, y: number, angle = 0) {
    this.origin = { x, y };
    this.heading = angle;
    this.id = id;
  }
  line(len: number, mat: Material = "snow", branch = this.id) {
    return this.append(len, 0, mat, branch);
  }
  // Positive turn bends towards the playable normal. Split long arcs to keep bounds tight.
  arc(radius: number, turn: number, mat: Material = "ice", branch = this.id) {
    if (!(
      radius > P.standing &&
      Number.isFinite(radius) &&
      Number.isFinite(turn) &&
      turn !== 0
    ))
      throw Error("Invalid turn");
    const count = Math.ceil(Math.abs(turn) / (Math.PI / 2));
    for (let i = 0; i < count; i++)
      this.append(
        (radius * Math.abs(turn)) / count,
        Math.sign(turn) / radius,
        mat,
        branch,
      );
    return this;
  }
  private append(
    length: number,
    k: number,
    material: Material,
    branch: string,
  ) {
    if (!(length > 0 && Number.isFinite(length)))
      throw Error("Invalid path length");
    const last = this.edges.at(-1);
    const edge: Surface = {
      id: this.id + "-" + this.edges.length,
      branch,
      material,
      start: this.origin,
      angle: this.heading,
      k,
      length,
    };
    if (last) {
      last.next = edge;
      edge.previous = last;
    }
    this.edges.push(edge);
    const end = frame(edge, length);
    this.origin = end.point;
    this.heading = end.angle;
    return this;
  }
}

export interface Solid {
  block: Block;
  top: Surface;
}
type Item = Surface | Solid;
const cell = 128;
export class Terrain {
  readonly edges: Surface[];
  readonly solids: Solid[] = [];
  readonly water: Water[];
  readonly hazards: Block[];
  private readonly grid = new Map<string, Item[]>();
  constructor(
    paths: Path[],
    blocks: Block[] = [],
    water: Water[] = [],
    hazards: Block[] = [],
  ) {
    this.water = water;
    this.hazards = hazards;
    this.edges = paths.flatMap((p) => p.edges);
    const ids = new Set<string>();
    for (const edge of this.edges) {
      const end = frame(edge, edge.length).point;
      // Bounding endpoints plus sagitta enclose each arc of at most 90 degrees.
      const pad = edge.k
        ? (1 - Math.cos((edge.k * edge.length) / 2)) / Math.abs(edge.k)
        : 0;
      this.insert(edge, edge.start, end, pad);
    }
    for (const b of blocks) {
      const travel = b.motion?.travel;
      const solid: Solid = {
        block: b,
        top: {
          id: b.id,
          branch: b.id,
          material: b.material ?? "rock",
          start: { x: b.x, y: b.y },
          angle: 0,
          k: 0,
          length: b.w,
          block: b,
        },
      };
      this.solids.push(solid);
      this.insert(
        solid,
        b,
        { x: b.x + b.w, y: b.y + b.h },
        travel ? Math.max(Math.abs(travel.x), Math.abs(travel.y)) : 0,
      );
    }
    for (const item of [...this.edges, ...blocks, ...hazards]) {
      if (ids.has(item.id)) throw Error("Duplicate id " + item.id);
      ids.add(item.id);
    }
  }
  private cells(a: Vec, b: Vec, r: number, visit: (key: string) => void) {
    for (
      let x = Math.floor((Math.min(a.x, b.x) - r) / cell);
      x <= Math.floor((Math.max(a.x, b.x) + r) / cell);
      x++
    )
      for (
        let y = Math.floor((Math.min(a.y, b.y) - r) / cell);
        y <= Math.floor((Math.max(a.y, b.y) + r) / cell);
        y++
      )
        visit(x + "," + y);
  }
  private insert(item: Item, a: Vec, b: Vec, r: number) {
    this.cells(a, b, r, (key) => {
      const bucket = this.grid.get(key) ?? [];
      bucket.push(item);
      this.grid.set(key, bucket);
    });
  }
  nearby(a: Vec, b: Vec, r: number) {
    const found = new Set<Item>();
    this.cells(a, b, r, (k) => this.grid.get(k)?.forEach((i) => found.add(i)));
    return found;
  }
}
