import {
  coast,
  beds,
  floor,
  gateAt,
  shelves,
  loops,
} from "../levels/frostfall-coast/geometry.ts";
import { at, iceState, type Block } from "../physics/surfaces.ts";
import { hazard } from "../entities/machinery.ts";
import type { Run } from "../systems/run.ts";
type Ctx = CanvasRenderingContext2D;
const palettes = [
  [
    "#ffffff",
    "#c7fdff",
    "#82e0f6",
    "#42badf",
    "#308ec5",
    "#2262a1",
    "#174480",
    "#112b55",
  ],
  [
    "#e6ffff",
    "#a7f5ec",
    "#67dfda",
    "#10b2c9",
    "#1285ac",
    "#0f5993",
    "#124176",
    "#112b55",
  ],
  [
    "#fff8ff",
    "#eedaff",
    "#b6caff",
    "#7e92ee",
    "#5c6dcb",
    "#484996",
    "#333671",
    "#192659",
  ],
];
function column(
  c: Ctx,
  x: number,
  y: number,
  seed: number,
  height: number,
  colour: number,
) {
  const tooth = Math.round(4 * Math.sin(seed / 9) + 2 * Math.sin(seed / 4));
  const crack = 14 - Math.abs(14 - (seed % 28));
  const depths = [
    0,
    4 + (seed % 2),
    9 + Math.round(tooth / 2),
    15 + tooth,
    24 + tooth + crack,
    38 + crack * 1.6,
    60 + crack * 2,
    115 + tooth,
    height,
  ];
  for (let i = 0; i < 8; i++) {
    const from = Math.round(depths[i]!);
    if (from >= height) break;
    const end = Math.min(height, Math.round(depths[i + 1]!));
    c.fillStyle = palettes[colour]![i]!;
    c.fillRect(x, y + from, 1, end - from);
  }
  c.fillStyle = "#12365f";
  c.fillRect(x, y - 2, 1, 2);
  if (height < 90) {
    c.fillStyle = "#1a4674";
    c.fillRect(x, y + height, 1, 3);
  }
  if (seed % 28 < 2 && height > 28) {
    c.fillStyle = "#a8f5ff";
    c.fillRect(x, y + 20, 1, 6);
  }
}
// Bake small strips only near the camera. Collision frames provide every surface height.
const width = 256,
  top = -240;
