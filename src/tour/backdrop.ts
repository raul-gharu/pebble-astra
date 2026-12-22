import { atmosphere, middle, pavement } from "./landmarks";
import { brush, canvas, flare, type Asset, type Ctx } from "./pixel.ts";
import { region } from "./atlas.ts";
import type { Course } from "./course.ts";
import { floor } from "../levels/frostfall-coast/geometry.ts";
import { clamp } from "../physics/math.ts";

export function backcloth(map: Course, asset: Asset) {
  const { w, id } = map;
  const [sky, horizon, , near, lite, mid, dark] = region(id).colors;
  const skybox = canvas(512, 290);
  const skyFill = brush(skybox),
    g = skybox.createLinearGradient(0, 0, 0, 255);
  g.addColorStop(0, sky);
  g.addColorStop(0.62, horizon);
  g.addColorStop(1, near);
  skybox.fillStyle = g;
  skybox.fillRect(0, 0, 512, 290);
  if (w === 0) {
    skybox.drawImage(asset("sky"), 0, 0, 512, 290);
  } else
    for (let i = 0; i < 130; i++)
      skyFill(lite + "84", (i * 113) % 512, (i * i * 7) % 154, 1 + (i % 2));
  const tiles = w ? [middle(w, 0), middle(w, 1)] : [];
  const backdrop = canvas(640, 320);
  backdrop.drawImage(
    asset("worlds"),
    (w % 2) * 576 + 3,
    (w >> 1) * 288 + 3,
    570,
    282,
    0,
    0,
    640,
    320,
  );
  return (c: Ctx, cx: number, cy: number, t: number) => {
    const f = brush(c);
    c.drawImage(skybox.canvas, 0, 0);
    for (let d = w ? -1 : 0; d < 2; d++) {
      const offset =
        Math.round(cx * (d < 0 ? 0.057 : d ? 0.29 : 0.14)) +
        (d === 0 ? Math.floor(t / 19) : 0);
      const y = -Math.round(clamp((cy + 140) * 0.09, -19, 26));
      const width = w === 0 ? 448 : 640;
      const layer =
        w === 0
          ? asset(d ? "coast" : "peaks")
          : d < 0
            ? backdrop.canvas
            : tiles[d]!;
      for (
        let i = Math.floor(offset / width);
        i <= Math.ceil((offset + 512) / width);
        i++
      ) {
        const dx = i * width - offset;
        c.save();
        c.translate(dx + (i % 2 ? width : 0), y);
        if (i % 2) c.scale(-1, 1);
        c.drawImage(layer, 0, w === 0 ? 23 : d < 0 ? -15 : 0);
        c.restore();
      }
    }
    if (w === 0) {
      const shift = Math.round(cx * 0.38);
      for (
        let n = Math.floor(shift / 300) - 1;
        n <= Math.floor(shift / 300) + 2;
        n++
      ) {
        const u = n * 300 - shift + 65,
          v = 40 - Math.round(clamp((cy + 155) * 0.14, -32, 28));
        const slot = [0, 1, 3, 6, 1][Math.abs(n) % 5]!;
        c.globalAlpha = 0.8;
        c.drawImage(asset("vistas"), 192 * slot, 0, 192, 160, u, v, 192, 160);
        c.globalAlpha = 1;
        if (slot === 1)
          for (let k = 0; k < 15; k++)
            f(
              "#eeffff",
              u + 56 + ((k * 11) % 72),
              v + 72 + ((k * 35 + Math.floor(t * 1.5)) % 66),
              2,
              10,
            );
      }
      f("#164886", 0, 243, 512, 47);
    }
    if (w) atmosphere(c, w, cx, cy, t);
    if (id % 2) {
      const a = c.createLinearGradient(0, 0, 0, 230);
      a.addColorStop(0, "#37188883");
      a.addColorStop(0.6, "#ff766c58");
      a.addColorStop(1, "#ffca6917");
      c.fillStyle = a;
      c.fillRect(0, 0, 512, 290);
    }
    flare(c, 356, 84, 76, w === 2 || w === 5 ? "#909aff2a" : "#fff4c457");
    if (w === 0 || w === 3)
      for (let i = 0; i < (w === 3 ? 137 : 43); i++)
        f(
          "#ffffffb2",
          (((i * 43 - Math.floor(t * 0.59 + cx * 0.26)) % 512) + 512) % 512,
          (i * 47 + Math.floor(t * 0.54)) % 290,
          w === 3 ? 4 : 1 + (i % 2),
          1,
        );
    for (const pool of map.lakes) {
      const a = pool.start - cx,
        y = pool.water - cy;
      if (a > 512 || pool.end < cx) continue;
      f(dark + "ea", a, 8 - cy, pool.end - pool.start, 360);
      for (let j = Math.floor(cx / 177); j <= Math.floor(cx / 177) + 3; j++) {
        const x = j * 177 - cx;
        if (x < a || j * 177 + 192 > pool.end) continue;
        c.drawImage(
          asset("vistas"),
          5 * 192,
          0,
          192,
          160,
          x,
          52 - cy,
          192,
          160,
        );
      }
      if (!pool.wet) continue;
      f(mid + "52", a, y, pool.end - pool.start, 260);
      for (let k = 0; k < 13; k++) {
        const u = ((k * 47 + Math.floor(t * 0.2)) % 580) - 32;
        if (u < a || u + cx > pool.end) continue;
        for (let r = 0; r < 42; r++)
          f("#7cffff16", u - r, y + 4 * r, 10 + (k % 4) * 7, 4);
      }
      for (let j = 0; j < 512; j += 5)
        if (j >= a && j + cx < pool.end)
          f("#b5fbff", j, y + 2 * Math.sin(j * 0.14 + t * 0.07), 5, 3);
      for (let j = 0; j < 34; j++) {
        const u = (j * 37 + Math.floor(t * 0.06)) % 512;
        if (u >= a && u + cx < pool.end)
          f(
            "#a4ffff99",
            u,
            y + 166 - ((35 * j + Math.floor(t / 2)) % 163),
            2,
            2,
          );
      }
    }
  };
}
// Bake strips from the same height function as the contact solver.
export function groundArt(map: Course, asset: Asset) {
  const strips = new Map<number, HTMLCanvasElement>();
  const [, , , , lite, mid, dark] = region(map.id).colors;
  const texture = pavement(map.w, asset("cliffs"));
  function bake(n: number) {
    const c = canvas(256, 626),
      f = brush(c);
    for (let i = 0; i < 256; i++) {
      const x = i + n * 256;
      const h = Math.round(map.height(x)) + 166;
      const lake = map.lakes.find((a) => x >= a.start && x < a.end);
      const bed = lake ? Math.round(floor(x, lake.bed.edges)) + 166 : h;
      if (lake) c.drawImage(texture, i, 0, 1, 25, i, h, 1, 25);
      f(dark, i, bed, 1, 455);
      c.drawImage(texture, i, 0, 1, 160, i, bed, 1, 160);
    }
    for (const l of map.loops) {
      const x = Math.round(l.x) - n * 256,
        y = Math.round(l.y - l.r) + 166;
      if (x < -104 || x > 360) continue;
      for (let j = -l.r - 22; j <= l.r; j++)
        for (let i = -l.r - 22; i <= l.r + 22; i++) {
          const r = Math.hypot(i, j) - l.r,
            phi = Math.atan2(j, i);
          const gear = Math.cos(phi * 30);
          if (r < -0.8 || r > 17 + gear * 2) continue;
          f(
            r < 0
              ? dark
              : r < 4
                ? lite
                : r < 7
                  ? mid
                  : r < 13
                    ? gear > 0.74
                      ? lite
                      : map.w === 0
                        ? "#459acf"
                        : mid
                    : dark,
            x + i,
            y + j,
          );
          if (r > 10 && r < 13 && l.coil) f("#ff9d42", x + i, y + j);
        }
    }
    if (strips.size >= 7) strips.delete(strips.keys().next().value!);
    strips.set(n, c.canvas);
    return c.canvas;
  }
  return (c: Ctx, cx: number, cy: number, t: number) => {
    if (map.w === 0)
      for (let i = Math.floor(cx / 160); i <= (cx + 550) / 160; i++) {
        const x = i * 160 + 38 + ((i * 13) % 37);
        if (
          x < 0 ||
          map.features.some((f) => x > f.x - 20 && x < f.x + f.w + 20)
        )
          continue;
        c.drawImage(
          asset("shore"),
          (Math.abs(i * 5) % 8) * 64,
          (Math.floor(t / 16) % 4) * 64,
          64,
          64,
          x - cx - 32,
          Math.round(map.height(x)) - cy - 62,
          64,
          64,
        );
      }
    for (let n = Math.floor(cx / 256); n <= Math.floor((cx + 512) / 256); n++)
      c.drawImage(strips.get(n) ?? bake(n), n * 256 - cx, -166 - cy);
  };
}
