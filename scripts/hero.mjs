// Each pose is drawn around the physical centre. The scarf collar supplies the tail's attachment point.
import { sheet } from "./pixels.mjs";
import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";
import meta from "../src/render/clips.json" with { type: "json" };
const { columns, cell, clips } = meta;
const page = sheet(columns * cell, 12 * cell),
  neck = [];
const ink = "11213f",
  navy = "16345d",
  blue = "235088",
  shine = "4585b2",
  white = "fffef0",
  shade = "c0e5f1",
  shadow = "70afd5",
  red = "e63348",
  wine = "902244",
  pink = "ff7867",
  gold = "ffbe35",
  beak = "f37b28",
  rust = "ad4027";
const { sin, cos, PI, round: R } = Math;
for (const [name, [first, count]] of Object.entries(clips))
  for (let i = 0; i < count; i++) {
    const id = first + i,
      x = (id % columns) * cell + 24,
      y = Math.floor(id / columns) * cell + 24;
    const o = (u, v, w, h, c) => page.oval(x + R(u), y + R(v), R(w), R(h), c);
    const r = (u, v, w, h, c) => page.rect(x + R(u), y + R(v), w, h, c);
    const p = (c, ...pts) =>
      page.poly(c, ...pts.map((v, k) => R(v) + (k % 2 ? y : x)));
    const t = (i * 2 * PI) / count,
      s = sin(t),
      b = cos(t),
      q = i / (count - 1);
    const run = ["walk", "jog", "sprint", "dash"].indexOf(name) + 1;
    const up = name === "look",
      down = name === "crouch",
      coil = name === "coil";
    const swim = name === "swim" || name === "fast",
      glide = name === "slide" || coil,
      tuck = name === "tuck",
      dive = name === "dive",
      low = glide || swim || dive || tuck;
    const hurt = name === "hurt",
      loss = name === "defeat",
      win = name === "victory",
      skid = name === "skid",
      edge = name === "balance",
      wait = name === "wait",
      air = name === "jump" || name === "fall";
    const front = win || loss || hurt || wait;
    const blink =
      (name === "idle" && i === 6) ||
      (wait && i > 8) ||
      hurt ||
      (win && i > 2) ||
      loss;
    function foot(u, v, back = false) {
      o(u, v, 5, 2, rust);
      r(u - 3, v + 2, 7, 1, ink);
      o(u, v - 0.5, 4, 1, back ? beak : gold);
      r(u - 2, v - 1, 4, 1, back ? gold : "ffe381");
    }
    function wing(u, v, dx, dy, back = false) {
      const length = Math.hypot(dx, dy),
        a = -dy / length,
        h = dx / length;
      for (const [w, c] of [
        [3, ink],
        [2, back ? navy : blue],
      ]) {
        p(
          c,
          u + a * w,
          v + h * w,
          u + dx * 0.52 + a * w,
          v + dy * 0.52 + h * w,
          u + dx,
          v + dy,
          u + dx * 0.52 - a * w,
          v + dy * 0.52 - h * w,
          u - a * w,
          v - h * w,
        );
        o(u, v, w, w, c);
      }
      if (!back)
        p(
          shine,
          u - 1,
          v - 2,
          u + 2,
          v - 1,
          u + dx * 0.8,
          v + dy * 0.8,
          u + dx * 0.32,
          v + dy * 0.32 - 1,
        );
    }
    // Paired swept feathers, cheek mask, brow and two-tone bill.
    function head(u, v, small = false) {
      const rad = small ? 8 : 10;
      o(u, v, rad, rad - 1, ink);
      o(u, v - 1, rad - 1, rad - 3, blue);
      p(
        ink,
        u + 3,
        v - rad + 3,
        u - 6,
        v - rad - 1,
        u - 4,
        v - rad + 2,
        u - rad - 2,
        v - rad + 1,
        u - 6,
        v - 3,
      );
      p(
        shine,
        u + 3,
        v - rad + 4,
        u - 4,
        v - rad,
        u - 2,
        v - rad + 3,
        u - rad + 1,
        v - rad + 2,
        u - 4,
        v - 4,
      );
      o(u + (front ? 0 : 2), v + 1, rad - 2, rad - 3, shade);
      o(u + (front ? 0 : 3), v, rad - 3, rad - 4, white);
      if (front) o(u - 3, v, 4, 5, white);
      // Twin sea-blue feathers, warm cheek and an ice-blue iris.
      r(u - 5, v - rad + 3, 4, 1, "63c6eb");
      r(u - 2, v - rad + 4, 2, 1, "89e9ff");
      const eyes = front ? [-4, 4] : [small ? 3 : 4];
      for (const k of eyes) {
        if (blink || (glide && i < 3)) {
          r(u + k - 2, v, 5, 1, ink);
          r(u + k - 1, v + (win ? -1 : 1), 3, 1, ink);
        } else {
          const ey = v + (up ? -2 : down ? 1 : 0);
          o(u + k, ey, 2, 3, ink);
          r(u + k - 1, ey + 1, 3, 1, "28639a");
          r(u + k, ey + 2, 2, 1, "65d9ef");
          r(u + k - 1, ey - 2, 2, 2, white);
          r(u + k + 1, ey, 1, 1, white);
          if (run >= 2 || dive || skid || edge)
            p(
              navy,
              u + k - 4,
              v - 5,
              u + k + 2,
              v - 3,
              u + k + 1,
              v - 2,
              u + k - 3,
              v - 3,
            );
        }
      }
      const z = u + (front ? 0 : rad - 1),
        j = v + (front ? 4 : up ? -1 : 2);
      p(rust, z - 4, j, z, j - 2, z + 5, j, z + 1, j + 3, z - 3, j + 2);
      p(gold, z - 4, j, z, j - 2, z + 5, j, z, j + 1);
      r(z - 1, j - 1, 3, 1, "ffe990");
      if (wait || win || hurt || edge || name === "jump")
        o(z, j + 1, 2, 1, wine);
      if (!front) {
        r(u - 3, v + 2, 4, 2, "ffb799");
        r(u - 4, v + 3, 2, 1, "ff8974");
      } else
        for (const side of [-1, 1]) r(u + side * 6 - 1, v + 3, 3, 1, "ff9885");
    }
    if (low) {
      const lift = tuck ? R(5 * (1 - q)) : 0,
        stroke = coil
          ? R(2 * s)
          : swim
            ? R(3 * s)
            : glide || dive
              ? R(2 * b)
              : 0;
      const hy = -3 - lift + R((dive ? 2 * q : 0) + s),
        hx = 9 - lift + (coil ? R(b) : 0);
      foot(-14, stroke - 1, true);
      o(-3, 0, 14, 7, ink);
      o(-3, -1, 13, 5, blue);
      o(-1, 3, 12, 4, shade);
      o(1, 3, 10, 3, white);
      wing(4, 0, swim ? R(11 * b) : -12, swim ? -9 - 3 * b : -5, true);
      head(hx, hy, true);
      p(
        wine,
        hx - 7,
        hy - 4,
        hx - 4,
        hy - 2,
        hx - 3,
        hy + 7,
        hx - 6,
        hy + 9,
        hx - 9,
        hy + 2,
      );
      p(
        red,
        hx - 6,
        hy - 3,
        hx - 4,
        hy - 2,
        hx - 4,
        hy + 7,
        hx - 6,
        hy + 6,
        hx - 8,
        hy + 1,
      );
      r(hx - 7, hy, 2, 3, pink);
      neck.push([hx - 7, hy]);
      wing(
        -2,
        0,
        swim ? R(13 * b) : -13,
        swim ? R(9 * s) + 5 : -3 - lift + R(2 * s),
      );
    } else {
      const lean = up
        ? -2 + R(s)
        : down
          ? 2 + R(s)
          : run
            ? R(run * 1.5)
            : skid
              ? -5
              : edge
                ? 5
                : air
                  ? name === "jump"
                    ? 2
                    : 4
                  : hurt
                    ? -3
                    : 0;
      const bob = down
        ? 4 + R(b)
        : run
          ? -R(Math.abs(s) * 2)
          : name === "land"
            ? [1, 0, -1, -2][i]
            : wait
              ? R(b * 1.4)
              : loss
                ? R(q * 1.4)
                : win
                  ? -R(2 * Math.abs(s))
                  : R(b);
      const hx = lean + (edge ? R(2 * s) : 0),
        hy = -8 + bob + (air ? R(q * 2) : 0);
      const reach = run
        ? R((4 + run * 1.2) * s)
        : edge
          ? 6
          : skid
            ? 8
            : air
              ? 6
              : 5;
      const offset = air ? R(2 * s) : 0;
      if (run) p(navy, -4, 2, 2, 4, -reach + 3, 11, -reach - 2, 10);
      foot(-reach, run ? 10 - R(4 * Math.max(0, b)) : 10 + offset, true);
      if (!front)
        wing(
          6,
          -1,
          run ? R(9 - 6 * s) : 6,
          air ? -6 : run ? -3 + R(5 * s) : 6,
          true,
        );
      o(0, 1 + bob, 10, 10, ink);
      o(0, bob, 9, 9, navy);
      o(-2, bob, 7, 8, blue);
      o(front ? 0 : 3, 3 + bob, 7, 7, shadow);
      o(front ? 0 : 3, 2 + bob, 7, 7, shade);
      o(front ? 0 : 4, 2 + bob, 6, 7, white);
      if (run) p(navy, -1, 4, 4, 3, reach + 2, 10, reach - 2, 11);
      foot(reach, run ? 10 - R(5 * Math.max(0, -b)) : 10 - offset);
      head(hx, hy + (up ? -1 : 0));
      const u = R(lean / 2),
        v = -2 + bob;
      p(
        wine,
        u - 10,
        v - 3,
        u,
        v - 1,
        u + 10,
        v - 2,
        u + 9,
        v + 2,
        u + 1,
        v + 4,
        u - 9,
        v + 2,
      );
      p(
        red,
        u - 9,
        v - 3,
        u,
        v - 1,
        u + 10,
        v - 2,
        u + 8,
        v + 1,
        u,
        v + 2,
        u - 9,
        v + 1,
      );
      r(u - 5, v - 1, 7, 1, pink);
      o(u - 8, v, 3, 2, red);
      r(u - 9, v - 1, 3, 1, pink);
      r(u - 5, v + 1, 2, 2, "ffbd34");
      r(u - 5, v + 1, 1, 1, "fff7a0");
      neck.push([u - 8, v]);
      if (front)
        for (const d of [-1, 1])
          wing(
            d * 8,
            v + 3,
            d * (10 + R(s * 2)),
            win
              ? -10 + R(4 * b)
              : loss
                ? R(-10 + 17 * q)
                : wait
                  ? R(5 * s)
                  : -6,
          );
      else
        wing(
          u - 6,
          v + 3,
          air
            ? -11
            : skid
              ? -12
              : edge
                ? -11
                : run
                  ? -R(5 + run + 6 * s)
                  : -4 + R(2 * s),
          edge
            ? R(s * 8)
            : skid
              ? -5 + R(3 * s)
              : air
                ? R((name === "jump" ? -1 : 1) * 9 * b)
                : run
                  ? R(7 - 2 * run - 5 * s)
                  : 9,
        );
    }
  }
writeFileSync("src/render/poses.png", PNG.sync.write(page.png));
writeFileSync(
  "src/render/collars.json",
  "[\n" +
    neck.map((pair) => "  [" + pair.join(", ") + "]").join(",\n") +
    "\n]\n",
);