function strip(index: number) {
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = 920;
  const c = layer.getContext("2d")!,
    start = index * width;
  for (let i = 0; i < width; i++) {
    const x = start + i,
      y = Math.round(floor(x)) - top;
    const fork = coast.forks.findIndex((f) => x >= f.from && x < f.to);
    const wall = x > 16900 && x < 25500 ? 1 : 0;
    if (fork !== -1) {
      const bed = Math.round(floor(x, beds[fork]!.edges)) - top;
      column(c, i, bed, x, 920, 1);
      column(
        c,
        i,
        y,
        x,
        21 + Math.round(6 * Math.sin(x / 12)) + (x % 41 < 5 ? 7 : 0),
        wall,
      );
      if (gateAt(x)) {
        c.fillStyle = x % 18 < 9 ? "#1b5574" : "#0d7497";
        c.fillRect(i, y, 1, 24);
        c.fillStyle = "#6cfafa";
        c.fillRect(i, y, 1, 4);
        if (x % 44 < 20) {
          c.fillStyle = "#a4fff4";
          c.fillRect(
            i,
            y + 8 + Math.floor(0.6 * (10 - Math.abs(10 - (x % 44)))),
            1,
            4,
          );
        }
      }
    } else column(c, i, y, x, 920, wall);
    for (const s of shelves) {
      if (x >= s.x && x < s.end)
        column(
          c,
          i,
          s.y - top,
          x,
          18 + Math.floor(7 * Math.sin(x / 19)),
          s.secret ? 2 : 0,
        );
    }
  }
  for (const l of loops) {
    if (Math.abs(l.x - start - width / 2) > width / 2 + 100) continue;
    const u = Math.round(l.x - start),
      v = Math.round(l.y - l.radius) - top;
    for (let y = -99; y <= l.radius; y++)
      for (let x = -99; x <= 99; x++) {
        const r = Math.hypot(x, y) - l.radius;
        const a = Math.atan2(y, x),
          tooth = Math.cos(29 * a);
        if (r < -1 || r > 18 + tooth * 2 || y > l.radius - 1) continue;
        c.fillStyle =
          r < 0
            ? "#12365f"
            : r < 5
              ? "#ffffff"
              : r < 8
                ? "#9ef8ff"
                : r < 12 + tooth
                  ? "#55cfee"
                  : r < 15 + tooth * 2
                    ? "#227fbd"
                    : "#16437d";
        c.fillRect(u + x, v + y, 1, 1);
      }
  }
  return layer;
}
export function iceStrips() {
  const cache = new Map<number, HTMLCanvasElement>();
  return (c: Ctx, x: number, y: number) => {
    const first = Math.floor(x / width);
    for (let i = first; i <= Math.floor((x + 423) / width); i++) {
      if (!cache.has(i)) cache.set(i, strip(i));
      c.drawImage(cache.get(i)!, i * width - x, top - y);
    }
    for (const n of cache.keys()) if (Math.abs(n - first) > 4) cache.delete(n);
  };
}
function platform(c: Ctx, b: Block, time: number) {
  const state = iceState(b, time);
  const { x, y, w, h } = at(b, time);
  if (state === "open") return;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.fillStyle = "#15355c";
  c.fillRect(0, -1, w, h + 2);
  c.fillStyle = b.motion ? "#fa9135" : "#60cbee";
  c.fillRect(1, 1, w - 2, h - 3);
  c.fillStyle = state === "cracking" ? "#ffe353" : "white";
  c.fillRect(0, 0, w, 5);
  for (let i = 12; i < w - 10; i += 28) {
    c.fillStyle = "#1c5488";
    c.fillRect(i, 8, 6, 5);
    if (state === "cracking")
      for (let k = 0; k < 8; k++)
        c.fillRect(i + (k < 4 ? k : -k + 9), k * 2, 3, 2);
  }
  c.restore();
}
export function obstacles(
  c: Ctx,
  game: Run,
  cx: number,
  cy: number,
  draw: (id: number, x: number, y: number) => void,
) {
  c.save();
  c.translate(-cx, -cy);
  for (const { block } of game.map.world.solids)
    if (block.x + block.w >= cx - 90 && block.x < cx + 520)
      platform(c, block, game.progress.ticks / 60);
  for (const t of game.map.threats) {
    if (t.x < cx - 35 || t.x > cx + 455) continue;
    const h = hazard(t, game.progress.ticks, game.mode);
    const y = Math.round(t.y);
    if (t.kind === "ice") {
      c.fillStyle = "#24447c";
      c.fillRect(t.x - 16, y - 155, 32, 6);
      c.fillStyle = "#86edff";
      c.fillRect(t.x - 12, y - 155, 24, 3);
      if (h.visible) {
        for (let k = 0; k < 25; k++) {
          const w = Math.ceil((25 - k) / 3);
          c.fillStyle = "#481e50";
          c.fillRect(t.x - w, Math.round(h.y) + k, 2 * w, 1);
          c.fillStyle = k < 18 ? "#ff4571" : "#ffda76";
          c.fillRect(
            t.x - w + 2,
            Math.round(h.y) + k,
            Math.max(0, w * 2 - 4),
            1,
          );
        }
      }
    } else {
      c.save();
      c.translate(t.x, Math.round(h.y) + 17);
      c.rotate(game.progress.ticks / 15);
      for (let k = 0; k < 10; k++) {
        c.rotate(Math.PI / 5);
        c.fillStyle = "#192947";
        c.fillRect(-4, -18, 8, 8);
        c.fillStyle = "#ff7d45";
        c.fillRect(-3, -16, 6, 6);
      }
      for (const [r, col] of [
        [13, "#1b2a4c"],
        [10, "#f3963c"],
        [6, "#742f4a"],
        [3, "#fff47b"],
      ] as const) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        c.fill();
      }
      c.restore();
    }
    c.fillStyle = h.warning || h.live ? "#ffbe40" : "#405072";
    c.fillRect(t.x - 20, y - 4, 40, 5);
    for (let i = -18; i <= 18; i += 9) {
      c.fillStyle = "#461f43";
      c.fillRect(t.x + i, y - 4, 4, 5);
    }
    if (h.warning) {
      c.save();
      c.translate(cx, cy);
      draw(15, t.x - cx, y - 39 - cy);
      c.restore();
    }
  }
  c.restore();
}
