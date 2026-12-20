import { coast, basinAt } from "../levels/frostfall-coast/geometry.ts";
import { clamp } from "../physics/math.ts";
import { sunset } from "./camera.ts";
export function scenery(
  c: CanvasRenderingContext2D,
  image: HTMLImageElement,
  cx: number,
  cy: number,
  tick: number,
  reduced: boolean,
  sunX: number,
  quality: number,
  panorama = 0,
) {
  const x = cx + 212;
  if (!quality) tick = 0;
  if (quality && !reduced) {
    for (let i = 0; i < quality * 13; i++) {
      const u =
        (i * 61 + Math.floor(tick / 4) - (Math.round(cx * 0.1) % 463) + 463) %
        463;
      const v = (i * 37 + Math.floor(tick / (5 + (i % 4)))) % 160;
      c.fillStyle = "#fffefaad";
      c.fillRect(u, v, 1 + (i % 2), 1);
    }
  }
  if (quality > 0) {
    for (let i = 0; i < quality * 18; i++) {
      c.fillStyle = i % 2 ? "#fffad399" : "#c6ffff70";
      c.fillRect(
        (i * 79 + Math.floor(tick / 5)) % 430,
        155 + ((i * 13) % 76),
        3 + (i % 9),
        1,
      );
    }
  }
  const fork = basinAt(x);
  const depth = fork ? clamp((cy + 120 - fork.water + 100) / 160, 0, 1) : 0;
  const cave = clamp(Math.min(x - 16650, 25700 - x) / 680, 0, 1);
  const dark = Math.max(depth, cave * 0.77);
  const glow = sunset(x);
  if (glow > 0) {
    const g = c.createLinearGradient(0, 0, 0, 240);
    g.addColorStop(0, "#622b94");
    g.addColorStop(0.3, "#ff7781");
    g.addColorStop(0.58, "#ffbc53");
    g.addColorStop(1, "#36166f");
    c.globalAlpha = glow * 0.64;
    c.fillStyle = g;
    c.fillRect(0, 0, 424, 240);
    c.globalAlpha = glow;
    c.fillStyle = "#fff3ad";
    c.beginPath();
    c.arc(sunX, 61, 21, 0, 7);
    c.fill();
    for (let n = 0; n < 9; n++)
      c.fillRect(sunX - 24 + (n % 3) * 5, 125 + n * 5, 42 - (n % 4) * 6, 2);
  }
  if (dark) {
    c.globalAlpha = Math.max(dark, cave * 0.97);
    c.fillStyle = cave > depth ? "#122750" : "#083060";
    c.fillRect(0, 0, 424, 240);
  }
  c.globalAlpha = 1;
  const shift = reduced ? cx : Math.round(cx * coast.parallax[3]!);

  const frames: Record<string, number> = {
    colony: 0,
    falls: 1,
    geode: 2,
    spires: 3,
    wharf: 4,
  };
  for (let i = Math.floor(shift / 302); i < Math.floor(shift / 302) + 3; i++) {
    const u = i * 302 - shift - 34;
    const landmark =
      coast.triggers.findLast(
        (t) => (i * 302) / (reduced ? 1 : coast.parallax[3]!) >= t.x,
      ) ?? coast.triggers[0]!;
    const distant =
      landmark.theme === "colony" && i % 5 !== 0
        ? i % 3 === 0
          ? 1
          : 3
        : frames[landmark.theme]!;
    const slot =
      depth > 0.5
        ? 5
        : i % 4 === 2
          ? 6
          : landmark.theme === "wharf" && i % 3 === 0
            ? 3
            : distant;
    const v =
      slot === 5 && fork
        ? fork.depth - cy - 160
        : slot === 0
          ? 5 + (i % 3) * 4
          : 35 + (i % 3) * 9 - Math.round(clamp((cy + 140) * 0.13, -28, 29));
    if (slot !== 5 && panorama === 1) continue;
    c.globalAlpha =
      (slot === 5 ? 1 : 1 - panorama) *
      (slot === 4 ? 0.84 : slot === 0 ? 0.68 : 0.64);
    c.drawImage(image, 192 * slot, 0, 192, 160, u, v, 192, 160);
    if (slot === 4) {
      const shift = Math.round(Math.sin(tick / 81) * 9);
      c.fillStyle = "#243e6b";
      c.fillRect(u + 104, v + 40, 1, 54 + shift);
      c.fillStyle = "#294677";
      c.fillRect(u + 101, v + 93 + shift, 7, 6);
      c.fillStyle = "#ffcc57";
      c.fillRect(u + 102, v + 93 + shift, 5, 3);
      c.fillStyle = "#fff9a3";
      c.fillRect(u + 52, v + 59, 8, 2);
    }
    if (slot === 2 && quality > 0) {
      const l = c.createRadialGradient(u + 90, v + 94, 1, u + 90, v + 94, 91);
      l.addColorStop(0, "#73ffeb69");
      l.addColorStop(1, "#6df9e000");
      c.fillStyle = l;
      c.fillRect(u, v, 192, 160);
    }
    if (slot === 1) {
      c.fillStyle = "#f0ffff";
      for (let j = 0; j < 15; j++)
        c.fillRect(
          u + 56 + ((j * 11) % 72),
          v + 72 + ((j * 35 + Math.floor(tick * 1.5)) % 66),
          2,
          9,
        );
    }
    c.globalAlpha = 1;
  }
  if (depth > 0 && quality) {
    const rays = c.createLinearGradient(0, 0, 0, 215);
    rays.addColorStop(0, "#83fcff6b");
    rays.addColorStop(1, "#49c7d900");
    c.globalAlpha = depth;
    c.fillStyle = rays;
    for (let i = 0; i < 7; i++) {
      const u =
        ((87 * i +
          Math.floor(tick / 7) -
          (Math.round(shift * 0.38) % 600) +
          600) %
          600) -
        40;
      const w = i % 2 ? 32 : 13;
      c.beginPath();
      c.moveTo(u, 0);
      c.lineTo(u + w, 0);
      c.lineTo(u - 63 + w, 211);
      c.lineTo(u - 88, 211);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  if (cave > 0) {
    c.globalAlpha = cave;
    for (let i = 0; i < 18; i++) {
      const u = i * 30 - (shift % 30);
      const h =
        30 +
        Math.round(
          26 * Math.sin((u + shift) / 43) + 22 * Math.cos((u + shift) / 21),
        );
      for (let j = 0; j < 14; j++) {
        c.fillStyle = j < 6 ? "#255787" : "#23649c";
        c.fillRect(u + j, 0, 1, Math.max(0, h + 27 - Math.abs(7 - j) * 4));
      }
    }
    c.globalAlpha = 1;
  }
  if (dark) {
    c.globalAlpha = dark * 0.94;
    for (let j = 0; j < 432; j += 4) {
      const h =
        36 + Math.sin((j + shift) / 19) * 12 + Math.sin((j + shift) / 6) * 6;
      c.fillStyle = "#135180";
      c.fillRect(j, 0, 4, h);
      c.fillStyle = "#0a335b";
      c.fillRect(j, 0, 4, h - 9);
    }
    c.globalAlpha = 1;
  }
}
