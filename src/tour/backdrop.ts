import { port } from "../render/ports";
import { climate } from "./living";
import { atmosphere, middle, pavement } from "./landmarks";
import { brush, canvas, flare, type Asset, type Ctx } from "./pixel.ts";
import { region } from "./atlas.ts";
import type { Course } from "./course.ts";
import { floor } from "../levels/frostfall-coast/geometry.ts";
import { clamp } from "../physics/math.ts";

export function backcloth(map: Course, asset: Asset) {
  const { w, id } = map;
  const [, , , , , mid, dark] = region(id).colors;
  const tiles = w ? [middle(w, 0), middle(w, 1)] : [];
  const backdrop = canvas(640, 320);
  if (w)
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
  const weather = climate(map);
  const fjord = asset("tour-fjord");
  return (c: Ctx, cx: number, cy: number, t: number) => {
    const f = brush(c);
    const rise = Math.round(clamp((cy + 160) * 0.09, -19, 26));
    // Each reflected copy shares its edge pixels, waterline and camera
    // transform with the next. The falls and their foam move with the cliffs.
    if (!w) {
      const offset = 247 + Math.round(cx * 0.11);
      const y = -111 - Math.min(rise, 13);
      const width = fjord.width;
      for (let i = Math.floor(offset / width); i * width < offset + 512; i++) {
        c.save();
        const mirror = i % 2 === 0;
        c.translate(i * width - offset + (mirror ? width : 0), y);
        if (mirror) c.scale(-1, 1);
        c.drawImage(fjord, 0, 0);
        if (t) {
          for (let j = 0; j < 22; j++) {
            const fall = (j * 37 + Math.floor(t * 1.6)) % 88;
            const x = 84 + ((j * 29) % 68) + Math.round(fall * 0.17);
            f("#edfaff69", x, 181 + fall, 1, 3 + (j % 6));
            f(
              "#ffffffa8",
              82 + ((j * 19) % 126),
              280 + ((j * 5 + Math.floor(t / 8)) % 11),
              2 + (j % 5),
            );
          }
          for (let j = 0; j < 55; j++) {
            const n = (Math.floor(t / 3) + j * 17) % 30;
            if (n < 16)
              f(
                "#eeffff85",
                (j * 83 + Math.floor(n / 3)) % width,
                293 + ((j * 17) % 84),
                1 + Math.min(n, 16 - n),
              );
          }
        }
        c.restore();
      }
    } else {
      for (let d = -1; d < 2; d++) {
        const offset =
          Math.round(cx * (d < 0 ? 0.057 : d ? 0.29 : 0.14)) +
          (d === 0 ? Math.floor(t / 19) : 0);
        const layer = d < 0 ? backdrop.canvas : tiles[d]!;
        const y = d < 0 ? clamp(-15 - rise, -30, 0) : -rise;
        const width = layer.width;
        for (
          let i = Math.floor(offset / width);
          i * width < offset + 512;
          i++
        ) {
          c.save();
          c.translate(i * width - offset + (i % 2 ? width : 0), y);
          if (i % 2) c.scale(-1, 1);
          c.drawImage(layer, 0, 0);
          c.restore();
        }
      }
      atmosphere(c, w, cx, cy, t);
    }
    const progress = clamp((cx + 44) / map.finish, 0, 1);
    const arrival = clamp((progress - (id % 2 ? 0.08 : 0.42)) * 4, 0, 1);
    if (arrival) {
      c.save();
      c.globalAlpha = arrival * arrival * (3 - 2 * arrival);
      port(c, asset("harbours"), w, progress, rise);
      c.restore();
    }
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
    weather(c, cx, cy, t);
    for (const pool of map.lakes) {
      const a = pool.start - cx,
        y = pool.water - cy;
      if (a > 512 || pool.end < cx) continue;
      // Seal the cave behind the route before drawing any underwater layers.
      c.save();
      c.beginPath();
      c.rect(a, 8 - cy, pool.end - pool.start, 360);
      c.clip();
      f(dark, a, 8 - cy, pool.end - pool.start, 360);
      if (pool.wet) {
        const depth = c.createLinearGradient(0, y, 0, y + 156);
        depth.addColorStop(0, w === 1 ? "#208fa1" : "#326699");
        depth.addColorStop(0.45, w === 1 ? "#185583" : "#20467e");
        depth.addColorStop(1, "#101d4e");
        c.fillStyle = depth;
        c.fillRect(0, y, 512, 260);
        // Two submerged ridges move independently behind the coral.
        for (let k = 0; k < 2; k++) {
          const offset = Math.round(cx * (0.16 + 0.22 * k));
          for (let j = Math.floor(offset / 8); j * 8 < offset + 512; j++) {
            const h = Math.round(
              13 * Math.sin(j * 0.41) +
                19 * Math.cos(j * 0.15 + k) +
                5 * Math.sin(j * 1.7) +
                10 * Math.cos(j * 0.19),
            );
            const x = j * 8 - offset,
              v = y + 70 + 41 * k + h;
            f(k ? "#1e3764" : "#234c75", x, v, 8, 162);
            f(k ? "#285077" : "#37608a", x, v, 8, 3);
            f("#10235040", x + 6, v + 3, 2, 76);
          }
        }
      }
      for (let j = Math.floor(cx / 17); j * 17 < cx + 515; j++) {
        const x = j * 17 - cx,
          h = 8 + Math.abs((j * 19) % 27);
        for (let i = 0; i < h; i += 4) {
          const width = Math.ceil((h - i) * 0.27);
          f(mid + "80", x - width, 19 - cy + i, width * 2, 4);
          f(mid + "bd", x - width, 19 - cy + i, 2, 4);
        }
      }
      c.restore();
      for (let j = Math.ceil((cx - 192) / 222); j * 222 < cx + 512; j++) {
        const x = j * 222 - cx;
        if (j * 222 < pool.start + 560 || j * 222 + 192 > pool.end - 560)
          continue;
        c.drawImage(
          asset("vistas"),
          5 * 192,
          0,
          192,
          160,
          x,
          Math.round(floor(j * 222 + 96, pool.bed.edges)) - cy - 151,
          192,
          160,
        );
      }
      if (!pool.wet) continue;
      f(mid + "24", a, y, pool.end - pool.start, 260);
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
      if (map.w === 0) {
        const depth = Math.floor(
          6 + Math.sin(x * 0.15) * 2 + Math.sin(x * 0.046) * 2,
        );
        f("#27679d", i, bed + 3, 1, depth);
        f("#83c7e5", i, bed + 2, 1, depth - 1);
        f("#ddf8ff", i, bed + 1, 1, Math.floor(depth * 0.6));
        if (x % 23 < 3) f("#c7ffff", i, bed + 7, 1, depth + 2);
        if ((x * 7) % 71 < 2)
          f("#ffffff98", i, bed + 18 + ((x * 7) % 33), 1, 4);
      }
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
          Math.abs(map.height(x - 20) - map.height(x)) > 4 ||
          Math.abs(map.height(x + 20) - map.height(x)) > 4 ||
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
          Math.round(map.height(x)) - cy - 59,
          64,
          64,
        );
      }
    for (let n = Math.floor(cx / 256); n <= Math.floor((cx + 512) / 256); n++)
      c.drawImage(strips.get(n) ?? bake(n), n * 256 - cx, -166 - cy);
  };
}
