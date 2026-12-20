// Local pixel work. Anchor for every frame is column 64, row 68.
import { sheet } from "./pixels.mjs";
const art = sheet(128 * 16, 96);
const ink = "141934",
  dark = "2a3059",
  steel = "5b6393",
  ice = "92ccee",
  white = "fffcec",
  gold = "ffd758",
  orange = "ec7933",
  rose = "fe385a",
  red = "ae244f",
  purple = "7f3dd4",
  lilac = "c876ff",
  fur = "8b9ab4",
  pearl = "d7e4ef",
  mint = "52ffdf";
for (let i = 0; i < 16; i++) {
  const x = 128 * i + 64;
  const r = (u, v, w, h, c) => art.rect(x + u, 68 + v, w, h, c);
  const p = (c, ...pts) =>
    art.poly(c, ...pts.map((n, j) => n + (j % 2 ? 68 : x)));
  const o = (u, v, w, h, c) => art.oval(x + u, 68 + v, w, h, c);
  if (i < 3 || i >= 12) {
    // Tail fin, pressure vessel, captain's jacket, lapels and flippers.
    p(ink, 19, -4, 35, -34, 43, -34, 40, 7);
    p(orange, 23, -4, 36, -31, 41, -31, 37, 1);
    r(28, -14, 15, 24, ink);
    r(31, -11, 10, 17, steel);
    r(32, -10, 8, 4, ice);
    for (let j = 0; j < 3; j++) r(34, -5 + 4 * j, 8, 2, dark);
    o(0, -19, 22, 18, ink);
    o(0, -20, 20, 16, purple);
    o(-2, -20, 15, 16, lilac);
    p(ink, -12, -29, 8, -31, -3, -12);
    p(white, -10, -29, 6, -29, -3, -15);
    p("49288d", -16, -30, -10, -32, -3, -12, -16, -24, -12, -25);
    p("49288d", 11, -32, 16, -28, 11, -25, 16, -24, -1, -12);
    r(-5, -26, 5, 6, gold);
    for (const d of [-1, 1]) {
      const lift =
        i === 12 && d < 0
          ? 11
          : i === 13
            ? 4
            : i === 14
              ? 7
              : i === 15
                ? 14
                : 0;
      if (lift)
        p(
          purple,
          d * 11,
          -17,
          d * 22,
          -19 - lift,
          d * 16,
          -26 - lift,
          d * 9,
          -22,
        );
      o(d * 19, -20 - lift, 8, 6, ink);
      o(d * 19, -21 - lift, 6, 4, fur);
      r(d * 19 - 3, -23 - lift, 5, 1, pearl);
    }
    // Seal muzzle, brows, whiskers and peaked cap.
    o(-3, -41, 17, 15, ink);
    o(-3, -41, 15, 13, fur);
    o(-7, -41, 11, 12, "b6c5d9");
    for (const u of [-13, -3]) {
      o(u, -42, 4, 5, white);
      if (i === 2 || i === 15) {
        r(u - 4, -43, 8, 2, ink);
        r(u - 2, -44, 3, 1, ink);
      } else {
        r(u - 2, -44, 3, 6, ink);
        r(u - 2, -44, 1, 2, white);
      }
    }
    p(ink, -18, -50, -16, -51, -9, -47, -9, -45, -17, -47);
    p(ink, -7, -47, 4, -51, 6, -49, -6, -44);
    o(-8, -32, 6, i >= 12 ? 6 : 4, ink);
    if (i !== 0) o(-8, -31, 4, 2, rose);
    for (const u of [-13, -5]) {
      o(u, -36, 6, 4, white);
      r(u - 2, -36, 1, 1, steel);
      r(u + 1, -35, 1, 1, steel);
    }
    o(-10, -39, 4, 2, ink);
    r(-12, -40, 3, 1, steel);
    for (let j = 0; j < 3; j++) {
      r(-23, -38 + j * 3, 8 - j, 1, ink);
      r(1, -38 + j * 3, 9 - j, 1, ink);
    }
    p(ink, -20, -56, -13, -63, 9, -65, 15, -59, 10, -51, -15, -51);
    p(purple, -18, -56, -11, -61, 8, -63, 12, -59, 8, -53, -15, -53);
    r(-16, -55, 25, 3, gold);
    r(-22, -53, 20, 3, ink);
    o(-5, -58, 4, 4, ink);
    o(-5, -58, 3, 3, gold);
    r(-6, -59, 3, 2, white);
    if (i === 14 || i === 15) {
      for (const d of [-1, 1]) {
        o(d * 16, -37, 3, 2, rose);
        r(d * 17, -36, 3, 1, white);
      }
    }
    // Cigar, drawn relative to the mouth. Keep the ember clear of the flippers.
    const drop = i === 2 || i === 15 ? 6 : i === 12 ? -2 : i === 14 ? 4 : 2;
    const warm = i === 12 || i === 1;
    for (let k = 0; k < 20; k++) {
      const u = -10 - k,
        v = -31 + Math.round((drop * k) / 19);
      const band = k >= 6 && k <= 8;
      r(u, v - 2, 1, 6, ink);
      if (!k || k === 19) continue;
      r(u, v - 1, 1, 4, band ? "af592d" : "6c2e26");
      r(u, v - 1, 1, 3, band ? "ffb429" : "a94c28");
      r(u, v - 1, 1, 1, band ? "fff390" : "ec9050");
      if (k === 16) r(u, v - 1, 1, 4, steel);
      if (k >= 17) {
        r(u, v - 1, 1, 4, rose);
        r(u, v - 1, 1, 2, warm ? white : gold);
      }
    }
    // Riveted hull with two lift nozzles.
    for (const d of [-1, 1]) {
      r(d * 20 - 8, 7, 16, 13, ink);
      r(d * 20 - 6, 11, 12, 6, steel);
      r(d * 20 - 5, 18, 10, 2, mint);
    }
    p(ink, -38, -15, 31, -15, 39, -5, 34, 11, 19, 16, -23, 16, -38, 6);
    p(steel, -35, -12, 30, -12, 36, -5, 32, 9, 16, 13, -20, 13, -35, 4);
    r(-34, -12, 63, 4, ice);
    r(-32, -8, 64, 3, dark);
    for (const d of [-1, 1]) {
      const u = d * 24;
      r(u - 7, -6, 14, 14, ink);
      r(u - 6, -5, 12, 10, orange);
      r(u - 5, -4, 10, 3, gold);
      r(u - 4, 0, 8, 3, dark);
      r(u - 2, 0, 4, 2, i === 1 ? rose : mint);
    }
    for (const [size, c] of [
      [17, ink],
      [14, steel],
      [12, dark],
      [9, ink],
      [6, i === 2 ? red : purple],
      [3, lilac],
    ])
      o(0, 0, size, size, c);
    for (const d of [-1, 1]) {
      r(d * 12 - 1, -1, 3, 3, white);
      r(-1, d * 12 - 1, 3, 3, white);
    }
    if (i >= 12) {
      for (const d of [-1, 1]) {
        r(
          24 * d - 6,
          -6,
          12,
          4,
          i === 12 ? gold : i === 13 ? rose : i === 14 ? mint : steel,
        );
        if (i === 15)
          p(
            ink,
            16 * d,
            -14,
            21 * d,
            -6,
            20 * d,
            2,
            28 * d,
            9,
            18 * d,
            3,
            19 * d,
            -5,
          );
      }
      if (i === 12) p(orange, -30, -17, -43, -32, -38, -33, -27, -17);
      if (i === 13)
        for (let k = 0; k < 3; k++) r(38, -4 + k * 4, 12 - 3 * k, 2, gold);
    }
  } else if (i === 3) {
    for (const [rad, c] of [
      [19, ink],
      [17, mint],
      [15, "087699"],
      [13, ink],
    ])
      o(0, 0, rad, rad, c);
    p(mint, -10, -4, -6, -9, 6, -9, 11, -4, 0, 12);
    p(white, -10, -4, -6, -9, 6, -9, 10, -4);
    p("14c6ba", -9, -4, -4, -4, 0, 10);
    p("c6fff8", -4, -4, 4, -4, 0, 10);
  } else if (i === 4 || i === 5) {
    p(ink, -24, 0, 3, -13, 10, -13, 10, 14, 2, 14);
    p(steel, -20, 0, 6, -11, 8, 11);
    p(ice, -18, 0, 6, -10, 7, -2);
    for (let n = 0; n < 3; n++) {
      const u = -14 + n * 7;
      const v = n * 3 + 3;
      p(i === 4 ? white : gold, u, -v, u + 4, -v - 1, u + 9, v, u + 5, v);
    }
    r(6, -13, 7, 27, ink);
    r(7, -11, 4, 23, orange);
    r(8, -9, 3, 5, gold);
  } else if (i === 6) {
    o(0, 0, 9, 9, ink);
    o(0, 0, 8, 8, ice);
    o(-1, -2, 7, 6, white);
    r(-5, -5, 4, 2, "abefff");
    r(3, 0, 3, 3, "d0f9ff");
  } else if (i === 7) {
    for (let n = -14; n <= 14; n += 7) r(n - 2, -17, 5, 34, ink);
    for (let n = -14; n <= 14; n += 7) r(-17, n - 2, 34, 5, ink);
    for (const [rad, c] of [
      [15, ink],
      [13, orange],
      [10, gold],
      [8, red],
      [5, ink],
      [2, white],
    ])
      o(0, 0, rad, rad, c);
  } else if (i === 8) {
    p(ink, -13, 11, -9, -4, -4, 0, 0, -16, 5, -2, 13, -10, 10, 11);
    p(rose, -11, 9, -8, 0, -4, 4, 0, -12, 5, 2, 11, -6, 8, 9);
    p(gold, -6, 9, 0, -4, 6, 9);
  } else if (i === 9) {
    p(white, 0, -18, 3, -4, 15, 0, 3, 3, 0, 17, -3, 3, -15, 0, -3, -4);
    o(0, 0, 4, 4, gold);
  } else if (i === 10) {
    // Pebble raises both flippers.
    for (const d of [-1, 1]) {
      o(d * 6, 10, 6, 3, ink);
      o(d * 6, 10, 5, 2, orange);
      p(ink, d * 6, 4, d * 20, -9, d * 18, -13, d * 8, -6);
      p("245282", d * 7, 2, d * 18, -9, d * 17, -11, d * 8, -4);
    }
    o(0, 0, 11, 12, ink);
    o(0, 1, 8, 9, white);
    o(0, -10, 11, 10, ink);
    o(0, -9, 9, 8, white);
    for (const d of [-1, 1]) {
      r(d * 4 - 2, -12, 4, 2, ink);
      r(d * 4 - 1, -13, 2, 1, ink);
    }
    o(0, -7, 5, 2, orange);
    r(-3, -8, 7, 2, gold);
    r(-10, -4, 20, 4, red);
    r(-10, -4, 20, 2, rose);
    p(rose, 7, -4, 21, 1, 19, 5, 7, -1);
  } else {
    o(0, 0, 7, 7, ink);
    o(0, 0, 5, 5, gold);
    r(-1, -4, 2, 5, ink);
    r(-1, 2, 2, 2, ink);
  }
}
art.save("characters/blubber");
