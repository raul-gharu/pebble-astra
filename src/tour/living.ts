import {
  brush,
  canvas,
  disk,
  flare,
  ink,
  white,
  gold,
  type Ctx,
} from "./pixel";
import { region } from "./atlas";
import type { Course } from "./course";
import type { Player } from "../physics/controller";
import { clamp } from "../physics/math";
import { floor } from "../levels/frostfall-coast/geometry";

const mod = (n: number, d: number) => ((n % d) + d) % d;
function gull(c: Ctx, x: number, y: number, t: number) {
  const f = brush(c),
    wing = Math.round(4 * Math.sin(t * 0.103));
  f("#3a5788", x - 3, y, 7, 2);
  f(white, x - 3, y, 7);
  f(white, x + 1, y - 1, 3);
  f("#f5af43", x + 4, y, 2);
  for (let j = 0; j < 6; j++) {
    const v =
      y - 1 + Math.round((j * wing) / 6) - Math.round(Math.sin(j * 0.55) * 2);
    f("#47658f", x - j - 1, v + 1, 2, 2);
    f(j > 4 ? "#456bad" : white, x - j - 1, v, 2, 2);
  }
}
function driftingIce() {
  const c = canvas(620, 42),
    f = brush(c);
  for (const [x, h] of [
    [22, 8],
    [136, 18],
    [165, 11],
    [345, 13],
    [461, 6],
  ] as const) {
    for (let j = 0; j < h; j++) {
      const w = 7 + j * 2 + Math.floor(j * 0.36),
        u = x - j * 0.68 - Math.floor(j / 4) * 2;
      f("#278cb8", u, 18 - h + j, w, 1);
      f("#84d7eb", u, 18 - h + j, w * 0.58, 1);
      f("#d3fbff", u, 18 - h + j, w * 0.22, 1);
      f("#56bcdc", u + w * 0.68, 18 - h + j, w * 0.14, 1);
      f("#a7e4ed", u + w * 0.37, 18 - h + j, w * 0.17, 1);
      if (j < 4) f("#fffdf0", u, 18 - h + j, w, 1);
    }
    f("#effffe", x - h - 12, 17, 32 + 2 * h, 2);
    f("#7cdbe9", x - h - 10, 19, 27 + 2 * h, 2);
    f("#15679993", x - h - 14, 21, 36 + 2 * h, 2);
    for (let j = 0; j < 7; j++)
      f("#d2ffff70", x - h + Math.sin(j * 2) * 8, 24 + j * 2, h * 1.6 - j, 1);
  }
  return c.canvas;
}
function cloudBank() {
  const c = canvas(672, 68);
  for (let k = 0; k < 7; k++) {
    const x = 44 + k * 96,
      y = 19 + ((k * 47) % 35);
    for (let i = -4; i <= 4; i++) {
      const r = 4 + Math.round(8 * Math.abs(Math.cos(i * 0.63 + k)));
      disk(c, "#c3faff2a", x + i * 8, y + 5, r, 1.6);
      disk(c, "#fffef547", x + i * 8, y, r, 1.5);
    }
  }
  return c.canvas;
}
function mist() {
  const c = canvas(608, 52),
    f = brush(c);
  for (let j = 0; j < 22; j++) {
    const u = (j * 83) % 608,
      y = 5 + ((j * 7) % 31);
    for (let k = 0; k < 7; k++) f("#d2ffff0d", u + k * 5, y + k, 61 - k * 8, 4);
  }
  return c.canvas;
}
export function climate(map: Course) {
  const { w } = map,
    ice = driftingIce(),
    clouds = cloudBank(),
    fog = mist();
  const layer = (c: Ctx, img: HTMLCanvasElement, offset: number, y: number) => {
    const a = -mod(Math.floor(offset), img.width);
    c.drawImage(img, a, y);
    c.drawImage(img, a + img.width, y);
  };
  return (c: Ctx, cx: number, cy: number, t: number) => {
    const f = brush(c),
      rise = Math.round(clamp((cy + 160) * 0.09, -19, 13));
    if (w === 0 || w === 1 || w === 3) {
      c.globalAlpha = 0.42;
      layer(c, clouds, cx * 0.06 + t * 0.115, 2 - rise);
      c.globalAlpha = 1;
      for (let j = 0; j < 4; j++)
        gull(
          c,
          mod(328 - cx * 0.18 + t * 0.39 - j * 24, 836) - 35,
          69 - rise + j * 5 + Math.sin(t * 0.047 + j) * 4,
          t + j * 13,
        );
    }
    if (!w) {
      const y = 180 - rise;
      // Short horizontal slices reflect the cliff face. Leave the source
      // above the destination so neighbouring strips can never feed back.
      c.globalAlpha = 0.17;
      for (let i = 0; i < 14; i++) {
        const u = Math.round(Math.sin(t * 0.071 + i * 1.9) * 3);
        c.drawImage(
          c.canvas,
          4,
          y - 3 - 3 * i,
          504,
          2,
          4 + u,
          y + i * 2,
          504,
          2,
        );
      }
      c.globalAlpha = 0.86;
      layer(c, ice, cx * 0.236 + t * 0.023, y - 10);
      c.globalAlpha = 1;
    }
    if (w === 0 || w === 3 || w === 4)
      layer(c, fog, cx * 0.34 + t * (w === 3 ? 0.54 : 0.16), 117 - rise);
    if (w === 2) {
      for (let i = 0; i < 112; i++) {
        const x = mod(i * 77 - cx * 0.35 - t * 1.75, 535) - 10,
          y = mod(i * 53 + t * (4 + (i % 3)), 300) - 7;
        f("#9be4ff52", x, y, 1, 3);
        f("#8dd8ff48", x - 1, y + 3, 1, 3);
      }
    }
    if (w === 5) {
      for (let j = 0; j < 5; j++) {
        const x = mod(91 * j + t * 0.84 - cx * 0.095, 671),
          y = 15 + mod(29 * j + t * 0.33, 96);
        const b = mod(j * 51 + t, 365);
        if (b > 48) continue;
        for (let k = 0; k < 16; k++)
          f(k < 2 ? white : "#b4ddff7d", x - k * 2, y - k, 3, 1);
      }
    }
    if (w === 4) {
      for (let i = 0; i < 5; i++) {
        const x = mod(i * 203 - cx * 0.31, 740),
          y = 108 - rise;
        flare(c, x, y + 70, 64, "#ff772432");
        for (let j = 0; j < 5; j++) {
          const age = (t / 3 + j * 17) % 75;
          disk(
            c,
            "#5429413d",
            x + Math.sin(age * 0.08) * 7,
            y + 39 - age,
            5 + Math.floor(age / 6),
            1.5,
          );
        }
      }
    }
  };
}
export function reef(c: Ctx, map: Course, cx: number, cy: number, t: number) {
  const f = brush(c);
  for (const lake of map.lakes) {
    if (!lake.wet || cx + 512 < lake.start || cx > lake.end) continue;
    const surface = lake.water - cy;
    c.save();
    c.beginPath();
    c.rect(lake.start - cx, surface, lake.end - lake.start, 290);
    c.clip();
    for (let i = Math.floor((cx - 25) / 56); i * 56 < cx + 550; i++) {
      const u = i * 56;
      if (u < lake.start + 231 || u > lake.end - 235) continue;
      const x = u - cx,
        bed = Math.round(floor(u, lake.bed.edges)) - cy;
      for (let k = -2; k <= 2; k++) {
        const h = 9 + ((i * 17 + 7 * k) % 17);
        for (let j = 0; j < h; j += 2) {
          const dx = Math.round(Math.sin(t * 0.035 + i + j * 0.23) * j * 0.18);
          f(
            k % 2 ? "#197e87" : "#168090",
            x + k * j * 0.33 + dx,
            bed - j,
            4,
            3,
          );
          f(
            k % 2 ? "#40dba3" : "#74cea7",
            x + k * j * 0.33 + dx,
            bed - j,
            1,
            2,
          );
        }
      }
      if (i % 3 === 0)
        for (let j = -2; j <= 2; j++) {
          const h = 8 + ((j * j * 7) % 18);
          f("#af4070", x + j * 4, bed - h, 4, h + 2);
          f("#ff886d", x + j * 4, bed - h, 2, h);
          disk(c, "#ffac84", x + j * 4 + 1, bed - h, 2);
        }
    }
    for (let i = 0; i < 13; i++) {
      const x = mod(67 * i + t * 0.46 - cx * 0.49, 555) - 14,
        y = surface + 35 + ((i * 29) % 83) + 5 * Math.sin(i + t * 0.045);
      const col = i % 2 ? "#5cbebe" : "#7abcdb";
      disk(c, col, x, y, 2, 2.15);
      f("#173f74", x + 2, y - 1);
      f(col, x - 7, y - 2, 2, 5);
      f(col, x - 5, y - 1, 2, 3);
    }
    if (t) {
      // Refract scenery only. The player, current and hazards stay precise.
      for (let y = Math.max(0, surface + 3); y < 288; y += 5) {
        const dx = Math.round(1.8 * Math.sin(y * 0.119 + t * 0.071));
        if (!dx) continue;
        c.drawImage(c.canvas, 3, y, 506, 3, 3 + dx, y, 506, 3);
      }
    }
    c.restore();
  }
}
// Move the nearest plants in the wake of the runner. Every stem is rooted
// in the same contact surface used by the collision solver.
export function roadside(
  c: Ctx,
  map: Course,
  p: Player,
  cx: number,
  cy: number,
  t: number,
) {
  const f = brush(c),
    w = map.w,
    [, , , , lite, mid, dark] = region(map.id).colors;
  for (let j = Math.floor((cx - 32) / 97); j * 97 < cx + 553; j++) {
    const world = j * 97 + Math.floor(Math.sin(j * 73) * 16),
      x = world - cx,
      y = Math.round(map.height(world)) - cy;
    if (
      world <= 0 ||
      y < 0 ||
      y > 318 ||
      Math.abs(map.height(world + 8) - map.height(world - 8)) > 4 ||
      map.features.some((o) => world >= o.x - 16 && world <= o.x + o.w + 16) ||
      map.lakes.some((l) => world >= l.start && world <= l.end)
    )
      continue;
    if (j % 6 === 2 && world < map.finish - 80) {
      waymark(c, w, x, y, t);
      continue;
    }
    const near =
      clamp(1 - Math.abs(p.p.x - world) / 62, 0, 1) *
      clamp(1 - Math.abs(p.p.y + 13 - map.height(world)) / 58, 0, 1);
    const bend = t
      ? near * clamp(p.v.x / 55, -9, 9) + Math.sin(t * 0.046 + j) * 1.3
      : 0;
    if (w === 1 || w === 3 || !w) {
      if (w === 1) {
        for (let k = -2; k <= 2; k++) {
          for (let i = 0; i < 10; i++) {
            const u = x + k * i * 0.84 + bend * i * 0.1,
              v = y - 1 - i * (1.6 - Math.abs(k) * 0.32);
            f("#114d54", u - 2, v, 5, 4);
            f(k % 2 ? "#37aa64" : "#157e58", u - 1, v, 4, 3);
            f("#a2df60", u, v, 2);
          }
        }
        for (let k = 0; k < 5; k++)
          disk(
            c,
            "#ed5461",
            x + bend + 4 * Math.sin(k * 1.26),
            y - 14 + Math.cos(k * 1.26) * 4,
            3,
          );
        disk(c, gold, x + bend, y - 14, 2);
      } else {
        for (let k = -3; k <= 3; k++) {
          const h = 3 + ((j * 19 + k * k * 3) % 8);
          for (let i = 0; i < h; i++)
            f(
              i === h - 1 ? white : k % 2 ? "#4771a3" : "#316d89",
              x + k * (0.8 + i * 0.32) + (bend * i) / h,
              y - i,
              2,
              2,
            );
        }
        if (j % 3 === 1) {
          disk(c, "#244576", x, y - 3, 5, 1.8);
          disk(c, "#8cc3e2", x, y - 4, 4, 2);
          disk(c, "#f2fcff", x - 2, y - 6, 3, 2);
        }
      }
    } else {
      const h = j % 3 ? 10 : 23;
      f(ink, x - 4, y - h, 8, h + 2);
      f(mid, x - 2, y - h, 3, h);
      f(dark, x + 1, y - h, 2, h);
      for (let i = 0; i < 3; i++) f(ink, x - 4, y - h + i * 4, 8, 2);
      f(dark, x - 6, y - h - 3, 12, 6);
      f(t % 86 < 46 ? lite : mid, x - 4, y - h - 2, 8, 3);
      if (t % 86 < 46) flare(c, x, y - h, 15, lite + "66");
      if (w === 2 && t % 15 < 6)
        for (const d of [-1, 1]) f(lite, x + 6 * d, y - (t % 15), 2, 1);
    }
  }
}

