import { ledge, apparatus } from "./crossingArt";
// Small moving details share the world's pixel grid and the simulation clock.
import { box, brush, disk, flare, gold, ink, white, type Ctx } from "./pixel";
import type { TourRun } from "./run";

import { region } from "./atlas";
import { at, iceState } from "../physics/surfaces";

const digits = [
  "75557",
  "26227",
  "71747",
  "71717",
  "55711",
  "74717",
  "74757",
  "71111",
  "75757",
  "75717",
];
function award(c: Ctx, x: number, y: number, value: number) {
  const f = brush(c);
  const s = String(value);
  x -= s.length * 2;
  for (const ch of s) {
    const glyph = digits[Number(ch)]!;
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 3; k++)
        if (Number(glyph[j]) & (4 >> k)) {
          f(ink, x + k - 1, y + j - 1, 3, 3);
        }
    x += 4;
  }
  x -= s.length * 4;
  for (const ch of s) {
    const glyph = digits[Number(ch)]!;
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 3; k++)
        if (Number(glyph[j]) & (4 >> k)) f(j < 2 ? white : gold, x + k, y + j);
    x += 4;
  }
}
export function feedback(
  c: Ctx,
  g: TourRun,
  cx: number,
  cy: number,
  full: boolean,
) {
  const f = brush(c);
  for (const q of g.echoes) {
    const a = q.age;
    if (!a || q.kind === "nova" || (!full && q.kind !== "points")) continue;
    const x = Math.round(q.x - cx),
      y = Math.round(q.y - cy);
    if (x < -44 || x > 556 || y < -40 || y > 330) continue;
    switch (q.kind) {
      case "points":
        c.globalAlpha = Math.min(1, (42 - a) / 10);
        award(c, x, y - 18 - Math.round(9 * Math.sqrt(a / 10)), q.value);
        c.globalAlpha = 1;
        break;
      case "blast":
        flare(c, x, y, 28, "#ffbb308c");
        for (let k = 0; k < 7; k++) {
          const u = x + Math.cos(k * 2.4) * a * 1.65,
            v = y + Math.sin(k * 2.4) * a * 1.65 - a * 0.36;
          const r = Math.max(1, 9 - Math.floor(a * 0.66));
          disk(c, a < 7 ? "#c1373a" : "#514476ad", u, v, r);
          disk(c, a < 7 ? "#ff7732" : "#d46e5588", u - 1, v - 1, r - 1);
          if (a < 7) disk(c, white, u - 2, v - 2, r - 3);
        }
        break;
      case "debris": {
        const r = q.value % 3;
        c.save();
        c.translate(x, y);
        c.rotate((a + q.value) * 0.47);
        f(ink, -3, -2, 6, 4);
        f(r === 1 ? "#db4c38" : "#7186a2", -2, -1, 4, 2);
        f(white, -2, -1, 2);
        if (!r) {
          f(ink, -1, -3, 2, 6);
          f(gold, 0, -1, 1, 2);
        }
        c.restore();
        break;
      }
      case "shell":
        f("#9a4a1c", x - 1, y, 3, 2);
        f("#ffde66", x - 1, y, 2);
        break;
      case "land":
      case "wake": {
        const wet = q.kind === "wake",
          base = wet ? "#85eafa" : "#c1dfff";
        for (const side of [-1, 1]) {
          for (let i = 1; i <= 5; i++) {
            const u = x + side * a * (0.8 + i * 0.37),
              v = y - a * (wet ? 3.3 : 1.65) * (1 - i * 0.1) + a * a * 0.105;
            const r = Math.max(0, 4 - Math.floor(a / 3));
            if (r) {
              disk(c, base, u, v, r);
              disk(c, white, u, v - 1, r - 1);
            }
          }
          if (wet) {
            f("#d7ffffa3", x + side * a * 1.65 - 6, y, 14, 1);
            f("#70f6ff", x + side * a - 3, y + 3, 6, 1);
          }
        }
        break;
      }
      case "kick":
        for (let i = -2; i <= 2; i++) {
          if (q.value)
            f("#94ffff", x - q.value * (11 + a + i * i), y + 3 * i, 2, 3);
          else f("#b9faff", x + i * 3, y + a + i * i, 3, 1);
        }
        break;
      case "hit":
        for (let j = 0; j < 6; j++) {
          const u = Math.cos(j * 2.4),
            v = Math.sin(j * 2.4);
          if (a < 8)
            f(
              a < 4 ? white : gold,
              x + u * a * 2,
              y + v * a * 2,
              4 - (a >> 1),
              2,
            );
        }
        if (a < 4) flare(c, x, y, 16, "#ffed77ea");
    }
  }
}
export function decks(c: Ctx, g: TourRun, cx: number, cy: number, t: number) {
  const map = g.map,
    f = brush(c);
  const [, , , near, lite, mid, dark] = region(map.id).colors;
  apparatus(c, g, cx, cy, t, false);
  for (const deck of map.blocks) {
    if (
      deck.broken ||
      deck.x > cx + 572 ||
      deck.x + deck.w < cx - 60 ||
      map.features.some((o) => o.block === deck)
    )
      continue;
    const state = iceState(deck, g.player.time);
    if (state === "open") continue;
    const m = at(deck, g.player.time),
      x = Math.round(m.x - cx),
      v = Math.round(m.y - cy);
    if (deck.terrace || deck.reef) {
      ledge(c, deck, x, v, deck.w, map.id);
      continue;
    }
    const orbit = deck.motion?.orbit;
    if (orbit) {
      const u = deck.x + deck.w / 2 - cx,
        y = deck.y - cy;
      for (let j = 0; j < 28; j++) {
        const a = (j * Math.PI) / 14;
        f(
          "#b7fffab3",
          u + Math.sin(a) * deck.motion!.travel.x,
          y + Math.cos(a) * deck.motion!.travel.y,
          2,
          2,
        );
      }
      disk(c, ink, u, y, 7);
      disk(c, mid, u, y, 5);
      disk(c, white, u, y, 2);
      for (let j = 0; j < 24; j++)
        f(
          dark,
          u + ((m.x - deck.x) * j) / 24 - 2,
          y + ((m.y - deck.y) * j) / 24,
          5,
          4,
        );
    }
    const w = m.w,
      h = m.h,
      grass = map.w === 1,
      frost = map.w === 0 || map.w === 3;
    box(c, x, v, w, h, dark, lite);
    f(near, x + 2, v + 4, w - 4, h - 7);
    for (let i = 3; i < w - 10; i += 12) {
      const n = (i * 37 + Math.floor(deck.x)) % 11;
      if (frost || grass) {
        f(grass ? "#895445" : "#3874b1", x + i, v + 6, 10, 5 + (n % 3));
        f(grass ? "#d48c4f" : "#62b8df", x + i, v + 5, 7, 3 + (n % 3));
        f(grass ? "#ffcc72" : "#91eafb", x + i + 1, v + 5, 2, 4);
        if (n % 3 === 1) {
          for (let k = 0; k < 7; k++) {
            const d = 7 - k;
            f(
              grass ? "#16675a" : "#266397",
              x + i + k * 0.4,
              v + h - 2 + k,
              d,
              2,
            );
            f(
              grass ? "#7ecb39" : "#b1f4fc",
              x + i + 1 + k * 0.4,
              v + h - 2 + k,
              Math.ceil(d / 2),
              1,
            );
          }
        }
      } else {
        f(ink, x + i, v + 6, 10, h - 8);
        f(mid, x + i + 1, v + 6, 8, 2);
        f(
          (Math.floor(t / 6) + i) % 48 < 12 ? lite : near,
          x + i + 1,
          v + 9,
          6,
          2,
        );
      }
      if (state === "cracking")
        for (let j = 0; j < 8; j++)
          f(j < 2 ? "#ff4049" : ink, x + i + (j % 3), v + 2 * j, 2, 2);
    }
    f(
      state === "cracking" ? "#ff5b41" : grass ? "#acdf53" : lite,
      x + 1,
      v,
      w - 2,
      3,
    );
    f(grass ? "#e6ff9a" : white, x + 3, v, w - 6);
    if (frost || grass)
      for (let i = 2; i < w - 8; i += 7) {
        const r = (i * 7 + Math.floor(deck.x)) % 5;
        f(grass ? "#61ab38" : "#91dafa", x + i, v + 3, 7, 1 + r);
        f(grass ? "#abec57" : "#e9ffff", x + i, v + 2, 5, 1 + r * 0.6);
      }
    if (deck.motion && !deck.motion.swing && !deck.motion.ride)
      for (const dx of [15, w - 25]) {
        f(ink, x + dx - 2, v + h - 3, 14, 5);
        f("#48f4ff", x + dx, v + h, 10, 3 + (t % 4));
        f(white, x + dx + 2, v + h, 6, 3);
      }
  }
  apparatus(c, g, cx, cy, t, true);
  for (const r of map.galleries) {
    const x = r.x - cx + 14,
      y = r.y - cy + 14;
    if (x < -1300 || x > 540) continue;
    const col = r.lit ? "#55ffbe" : "#ff8051";
    f(ink, x - 3, y + 4, 6, 13);
    f("#6388ad", x - 1, y + 3, 2, 14);
    disk(c, ink, x, y, 14);
    disk(c, "#336e9e", x, y, 12);
    disk(c, col, x, y, 10);
    disk(c, ink, x, y, 8);
    disk(c, col, x, y, 5);
    disk(c, white, x - 1, y - 1, 2);
    for (let i = 0; i < 4; i++) {
      const a = t * 0.04 + (i * Math.PI) / 2;
      f(white, x + Math.cos(a) * 11 - 1, y + Math.sin(a) * 11 - 1, 3, 3);
    }
    flare(c, x, y, 21, col + "55");
    if (!r.lit) continue;
    for (let j = 0; j < 3; j++)
      for (let i = -8; i <= 8; i++)
        f(
          "#5cffbc",
          x + i,
          y - 20 - ((j * 10 + Math.floor(t / 3)) % 30) + Math.abs(i),
          1,
          3,
        );
    const a = r.decks[0]!,
      u = a.x - cx,
      v = a.y - cy;
    // The recessed pearl vault opens toward the launch arc.
    f("#122447a1", u + 40, v - 65, a.w - 47, 65);
    for (let i = 46; i < a.w - 14; i += 33) {
      f(dark, u + i, v - 61, 6, 61);
      f(mid, u + i + 1, v - 60, 2, 57);
      f(lite, u + i + 2, v - 58, 13, 2);
    }
    box(c, u + 31, v - 71, a.w - 31, 13, near, lite);
    f("#7bfff5", u + 43, v - 58, a.w - 57, 2);
    flare(c, u + a.w - 50, v - 24, 36, "#8361ff92");
    const deck = r.decks[3]!;
    for (let j = 0; j < 6; j++)
      for (let k = -3; k <= 3; k++)
        f(
          j === Math.floor(t / 6) % 6 ? white : "#80ffae",
          deck.x - cx + 114 + j * 12 - Math.abs(k),
          deck.y - cy + 7 + k,
          4,
          1,
        );
  }
}
