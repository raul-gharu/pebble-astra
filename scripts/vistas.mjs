import { sheet, rand } from "./pixels.mjs";
const a = sheet(192 * 7, 160);
const night = "16345b",
  blue = "2363a0",
  dark = "174773",
  mid = "3787bd",
  aqua = "43cddd",
  light = "86ebf3",
  frost = "d0fcff",
  snow = "fffef4",
  yellow = "ffbb43";
for (let i = 0; i < 7; i++) {
  const x = i * 192;
  const r = (u, v, w, h, c) => a.rect(x + u, v, w, h, c);
  const o = (u, v, w, h, c) => a.oval(x + u, v, w, h, c);
  const p = (c, ...args) =>
    a.poly(c, ...args.map((n, j) => (j % 2 ? n : x + n)));
  function spire(u, y, w, h) {
    p(blue, u, y, u + w, y + h, u - w, y + h);
    p(mid, u, y, u + 2, y + h, u - w, y + h);
    p(light, u, y, u - 3, y + h * 0.7, u - w * 0.7, y + h * 0.86);
    p(
      frost,
      u,
      y,
      u + 3,
      y + h * 0.25,
      u - 2,
      y + h * 0.5,
      u - w * 0.45,
      y + h * 0.45,
    );
    p(snow, u, y - 1, u + 1, y + h * 0.2, u - w * 0.34, y + h * 0.33);
  }
  if (i === 0) {
    for (let j = 0; j < 9; j++) spire(20 + j * 18, 64 + rand(58), 18, 126);
    o(90, 153, 90, 22, blue);
    o(90, 142, 90, 16, light);
    o(90, 139, 90, 14, snow);
    for (let j = 0; j < 6; j++) {
      const u = 36 + j * 21;
      const v = 118 + rand(13);
      o(u, v + 7, 7, 10, night);
      o(u + 2, v + 9, 5, 7, frost);
      o(u + 1, v, 6, 6, night);
      o(u + 3, v, 4, 4, snow);
      r(u + 4, v - 1, 2, 2, night);
      r(u + 6, v + 1, 4, 2, yellow);
      r(u - 4, v + 16, 13, 2, yellow);
    }
  } else if (i === 1) {
    for (let j = 0; j < 7; j++) spire(30 + j * 21, 12 + rand(46), 26, 152);
    r(42, 68, 108, 92, dark);
    o(96, 66, 58, 8, frost);
    for (let j = 0; j < 13; j++) {
      const u = 54 + j * 6;
      r(u, 66 + rand(4), 6, 96, [aqua, light, frost, mid][rand(4)]);
      r(u + 3, 72 + rand(15), 1, 56, snow);
    }
    for (let j = 0; j < 8; j++) o(59 + j * 11, 150 + rand(8), 13, 9, light);
  } else if (i === 2) {
    for (let j = 0; j < 10; j++) {
      const u = 20 + j * 16,
        dx = (j - 5) * 7,
        v = 22 + rand(90);
      p(
        "324995",
        u - 14,
        160,
        u + dx - 12,
        v + 21,
        u + dx,
        v,
        u + dx + 11,
        v + 19,
        u + 15,
        160,
      );
      p("048fbb", u - 10, 160, u + dx - 10, v + 20, u + dx, v + 28, u, 160);
      p(
        aqua,
        u + dx - 11,
        v + 20,
        u + dx,
        v,
        u + dx + 9,
        v + 19,
        u + dx,
        v + 28,
      );
      p(frost, u + dx - 11, v + 20, u + dx, v, u + dx - 3, v + 21);
      p(light, u + dx - 10, v + 21, u + dx - 8, v + 22, u - 5, 140);
    }
  } else if (i === 3) {
    for (let j = 0; j < 5; j++) spire(32 + j * 32, 7 + rand(68), 30, 158);
    for (let j = 0; j < 27; j++)
      o(18 + j * 6, 132 + rand(23), 11, 9, [frost, mid, light][rand(3)]);
  } else if (i === 4) {
    for (const u of [52, 78]) r(u, 29, 6, 131, night);
    for (let j = 0; j < 6; j++) {
      const y = 36 + j * 21;
      p(blue, 58, y, 59, y, 80, y + 18, 77, y + 18);
      p(blue, 77, y, 81, y, 59, y + 18, 56, y + 18);
    }
    p(night, 28, 52, 151, 11, 162, 20, 28, 66);
    p(yellow, 28, 53, 151, 13, 154, 16, 28, 57);
    for (let j = 0; j < 8; j++) r(37 + j * 14, 54 - 5 * j, 6, 5, mid);
    r(148, 18, 2, 66, night);
    r(124, 83, 50, 23, night);
    r(126, 85, 46, 18, "b24c43");
    for (let j = 0; j < 6; j++) r(130 + j * 7, 86, 3, 16, "ff9355");
    r(123, 81, 50, 4, frost);
    r(46, 58, 47, 26, night);
    r(48, 61, 42, 15, yellow);
    r(49, 62, 18, 12, blue);
    r(70, 62, 18, 12, blue);
    for (let j = 0; j < 7; j++) {
      const h = 8 + rand(25);
      r(14 + j * 24, 160 - h, 22, h, night);
      r(14 + j * 24, 160 - h, 22, 3, blue);
    }
  } else if (i === 5) {
    for (let j = 0; j < 7; j++) {
      const u = 10 + j * 25;
      const v = 24 + Math.round((j - 3) ** 2 * 4);
      r(u, v, 23, 20, dark);
      r(u, v, 20, 16, mid);
      r(u, v, 18, 3, light);
    }
    for (const u of [17, 139]) {
      r(u, 70, 36, 90, night);
      r(u, 70, 26, 90, blue);
      r(u + 3, 70, 6, 90, mid);
      for (let j = 0; j < 5; j++) {
        r(u, 74 + j * 16, 36, 2, dark);
        r(u + 5, 76 + j * 16, 18, 2, aqua);
      }
      r(u - 7, 62, 50, 10, dark);
      r(u - 5, 62, 45, 4, aqua);
    }
  } else {
    for (let j = 0; j <= 174; j++) {
      const dx = j - 87,
        top = 102 - Math.sqrt(87 ** 2 - dx ** 2),
        bottom = Math.abs(dx) < 55 ? 104 - Math.sqrt(55 ** 2 - dx ** 2) : 160;
      r(j + 8, top, 1, bottom - top, mid);
      r(j + 8, top, 1, 10 + rand(6), light);
      r(j + 8, top, 1, 6 + rand(3), frost);
      if (j % 17 === 4) r(j + 8, bottom - 1, 2, rand(14) + 5, aqua);
    }
  }
}
a.save("backgrounds/vistas");
