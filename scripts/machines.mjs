// The 22 x 18 mechanical chassis sits at the centre of each cell.
// Separate frames compress the spring, open the scoop and unfold the turbine.
import { sheet } from "./pixels.mjs";
const art = sheet(48 * 20, 48 * 3);
const ink = "172345",
  steel = "40527c",
  glint = "a7e0f7",
  gold = "ffc653",
  hot = "f84059",
  cold = "6efff0",
  white = "fff9e6";
for (let row = 0; row < 3; row++)
  for (let f = 0; f < 20; f++) {
    const x = 24 + 48 * f,
      y = 24 + 48 * row;
    const r = (u, v, w, h, c) => art.rect(x + u, y + v, w, h, c),
      o = (u, v, w, h, c) => art.oval(x + u, y + v, w, h, c);
    const p = (c, ...pts) =>
      art.poly(c, ...pts.map((n, j) => n + (j % 2 ? y : x)));
    const i = f % 4,
      phase = Math.floor(f / 4),
      warn = phase === 1,
      attack = phase === 2,
      tired = phase === 3;
    const [paint, shadow, light] = [
      ["f47c35", "aa3245", "ffda78"],
      ["aa59e4", "63359c", "f6baff"],
      ["17c7c0", "106e93", "a0fff4"],
    ][row];
    if (phase === 4) {
      for (let n = 0; n < 7; n++) {
        const a = (n * Math.PI * 2) / 7,
          u = Math.round(Math.cos(a) * (5 + i * 5)),
          v = Math.round(Math.sin(a) * (4 + i * 4) + i - 3);
        if (n % 2) {
          o(u, v, 4 - i, 4 - i, ink);
          o(u, v, 3 - i, 3 - i, paint);
          r(u, v, 1, 1, white);
        } else {
          r(u - 1, v - 4 + i, 2, 8 - 2 * i, gold);
          r(u - 3 + i, v - 1, 7 - 2 * i, 2, white);
        }
      }
      continue;
    }
    const bob = [0, -1, 0, 1][i];
    let h = (warn ? 1 : tired ? 2 : bob) - 2;
    if (row === 0) {
      const push = attack ? 4 : warn ? 2 : 0;
      r(-12, 3, 25, 9, ink);
      r(-10, 4, 21, 6, steel);
      for (let n = 0; n < 4; n++) {
        o(-8 + 5 * n, 7, 2, 2, ink);
        r(-8 + 5 * n, 6, 1, 2, glint);
        r(-11 + n * 5 + i, 10, 3, 1, glint);
      }
      const u = -15 - push;
      p(
        ink,
        u - 3,
        11,
        u - 2,
        2,
        u + 3,
        -5,
        u + 6,
        -4,
        u + 6,
        6,
        u + 12,
        9,
        u + 10,
        12,
      );
      p(steel, u - 2, 10, u - 1, 3, u + 4, -3, u + 4, 7, u + 8, 10);
      p(glint, u - 2, 10, u - 1, 3, u + 3, -2, u, 6, u, 10);
      r(u - 3, 9, 12, 2, gold);
      r(u - 1, 6, 5, 2, white);
      r(8, -11, 5, 12, ink);
      r(9, -10, 3, 5, steel);
      r(8, -12, 6, 2, glint);
      if (!tired) {
        o(10 + i, -14 - i * 2, 2, 2, glint);
        r(10 + i, -15 - i * 2, 2, 1, white);
      }
    } else if (row === 1) {
      h = warn ? 2 : attack ? -7 + bob : tired ? 0 : -4 + bob * 2;
      for (let k = 0; k < 3; k++) {
        const v = Math.round(h + 5 + ((5 - h) * k) / 3);
        p(ink, -6, v + 1, 6, v - 1, 6, v + 2, -6, v + 4);
        r(-4, v + 1, 8, 1, gold);
      }
      r(-10, 9, 20, 4, ink);
      r(-8, 10, 16, 2, light);
      r(-4, 9, 8, 2, paint);
      for (const d of [-1, 1]) {
        p(ink, 2 * d, h - 6, 4 * d, h - 6, 7 * d, h - 12, 5 * d, h - 12);
        o(6 * d, h - 12, 3, 3, ink);
        o(6 * d, h - 12, 2, 2, warn ? hot : light);
        o(12 * d, h + 4, 3, 4, ink);
        o(12 * d, h + 4, 2, 3, shadow);
      }
    } else {
      const d = attack ? 4 : 0;
      p(ink, -4, h - 3, 2, h - 13, 8, h - 11, 7, h - 4);
      p(paint, -1, h - 4, 2, h - 11, 6, h - 10, 5, h - 4);
      p(
        ink,
        7,
        h - 4,
        18 + d,
        h - 10 + bob,
        17 + d,
        h,
        18 + d,
        h + 11 + bob,
        7,
        h + 5,
      );
      p(
        shadow,
        9,
        h - 2,
        16 + d,
        h - 7 + bob,
        15 + d,
        h,
        16 + d,
        h + 7 + bob,
        9,
        h + 3,
      );
      r(11, h - 5, 3, 11, glint);
      if (attack)
        for (let n = 0; n < 3; n++) r(16 + i, h - 3 + n * 3, 4, 1, cold);
    }
    o(0, h, 12, 8, ink);
    o(0, h, 11, 7, shadow);
    o(-1, h - 1, 10, 6, paint);
    p(light, -9, h - 3, -5, h - 7, 4, h - 7, 7, h - 4, 1, h - 5);
    r(-11, h - 4, 17, 9, ink);
    r(-9, h - 3, 13, 2, steel);
    if (tired) {
      r(-9, h + 1, 5, 1, glint);
      r(-2, h + 1, 4, 1, glint);
    } else
      for (const a of [-8, -2]) {
        r(a, h - 1, 3, 4, attack ? hot : warn ? gold : cold);
        r(a, h, 1, 1, white);
        if (attack || warn) r(a + (a === -8 ? 2 : 0), h - 1, 2, 1, ink);
      }
    o(8, h + 1, 4, 4, ink);
    o(8, h + 1, 3, 3, steel);
    o(8, h + 1, 1, 1, glint);
    if (row === 2) {
      p(ink, 2, h + 2, 11, h + 7 + bob, 6, h + 13 + bob, -3, h + 6);
      p(paint, 2, h + 4, 9, h + 7 + bob, 6, h + 10 + bob, 0, h + 6);
      if (!attack) {
        o(-14 - i, h - 3 - i, 2, 2, glint);
        r(-15 - i, h - 4 - i, 1, 1, white);
      }
    }
    if (warn || attack) {
      r(2, h - 7, 4, 2, hot);
      r(3, h - 8, 2, 1, white);
    }
  }
art.save("characters/robots");