// These markers use the roadside terrain checks, including the lake exclusion.
function waymark(c: Ctx, w: number, x: number, y: number, t: number) {
  const f = brush(c),
    brass = "#c28c4a",
    steel = "#6382a6";
  f(ink, x - 3, y - 42, 6, 45);
  f(steel, x - 2, y - 40, 2, 41);
  f(ink, x - 6, y - 6, 12, 9);
  f(brass, x - 5, y - 5, 10, 2);
  if (w === 0 || w === 3) {
    // Naval pennant or the rescue strip's sock.
    disk(c, brass, x, y - 42, 3);
    for (let k = 0; k < 24; k++) {
      const h = Math.round((w === 0 ? 15 : 10) * (1 - k / (w === 0 ? 24 : 40)));
      const top =
        y -
        38 +
        Math.round((1.8 * Math.sin(t / 10 - k * 0.3) * k) / 24) +
        Math.floor(k / 4);
      f(
        w === 0 ? "#203559" : k % 10 < 5 ? "#ee6339" : white,
        x + 3 + k,
        top,
        1,
        h,
      );
      if (w === 0) f(gold, x + 3 + k, top, 1, 1);
    }
    if (!w) {
      f(white, x + 9, y - 36, 2, 8);
      f(white, x + 6, y - 33, 8, 2);
    }
  } else if (w === 2) {
    f(ink, x - 5, y - 43, 26, 4);
    f(brass, x - 4, y - 42, 23, 1);
    f(ink, x + 11, y - 40, 2, 22);
    flare(c, x + 12, y - 28, 19, "#ff9d3966");
    f(ink, x + 6, y - 37, 12, 18);
    f("#c44632", x + 5, y - 35, 14, 14);
    f("#ffbd56", x + 8, y - 35, 7, 14);
    for (let i = 0; i < 3; i++) f("#bd482e", x + 5, y - 33 + 5 * i, 14, 1);
  } else if (w === 1) {
    // Lacquer bands and a carved finial.
    for (let i = 0; i < 7; i++)
      f([brass, "#262434", "#d15144"][i % 3]!, x - 4, y - 39 + 4 * i, 8, 4);
    for (let k = -7; k <= 7; k++)
      f(
        k % 3 ? "#975032" : gold,
        x - 7 + Math.abs(k),
        y - 47 + k,
        15 - 2 * Math.abs(k),
        1,
      );
  } else if (w === 4) {
    f(ink, x - 6, y - 42, 12, 39);
    f("#b55c38", x - 4, y - 41, 8, 38);
    for (const k of [13, 31, 42]) f(brass, x - 7, y - k, 14, 3);
    for (let k = 0; k < 3; k++) {
      const age = (t / 3 + 7 * k) % 21;
      disk(
        c,
        "#f2dbb955",
        x + Math.sin(age * 0.3) * 3,
        y - 43 - age,
        2 + age / 6,
      );
    }
  } else {
    disk(c, ink, x, y - 40, 12);
    disk(c, gold, x, y - 40, 10);
    disk(c, "#422476", x, y - 40, 9);
    for (let i = -8; i <= 8; i++) f(white, x + i, y - 40 - i * 0.55, 1, 1);
    disk(c, "#8ef6ff", x, y - 40, 4);
    disk(c, white, x - 1, y - 41, 2);
  }
}
