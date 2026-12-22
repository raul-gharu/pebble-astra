import {
  box,
  brush,
  disk,
  flare,
  gold,
  ink,
  red,
  white,
  type Ctx,
} from "./pixel";
import type { Warden } from "./combat";

// The reactor sits at the simulation origin. Fins, pincers and turbines
// articulate outside the contact area, leaving the open reactor visible.
export function warden(c: Ctx, b: Warden, x: number, y: number, t: number) {
  const f = brush(c);
  const colors = [
    ["#376ab0", "#76e5ff"],
    ["#872365", "#ff7299"],
    ["#ce5e20", "#ffcf51"],
    ["#50718b", "#eaffff"],
    ["#ac3239", "#ff9244"],
    ["#5136a6", "#71fedf"],
  ];
  const [coat, trim] = colors[b.w] as [string, string];
  const led = b.open ? "#46fff1" : red;
  c.save();
  c.translate(x, y);
  if (b.flash > 0) c.filter = "brightness(2.3)";
  const lift = Math.round(Math.sin(t * 0.091) * 3);
  // Water jets and illuminated tail vanes
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    const pulse = 7 + ((t * 3) % 8);
    if (b.w === 0) {
      box(c, 20, -9, 20, 21, coat, trim);
      box(c, 22, 9, 16, 6, ink, trim);
      f(trim, 26, 15, 9, pulse);
      f(white, 28, 15, 5, pulse - 3);
      for (let j = 0; j < 15; j++) {
        f(ink, 21 + j, -12 - j + lift, 3, 13 - j * 0.6);
        f(trim, 22 + j, -11 - j + lift, 2, 10 - j * 0.55);
      }
    }
    if (b.w === 1) {
      for (let k = 0; k < 2; k++)
        for (let j = 12; j < 55; j++) {
          const h = Math.round(Math.sin(((j - 12) / 43) * Math.PI) * 11),
            v = Math.round(-9 + Math.sin(t * 0.09 + j * 0.09) * 8) + k * 9;
          f(ink, j, v - h, 1, 2 * h + 4);
          f(coat, j, v - h + 2, 1, 2 * h);
          f(trim, j, v - h + 2, 1, 4);
          if (j % 12 < 6) f("#ffd47c", j, v + 2, 1, 2);
        }
      for (let j = 0; j < 9; j++) {
        const a = 24 + j * 3,
          v = 9 + Math.sin(t * 0.12 + j * 0.64) * 4 + j;
        disk(c, ink, a, v, 4);
        disk(c, trim, a, v, 2);
      }
    }
    if (b.w === 2) {
      const u = 43 + lift;
      box(c, 12, -14, u - 9, 13, coat, trim);
      f(ink, u - 2, -12, 4, 19);
      disk(c, ink, u, 0, 10);
      disk(c, trim, u, 0, 7);
      disk(c, coat, u, 0, 4);
      for (const dir of [-1, 1])
        for (let i = 0; i < 18; i++) {
          const n = u + dir * (Math.sin(i * 0.17) * 8 + 2);
          f(ink, n - 4, i + 4, 8, 3);
          f(trim, n - 2, i + 5, 4, 2);
        }
    }
    if (b.w === 3) {
      for (let i = 0; i < 5; i++) {
        const u = 22 + i * 4;
        for (let k = 0; k < 10; k++) {
          f(ink, u - k, -18 + i * 5 + k + lift, 15 - k, 3);
          f(trim, u - k, -17 + i * 5 + k + lift, 12 - k, 2);
        }
      }
      box(c, 17, 6, 21, 12, coat, trim);
      for (let j = 0; j < 3; j++) f(white, 19 + j * 6, 17, 3, 5 + (j % 2) * 3);
    }
    if (b.w === 4) {
      box(c, 15, -21, 16, 29, ink, coat);
      for (let j = 0; j < 3; j++) f(trim, 17, -17 + j * 5, 12, 3);
      f("#ff643a", 18, -27 - pulse, 10, pulse + 6);
      f(gold, 21, -24 - pulse, 4, pulse + 2);
      box(c, 20, -6 + lift, 25, 27, coat, trim);
      for (let j = 0; j < 4; j++)
        box(c, 20 + j * 7, 9 + lift, 8, 12, "#533044", gold);
    }
    if (b.w === 5) {
      for (let i = 0; i < 3; i++) {
        const v = lift - 31 + 22 * i;
        for (let j = 0; j < 24; j++) {
          f(ink, 21 + j, v + 14 - j * 0.76, 2, 18 - j * 0.65);
          f(coat, 21 + j, v + 15 - j * 0.76, 2, 15 - j * 0.65);
          f(trim, 21 + j, v + 15 - j * 0.76, 1, 2);
        }
        disk(c, ink, 35, v + 11, 6);
        disk(c, trim, 35, v + 11, 3);
      }
      for (let i = 0; i < 3; i++) {
        const u = i * 2 + t * 0.035;
        disk(c, trim, Math.cos(u) * 51, Math.sin(u) * 31, 2);
      }
    }
    c.restore();
  }
  disk(c, ink, 0, -5, 28, 1.05);
  disk(c, coat, 0, -6, 25, 1.04);
  disk(c, trim, 0, -10, 21, 1.06);
  if (b.w === 1) disk(c, trim, 0, -21, 14, 1.6);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    if (b.w === 5 || b.w === 3)
      for (let i = 0; i < 14; i++) {
        f(ink, 5 + i, -26 - i, 16 - i, 20);
        f(trim, 6 + i, -23 - i, 13 - i, 13);
      }
    if (b.w === 0)
      for (let j = 0; j < 24; j++) {
        f(ink, 15 + j * 0.26, 1 + j, 11 - j * 0.34, 2);
        f(white, 16 + j * 0.26, 1 + j, 8 - j * 0.3, 1);
      }
    for (let j = 0; j < 13; j++) {
      f(ink, 1 + j, -17 - j * 0.35, 1, 9);
      f(led, 3 + j * 0.8, -15 - j * 0.32, 1, 4);
    }
    c.restore();
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const u = side * (18 + j),
        v = -13 + 5 * j;
      f(ink, u - 2, v, 5, 3);
      f(coat, u - 2, v, 4, 1);
      f(j < b.phase ? gold : trim, u - 1, v + 1, 3);
    }
    for (let k = 0; k < 4; k++) {
      const a = (0.2 + k * 0.28) * side;
      disk(c, ink, Math.sin(a) * 25, -4 - Math.cos(a) * 24, 2);
      disk(c, trim, Math.sin(a) * 25, -5 - Math.cos(a) * 24, 1);
    }
    if (b.hp <= 5)
      for (let j = 0; j < 4; j++) {
        const h = (t + j * 6) % 24;
        disk(
          c,
          "#27223d80",
          side * (18 + Math.sin(h * 0.29) * 3),
          -27 - h,
          1 + Math.floor(h / 5),
        );
      }
  }
  f(white, -11, -26, 9, 2);
  for (let i = 0; i < 4 - b.phase; i++) f(gold, -5 + i * 5, -30, 3, 4);
  disk(c, ink, 0, 6, 16);
  disk(c, "#546793", 0, 6, 14);
  for (let j = 0; j < 8; j++) {
    const a = t * 0.037 + (j * Math.PI) / 4;
    disk(c, white, 12 * Math.sin(a), 6 + 12 * Math.cos(a), 1);
  }
  disk(c, ink, 0, 6, 10);
  disk(c, led, 0, 6, 8);
  disk(c, white, -2, 4, 3);
  if (!b.open) for (let j = 0; j < 3; j++) f(ink, -9, j * 6, 19, 3);
  flare(c, 0, 6, b.open ? 32 : 19, led + "88");
  c.restore();
}
