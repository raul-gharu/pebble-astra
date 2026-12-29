// World-space switches use exactly the same coordinates as the simulation.
import { brush, disk, flare, gold, ink, white, type Ctx } from "./pixel";
import type { TourRun } from "./run";
import type { Warden } from "./combat";

const glow = "#58ffe4";
export function machinery(
  c: Ctx,
  g: TourRun,
  cx: number,
  cy: number,
  t: number,
) {
  const f = brush(c),
    q = g.pad,
    w = g.map.w,
    base = -cy;
  if (!g.boss && !g.map.bonusDeck.broken) {
    const u = g.map.practice + 103 - cx;
    if (u > -64 && u < 570) {
      f(ink, u - 40, base - 7, 80, 9);
      f(glow, u - 38, base - 6, 76, 4);
      for (let j = -1; j <= 1; j++)
        for (let i = -5; i <= 5; i++)
          f(white, u + j * 19 + i, base - 17 + Math.abs(i), 2, 3);
    }
  }
  if (!q) return;
  const x = Math.round(q.x - cx),
    y = Math.round(q.y - cy);
  if (x < -32 || x > 544) return;
  const pulse = Math.round(2 * Math.sin(t / 8));
  if (w === 2) {
    // Overhead crane rail with a hanging lifting magnet.
    f(ink, x - 3, -cy - 204, 6, 204 + q.y);
    f("#bea47c", x - 2, -cy - 204, 2, 204 + q.y);
    f(ink, x - 9, y - 25, 18, 9);
    f(gold, x - 7, y - 23, 14, 4);
  } else if (w === 1 || w === 3) {
    for (let i = 0; i < 7; i++) {
      const k = (i * 15 + Math.floor(t / 2)) % 62;
      const u = x + Math.round(12 * Math.sin(i * 31 + t * 0.03));
      if (w === 1) disk(c, "#b2ffffbd", u, base - k, 1 + (i % 3));
      else f("#fffcebb0", u, base - k, 11, 2);
    }
  } else {
    f(ink, x - 22, base - 8, 44, 11);
    f(gold, x - 20, base - 6, 40, 4);
    for (let i = -1; i <= 1; i++) f(ink, x - 3 + i * 10, base - 6, 4, 4);
  }
  flare(c, x, y, 37, "#ffb42b99");
  disk(c, ink, x, y, 19);
  disk(c, gold, x, y, 17);
  disk(c, "#253361", x, y, 14);
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2;
    disk(c, white, x + 16 * Math.cos(a), y + 16 * Math.sin(a), 2);
  }
  if (w === 0) {
    disk(c, white, x, y - 7, 4);
    disk(c, ink, x, y - 7, 2);
    f(white, x - 1, y - 5, 3, 15);
    f(white, x - 6, y - 3, 13, 2);
    for (let k = -9; k <= 9; k++)
      f(white, x + k, y + 8 - Math.abs(k) * 0.6, 1, 3);
    for (const d of [-1, 1]) f(white, x + d * 9 - 1, y, 3, 5);
  } else if (w === 1) {
    disk(c, glow, x, y, 10);
    disk(c, "#e095ff", x, y, 7);
    disk(c, white, x - 2, y - 3, 4);
  } else if (w === 2) {
    disk(c, white, x, y, 11);
    disk(c, "#ee4659", x, y, 8);
    disk(c, white, x, y, 4);
  } else if (w === 3) {
    f(white, x - 6, y - 9, 2, 19);
    for (let i = 0; i < 13; i++)
      f(
        i < 5 ? gold : "#ff6644",
        x - 4 + i,
        y - 8 + i * 0.35,
        1,
        10 - i * 0.66,
      );
  } else if (w === 4) {
    disk(c, glow, x, y, 10);
    disk(c, ink, x, y, 7);
    for (let k = -9; k <= 9; k++)
      for (const d of [-1, 1]) f(glow, x + k * d * 0.76, y + k * 0.76, 2, 2);
    disk(c, white, x, y, 4);
  } else {
    for (let k = -10; k <= 10; k++) {
      const h = 10 - Math.min(10, Math.abs(k) * 1.5);
      f(white, x + k, y - h, 1, h * 2 + 1);
    }
    disk(c, glow, x, y, 4);
  }
  for (let i = -6; i <= 6; i++) {
    const v = y - 25 + pulse - Math.abs(i);
    f(ink, x + i - 1, v - 1, 3, 6);
    f(gold, x + i, v, 1, 4);
  }
}

export function armour(c: Ctx, b: Warden, x: number, y: number) {
  const f = brush(c);
  if (b.open) {
    const left = Math.max(0, 1 - (b.age - b.recovery) / (153 - b.phase * 8));
    f(ink, x - 26, y - 52, 52, 6);
    f(glow, x - 24, y - 50, 48 * left, 2);
    return;
  }
  // Broken brackets and a green ready pip distinguish armour from recovery.
  for (const d of [-1, 1]) {
    const u = x + d * 39;
    for (let i = -16; i <= 16; i++) {
      const v = u + d * (4 - Math.floor(Math.abs(i) / 3));
      if (!b.unlocked || Math.abs(i) > 10) {
        f(ink, v - 2, y + i, 5, 2);
        f(b.unlocked ? glow : gold, v - 1, y + i, 3, 1);
      }
    }
  }
}
