import { tuning as P } from "../config/physics.ts";
import { plus, diff, dot, length, scale, clamp, type Vec } from "./math.ts";
import {
  frame,
  iceState,
  at,
  offset,
  type Block,
  type Box,
  type Contact,
  type Surface,
  type Terrain,
} from "./surfaces.ts";

export interface Hit {
  u: number;
  n: Vec;
  push: number;
  contact?: Contact;
  block?: Block;
}
const eps = 1e-7;
function first(a: Hit | null, b: Hit | null) {
  return b && (!a || b.u < a.u - eps) ? b : a;
}
function valid(u: number) {
  return u >= -eps && u <= 1 + eps;
}
// Earliest crossing of a circle. An inside arc uses the outgoing root.
function root(v: Vec, d: Vec, r: number, inside = false) {
  const a = dot(d, d),
    b = dot(v, d),
    disc = b * b - a * (dot(v, v) - r * r);
  if (a < 1e-16 || disc < 0) return Infinity;
  return (-b + (inside ? 1 : -1) * Math.sqrt(disc)) / a;
}

export function sweepEdge(
  edge: Surface,
  p: Vec,
  d: Vec,
  r: number,
): Hit | null {
  const base = frame(edge, 0),
    v = diff(p, base.point);
  let u: number,
    s: number,
    n: Vec,
    push = 0;
  if (!edge.k) {
    n = base.n;
    const approach = dot(d, n);
    if (approach >= -eps) return null;
    const gap = dot(v, n) - r;
    if (gap < -0.25) return null;
    push = Math.max(0, -gap);
    u = Math.max(0, -gap / approach);
    if (!valid(u)) return null;
    s = dot(plus(v, d, u), base.t);
  } else {
    const sign = Math.sign(edge.k),
      radius = Math.abs(1 / edge.k) - sign * r;
    const rel = plus(v, base.n, -1 / edge.k);
    const gap = sign * (radius - length(rel));
    u = root(rel, d, radius, sign > 0);
    if (gap < 0 && gap >= -0.25) {
      push = -gap;
      u = 0;
    }
    if (!valid(u)) return null;
    const dir = plus(rel, d, u);
    n = scale(dir, -sign / length(dir));
    if (dot(d, n) >= -eps) return null;
    const delta = Math.atan2(base.n.x * n.y - base.n.y * n.x, dot(base.n, n));
    s = -delta / edge.k;
  }
  if (s < -eps || s > edge.length + eps) return null;
  return {
    u: clamp(u, 0, 1),
    n,
    push,
    contact: { surface: edge, s: clamp(s, 0, edge.length) },
  };
}
export function distance(p: Vec, b: Box) {
  return Math.hypot(
    p.x - clamp(p.x, b.x, b.x + b.w),
    p.y - clamp(p.y, b.y, b.y + b.h),
  );
}
// Four finite faces and their circular end caps give the exact rounded
// Minkowski boundary of an axis-aligned box expanded by the player radius.
export function sweepBox(
  p: Vec,
  d: Vec,
  r: number,
  b: Box,
  oneWay = false,
): Hit | null {
  const left = b.x,
    right = b.x + b.w,
    top = b.y,
    bottom = top + b.h;
  let best: Hit | null = null;
  const near = { x: clamp(p.x, left, right), y: clamp(p.y, top, bottom) };
  const separation = diff(p, near),
    m = length(separation);
  if (!oneWay && m < r - eps) {
    if (m > eps) return { u: 0, n: scale(separation, 1 / m), push: r - m };
    const gaps = [p.y - top, bottom - p.y, p.x - left, right - p.x];
    const normals = [
      { x: 0, y: -1 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
    ];
    const gap = Math.min(...gaps);
    return { u: 0, n: normals[gaps.indexOf(gap)]!, push: r + gap };
  }
  function face(
    gap: number,
    vel: number,
    pos: number,
    speed: number,
    min: number,
    max: number,
    n: Vec,
  ) {
    if (vel >= -eps || gap < -P.skin) return;
    const u = Math.max(0, -gap / vel),
      at = pos + speed * u;
    if (valid(u) && at >= min - eps && at <= max + eps)
      best = first(best, { u, n, push: Math.max(0, -gap) });
  }
  face(top - p.y - r, -d.y, p.x, d.x, left, right, { x: 0, y: -1 });
  if (oneWay) return best;
  face(p.y - bottom - r, d.y, p.x, d.x, left, right, { x: 0, y: 1 });
  face(left - p.x - r, -d.x, p.y, d.y, top, bottom, { x: -1, y: 0 });
  face(p.x - right - r, d.x, p.y, d.y, top, bottom, { x: 1, y: 0 });
  for (const x of [left, right])
    for (const y of [top, bottom]) {
      const v = { x: p.x - x, y: p.y - y },
        u = root(v, d, r);
      if (!valid(u)) continue;
      const n = scale(plus(v, d, u), 1 / r);
      if (
        (x === left ? n.x > eps : n.x < -eps) ||
        (y === top ? n.y > eps : n.y < -eps) ||
        dot(d, n) >= -eps
      )
        continue;
      best = first(best, { u: Math.max(0, u), n, push: 0 });
    }
  return best;
}
export function sweep(
  world: Terrain,
  p: Vec,
  d: Vec,
  r: number,
  time: number,
  h: number,
  support?: Surface,
  ignore?: Surface,
) {
  let hit: Hit | null = null;
  for (const item of world.nearby(p, plus(p, d), r + 1)) {
    if ("top" in item) {
      const b = item.block;
      if (
        b.broken ||
        iceState(b, time) === "open" ||
        b === support?.block ||
        item.top === ignore
      )
        continue;
      const rel = diff(d, diff(offset(b, time + h), offset(b, time)));
      const box = at(b, time);
      const test = sweepBox(p, rel, r, box, b.oneWay);
      if (!test) continue;
      test.block = b;
      if (test.n.y < -0.999999 && rel.y > 0)
        test.contact = {
          surface: item.top,
          s: clamp(p.x + rel.x * test.u - box.x, 0, b.w),
        };
      hit = first(hit, test);
    } else if (!support && item !== ignore) {
      hit = first(hit, sweepEdge(item, p, d, r));
    }
  }
  return hit;
}
