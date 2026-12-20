import type { Scene } from "phaser";
import collars from "./collars.json";
import { clamp } from "../physics/math";
export const captions = [
  ["Frostfall Coast", "Magic stones keep every lamp on the island glowing."],
  ["Captain Blubber", "Just borrowing a little power for my drill!"],
  ["Pebble", "A little? You even took the light in my fridge!"],
  ["Pebble", "Scarf tight. Flippers ready. Let’s get those stones back!"],
] as const;
export function storyArt(scene: Scene) {
  const sheet = scene.textures.createCanvas("story", 424, 240)!;
  scene.add.image(0, 0, "story").setOrigin(0);
  const c = sheet.context;
  c.imageSmoothingEnabled = false;
  const art = (id: string) =>
    scene.textures.get(id).getSourceImage() as HTMLImageElement;
  const sky = art("sky"),
    peaks = art("peaks"),
    coast = art("coast"),
    ship = art("blubber"),
    hero = art("movement"),
    items = art("objects"),
    ice = art("cliffs"),
    glint = art("glint");
  const r = Math.round,
    s = Math.sin;
  const box = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(r(x), r(y), r(w), r(h));
  };
  const ink = "#13284e",
    blue = "#305889",
    snow = "#f4ffff",
    red = "#df3651",
    gold = "#ffce4c";
  function light(x: number, y: number, size: number) {
    const halo = c.createRadialGradient(x, y, 0, x, y, size);
    halo.addColorStop(0, "#ffffb3e0");
    halo.addColorStop(0.32, "#ffca4c71");
    halo.addColorStop(1, "#ffae4e00");
    c.fillStyle = halo;
    c.fillRect(x - size, y - size, 2 * size, 2 * size);
  }
  function village(x: number, y: number, on: boolean, t: number) {
    for (let i = 0; i < 2; i++)
      c.drawImage(ice, 0, 0, 146, 80, x + 146 * i, y, 146, 80);
    for (let i = 0; i < 6; i++) {
      const u = x + 8 + i * 40,
        h = 17 + (i % 3) * 6;
      box(ink, u, y - h, 32, h);
      box(i % 2 ? blue : "#814063", u + 2, y - h + 2, 28, h - 3);
      box(ink, u + 22, y - h - 9, 5, 9);
      for (let j = 0; j < 10; j++) {
        box(ink, u - 3 + j * 2, y - h - j, 38 - 4 * j, 3);
        box(
          j < 3 ? "#8dd1f4" : snow,
          u - 2 + j * 2,
          y - h - j - 1,
          36 - 4 * j,
          2,
        );
      }
      box(ink, u + 13, y - 13, 7, 13);
      for (const dx of [4, 22]) {
        box(on ? gold : ink, u + dx, y - 12, 6, 7);
        if (on) {
          light(u + dx + 3, y - 9, 12);
          box(snow, u + dx + 1, y - 11, 2, 3);
        }
      }
    }
    const u = x + 107;
    for (let j = 0; j < 61; j++) {
      const w = 10 + Math.floor(j / 9);
      box(ink, u - w, y - 61 + j, w * 2, 1);
      box(j % 24 < 12 ? snow : red, u - w + 2, y - 61 + j, w * 2 - 4, 1);
      box(j % 24 < 12 ? "#afdaed" : "#912641", u + w - 6, y - 61 + j, 4, 1);
    }
    box(ink, u - 16, y - 64, 32, 5);
    box(ink, u - 10, y - 79, 20, 15);
    box(on ? gold : blue, u - 8, y - 77, 16, 12);
    for (let j = 0; j < 8; j++) {
      box(ink, u - 14 + 1.5 * j, y - 79 - j, 28 - 3 * j, 2);
      box(red, u - 13 + 1.5 * j, y - 80 - j, 26 - 3 * j, 1);
    }
    box(ink, u - 1, y - 94, 2, 8);
    if (on) {
      light(u, y - 71, 36 + 3 * s(t));
      box(snow, u - 4, y - 76, 8, 10);
    }
  }
  function pebble(
    x: number,
    frame: number,
    scale: number,
    t: number,
    pull: number,
  ) {
    c.save();
    c.translate(r(x), 167 - scale * 13);
    c.scale(scale, scale);
    const [u, v] = collars[frame] as [number, number];
    for (let j = 0; j < 24 - 9 * pull; j++) {
      const y = v - j * 0.26 + s(t - j * 0.35) * j * 0.11;
      box("#8e2643", u - j, y, 1, 5);
      box(red, u - j, y, 1, 4);
      box("#ff8479", u - j, y, 1, 1);
      if (j > 11) box("#b92445", u - j, y + 5, 1, 2);
    }
    c.drawImage(
      hero,
      (frame % 12) * 48,
      Math.floor(frame / 12) * 48,
      48,
      48,
      -24,
      -24,
      48,
      48,
    );
    if (pull > 0.15) {
      const j = r(6 * pull);
      box(ink, -11, 4 - j, 10, 5);
      box(blue, -10, 4 - j, 8, 3);
      box("#6dbadb", -7, 4 - j, 4, 1);
    }
    c.restore();
  }
  function render(index: number, fraction: number, reduced: boolean) {
    const q = reduced ? [0.3, 0.59, 0.68, 0.43][index]! : fraction;
    const t = q * 20,
      pan = r(q * 20);
    c.drawImage(sky, 0, 0);
    c.drawImage(peaks, -r(pan * 0.4), 0);
    c.drawImage(coast, -pan, 0);
    const stolen = index > 1;
    box(stolen ? "#262458a6" : "#1a388747", 0, 0, 424, 240);
    const vx = index === 1 ? 44 : 181 - pan;
    const lit =
      index < 2 ||
      (index === 2 && !reduced && (q < 0.08 || (q > 0.18 && q < 0.33)));
    village(vx, 170, lit, t);
    if (index < 2) {
      const x = 299 - r(41 * q),
        y = r(99 + s(t) * 3);
      for (let j = 0; j < 7; j++) {
        const f = index === 0 ? 0 : clamp(q * 1.85 - j * 0.116, 0, 1);
        if (f === 1) continue;
        const a = vx + 16 + 34 * j,
          b = 112 + r(s(t * 0.59 + j * 2) * 7) - (j % 2) * 22;
        const u = r(a + (x - 70 - a) * f),
          v = r(b + (y - b) * f - 44 * s(f * Math.PI));
        light(u, v, 24);
        c.drawImage(items, (j % 4) * 48, 0, 48, 48, u - 26, v - 26, 52, 52);
        if (s(t + j) > 0.4) c.drawImage(glint, u + 5, v - 10);
      }
      if (index === 1) {
        c.save();
        c.translate(x, y);
        for (let j = 0; j < 16; j++) {
          const k = (j * 13 - t * 11 + 300) % 122;
          box(
            "#c0fffb",
            -k - 42,
            6 + s(k * 0.046 + j) * k * 0.25,
            3 + k / 10,
            1,
          );
        }
        const n = q > 0.69 ? 14 : 13;
        c.drawImage(ship, n * 128, 0, 128, 96, -80, -85, 160, 120);
        c.drawImage(
          ship,
          (4 + (r(t) % 2)) * 128,
          0,
          128,
          96,
          -132,
          -85,
          160,
          120,
        );
        c.restore();
      }
    }
    if (index !== 1) {
      const close = index === 3;
      const n = close ? 424 : 167;
      for (let i = 0; i < n; i += 256)
        c.drawImage(
          ice,
          0,
          0,
          Math.min(n - i, 256),
          80,
          i,
          167,
          Math.min(n - i, 256),
          80,
        );
      const run = close && q > 0.53,
        tight = close ? Math.max(0, s(((q - 0.1) * Math.PI) / 0.42)) : 0;
      pebble(
        close ? 162 + Math.pow(Math.max(q - 0.53, 0), 2) * 1610 : 106,
        run ? 36 + (Math.floor(t * 5) % 8) : Math.floor(t * 1.35) % 8,
        close ? 4 : 3,
        t,
        run ? 0 : tight,
      );
    }
    if (!reduced)
      for (let i = 0; i < 26; i++)
        box(
          "#ffffffbc",
          (i * 139 - t * 2 + 424) % 424,
          (i * 67 + t * 3) % 202,
          i % 3 === 1 ? 2 : 1,
          1,
        );
    sheet.refresh();
  }
  return { render, destroy: () => scene.textures.remove("story") };
}
