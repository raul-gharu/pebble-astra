// Compact development poses. Feet share the bottom of the circular body.
import { sheet } from "./pixels.mjs";
import { writeFileSync } from "node:fs";
import { PNG } from "pngjs";
const { png, poly, rect, oval } = sheet(48 * 10, 48);
const ink = "132a4d",
  blue = "224e7d",
  light = "407eae",
  orange = "f68928",
  yellow = "ffc553",
  red = "ed3449",
  dark = "982644",
  white = "fffbe9";
for (let i = 0; i < 10; i++) {
  const x = i * 48 + 24;
  const o = (a, b, w, h, c) => oval(x + a, 24 + b, w, h, c);
  const r = (a, b, w, h, c) => rect(x + a, 24 + b, w, h, c);
  const p = (c, ...pts) => poly(c, ...pts.map((v, j) => v + (j % 2 ? 24 : x)));
  const step = [0, -5, 0, 5, 0, 0, 0, 0, 0, 0][i];
  const low = i === 6 || i === 7 || i === 8;
  if (low) {
    o(-12, 2, 5, 2, orange);
    o(-2, 0, 14, 7, ink);
    o(-2, 0, 12, 6, blue);
    o(1, 3, 12, 4, white);
    o(8, -1, 8, 7, ink);
    o(10, 0, 5, 5, white);
    r(11, -2, 2, 4, ink);
    r(14, 1, 5, 2, orange);
    r(14, 0, 4, 1, yellow);
    p(dark, 2, -4, -8, -6, -17, -5, -22, -10, -14, -9, -6, -10, 2, -8);
    p(red, 2, -5, -10, -7, -16, -6, -21, -10, -10, -9, 1, -9);
    r(1, -7, 3, 11, red);
    o(-3, 0, 7, 3, ink);
    r(-8, -2, 7, 1, light);
    if (i === 8) p(blue, -1, 0, -17, 9, -10, 0);
    continue;
  }
  for (const side of [-1, 1]) {
    const dx = side * (5 + step);
    const y = side * step < 0 ? 9 : 11;
    o(dx, y, 5, 2, ink);
    o(dx + 1, y - 1, 4, 2, orange);
    r(dx + 1, y - 2, 3, 1, yellow);
  }
  o(0, 0, 10, 11, ink);
  o(0, 0, 9, 10, blue);
  o(3, 2, 6, 8, white);
  o(1, -8, 10, 9, ink);
  o(1, -8, 9, 8, blue);
  o(4, -7, 6, 7, white);
  p(ink, -7, -12, -6, -19, 1, -15, 6, -18, 5, -14);
  r(-5, -14, 5, 2, light);
  r(6, -10, 2, 5, ink);
  r(6, -10, 1, 1, white);
  p(orange, 8, -7, 14, -6, 15, -5, 9, -3);
  r(9, -7, 4, 1, yellow);
  const tail = i === 0 ? 2 : -5 + (i % 3);
  p(
    dark,
    -6,
    -4,
    -14,
    tail - 1,
    -22,
    tail - 4,
    -20,
    tail + 1,
    -15,
    tail + 4,
    -5,
    0,
  );
  p(
    red,
    -7,
    -5,
    -14,
    tail - 3,
    -22,
    tail - 5,
    -19,
    tail,
    -15,
    tail + 2,
    -5,
    -1,
  );
  r(-9, -4, 19, 4, dark);
  r(-9, -5, 19, 3, red);
  r(-5, -5, 11, 1, "ff7959");
  const flap = i === 5 ? -7 : i === 4 ? -3 : 5;
  p(ink, -3, 0, -7, -3, -15, flap, -14, flap + 2, -10, flap + 2, -3, 3);
  r(-9, 0, 4, 2, blue);
  if (i === 9) r(5, -8, 4, 2, ink);
}
writeFileSync("src/render/poses.png", PNG.sync.write(png));
