import { brush, box, disk, flare, gold, ink, white, type Ctx } from "./pixel";
import { region } from "./atlas";
import { at, iceState, type Block } from "../physics/surfaces";
import type { TourRun } from "./run";
import { rail, ventPhase } from "./crossings";

const mint = "#51ffcc",
  danger = "#ff5538";
function rope(
  c: Ctx,
  x: number,
  y: number,
  u: number,
  v: number,
  col: string,
  width = 3,
) {
  const f = brush(c),
    n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y)));
  for (let j = 0; j <= n; j++)
    f(col, x + ((u - x) * j) / n, y + ((v - y) * j) / n, width, width);
}
export function ledge(
  c: Ctx,
  b: Block,
  x: number,
  y: number,
  w: number,
  id: number,
) {
  const f = brush(c),
    [, , , near, lite, mid, dark] = region(id).colors;
  if (b.reef) {
    const hanging = b.y < 50;
    for (let j = 0; j < 5; j++) {
      const height = b.h - 8 - ((j * 7) % 15);
      const v = hanging ? y : y + b.h - height;
      f(ink, x + 8 * j, v, 12, height);
      f("#247688", x + 8 * j + 2, v, 9, height);
      f("#40cda7", x + 8 * j + 3, v, 3, height);
      for (let k = 5; k < height - 5; k += 13)
        f("#174865", x + 8 * j + 6, v + k, 4, 3);
      disk(c, "#942751", x + 8 * j + 5, hanging ? v + height : v, 6);
      disk(c, "#ff8057", x + 8 * j + 4, hanging ? v + height - 2 : v + 2, 4);
      f("#ffe293", x + 8 * j + 2, hanging ? v + height - 4 : v, 3, 3);
    }
    return;
  }
  const world = id >> 1,
    ice = world === 0 || world === 3;
  f(ink, x, y, w, b.h);
  f(dark, x + 3, y + 5, w - 6, b.h - 6);
  if (ice || world === 1) {
    for (let i = 4; i < w - 13; i += 13) {
      const n = (i * 5 + Math.floor(b.x)) % 23;
      const h = Math.min(b.h - 11, 15 + n);
      f(near, x + i, y + 7, 12, h);
      f(mid, x + i + 1, y + 7, 8, h - 4);
      f(lite, x + i + 2, y + 7, 3, h - 7);
      for (let j = 0; j < 7; j++)
        f(near, x + i + j * 0.7, y + 6 + h + j, 12 - j * 1.5, 1);
      for (let j = h + 17; j < b.h - 5; j += 18)
        f(near, x + i + 4, y + j, 4 + (n % 7), 4);
    }
  } else {
    for (let i = 4; i < w - 20; i += 26) {
      const u = x + i;
      f(near, u, y + 9, 21, b.h - 13);
      f(ink, u + 2, y + 10, 17, b.h - 17);
      for (let j = 14; j < b.h - 5; j += 19) {
        f(dark, u + 4, y + j, 14, 13);
        f(mid, u + 6, y + j, 10, 2);
        f(world === 4 ? "#ff7130" : lite, u + 6, y + j + 3, 6, 2);
      }
    }
  }
  f(mid, x + 1, y + 1, w - 2, 7);
  f(lite, x + 1, y + 1, w - 2, 4);
  f(white, x + 3, y + 1, w - 6, 1);
  if (world === 1) f("#99de57", x + 1, y + 2, w - 2, 3);
  if (world === 3) {
    // Wind-sculpted snow cap with a red alpine route marker.
    for (let i = 0; i < w - 12; i += 12)
      f(white, x + i, y + 1, 12, 4 + Math.floor(2 * Math.sin(i * 0.1)));
    for (let i = 28; i < w - 10; i += 58) f("#ed4044", x + i, y + 10, 9, 4);
  }
  if (world === 4) {
    for (let i = 19; i < w - 16; i += 20)
      for (let k = 0; k < 6; k++) f("#47233d", x + i - k, y + 1 + k, 9, 1);
  }
  if (world === 5) {
    for (let i = 29; i < w - 12; i += 52)
      for (let j = -6; j <= 6; j++) {
        const r = 6 - Math.abs(j);
        f("#ab96ff", x + i - r, y + 19 + j, 1 + r * 2, 1);
      }
  }
  // Contrasting edge marker at the exact collision lip.
  for (let j = 0; j < 2; j++)
    for (let k = -4; k <= 4; k++)
      f(gold, x + 7 + k, y + 14 + Math.abs(k) + j * 5, 2, 2);
}
export function apparatus(
  c: Ctx,
  g: TourRun,
  cx: number,
  cy: number,
  t: number,
  front: boolean,
) {
  const f = brush(c),
    time = g.player.time;
  for (const a of g.map.crossings) {
    if (a.x > cx + 650 || a.end < cx) continue;
    for (const machine of a.machines) {
      const { block: b, kind } = machine;
      const m = at(b, time),
        x = Math.round(m.x - cx),
        v = Math.round(m.y - cy),
        w = m.w;
      if (x > 560 || x + w < -140) continue;
      const middle = x + w / 2;
      if (!front) {
        if (kind === "swing") {
          const top = b.y - cy - 84,
            post = b.x - cx + w / 2;
          for (const d of [-1, 1]) {
            rope(c, post - 1, top, middle + d * (w / 2 - 10), v, ink, 4);
            rope(c, post, top, middle + d * (w / 2 - 10) + 1, v, "#df9b55", 2);
          }
          f(ink, post - 4, 0, 9, Math.max(0, top));
          f("#9fb6da", post - 2, 0, 2, Math.max(0, top));
          disk(c, ink, post, top, 10);
          disk(c, gold, post, top, 7);
          disk(c, ink, post, top, 3);
        }
        if (kind === "lift") {
          for (const d of [-1, 1]) {
            const u = middle + d * 19;
            f(ink, u - 3, v, 8, Math.max(0, -cy - v));
            f("#839ccc", u, v, 3, Math.max(0, -cy - v));
          }
        }
        if (kind === "balance" && machine.partner) {
          const other = at(machine.partner, time),
            u = other.x - cx + other.w / 2,
            y = other.y - cy;
          const centre = (middle + u) / 2,
            h = (v + y) / 2 + 20;
          f(ink, centre - 6, h, 12, Math.max(0, -cy - h));
          f("#809ed0", centre - 3, h, 4, Math.max(0, -cy - h));
          rope(c, middle, v + 14, u, y + 14, ink, 9);
          rope(c, middle + 2, v + 16, u + 2, y + 16, gold, 4);
          disk(c, ink, centre, h, 12);
          disk(c, "#7ab7d9", centre, h, 8);
          disk(c, ink, centre, h, 5);
          disk(c, gold, centre, h, 3);
        }
        if (kind === "float")
          for (let j = 0; j < 4; j++) {
            const y = v + 17 + ((((j * 7 - Math.floor(t / 4)) % 24) + 24) % 24);
            disk(c, "#9efaff", x + 13 + (j * (w - 26)) / 3, y, 2);
          }
        continue;
      }
      if (b.broken || iceState(b, time) === "open") {
        for (let i = 1; i < w - 6; i += 10)
          f(kind === "bridge" ? mint + "ad" : "#cfacff88", x + i, v, 6, 2);
        continue;
      }
      if (kind === "belt") {
        for (let i = 0; i < w - 13; i += 13)
          for (let j = -3; j <= 3; j++)
            f(
              gold,
              x + i + (Math.floor(t / 2) % 10) - Math.abs(j) + 4,
              v + 8 + j,
              3,
              1,
            );
      }
      if (kind === "crack") {
        for (let i = 8; i < w - 10; i += 23)
          for (let j = 0; j < 12; j++)
            f(
              machine.ticks ? danger : ink,
              x + i + Math.abs(j - 4),
              v + j,
              2,
              2,
            );
      }
      if (
        kind === "blink" ||
        kind === "bridge" ||
        kind === "balance" ||
        kind === "float"
      ) {
        const color =
          kind === "blink"
            ? "#e492ff"
            : kind === "bridge"
              ? mint
              : kind === "balance"
                ? gold
                : "#63edff";
        f(color, x + 2, v + 1, w - 4, 3);
        for (const d of [-1, 1])
          disk(c, ink, middle + d * (w / 2 - 9), v + 8, 4);
        for (const d of [-1, 1])
          disk(c, color, middle + d * (w / 2 - 9), v + 8, 2);
      }
    }
    if (!front) continue;
    const sx = a.x + rail.start - cx;
    const span = rail.end - rail.start;
    f(ink, sx - 2, -cy - 5, span + 4, 9);
    f(gold, sx, -cy - 4, span, 6);
    f("#fff1b5", sx, -cy - 4, span, 2);
    for (let j = 0; j < 6; j++)
      for (let k = -5; k <= 5; k++) {
        f(ink, sx + 12 + 22 * j + k, -cy - 19 + Math.abs(k), 2, 5);
        f(gold, sx + 12 + 22 * j + k, -cy - 18 + Math.abs(k), 1, 2);
      }
    const q = a.vent;
    if (q) {
      const u = q.x - cx,
        v = q.y - cy,
        state = ventPhase(a, g.time);
      box(c, u - 19, v - 5, 38, 12, ink, state === "cool" ? "#57deff" : gold);
      for (let i = -2; i <= 2; i++) {
        f(
          state === "cool" ? "#6e92ac" : state === "warning" ? gold : danger,
          u + i * 7 - 2,
          v - 3,
          5,
          7,
        );
        if (state === "fire") {
          const h = 30 + ((i * 3 + Math.floor(t / 2) + 16) % 14);
          f(danger, u + i * 7 - 3, v - h, 7, h - 3);
          f("#ffb74a", u + i * 7 - 2, v - h + 5, 5, h - 8);
          f(white, u + i * 7 - 1, v - h + 14, 3, h - 18);
        }
      }
      if (state === "warning") {
        disk(c, ink, u, v - 31, 9);
        f(gold, u - 1, v - 37, 3, 7);
        f(gold, u - 1, v - 28, 3, 3);
      }
    }
    for (const l of a.lights) {
      const u = l.x - cx,
        v = l.y - cy,
        col = l.on ? mint : gold;
      flare(c, u, v, 26, col + "94");
      disk(c, ink, u, v, 15);
      disk(c, col, u, v, 12);
      disk(c, "#213059", u, v, 9);
      for (let i = -7; i <= 7; i++)
        f(col, u - 7 + Math.abs(i), v + i, 15 - 2 * Math.abs(i));
      disk(c, white, u, v, 3);
      // Once the first relay is lit, point directly at the remaining one.
      if (!l.on && a.power) {
        for (let j = -6; j <= 6; j++) {
          const y = v - 28 - Math.abs(j);
          f(ink, u + j - 1, y - 1, 3, 6);
          f(gold, u + j, y, 1, 4);
        }
      }
      if (a.power) {
        f(ink, u - 15, v - 23, 30, 5);
        f(mint, u - 14, v - 22, (28 * a.power) / a.duration, 3);
      }
    }
  }
}
