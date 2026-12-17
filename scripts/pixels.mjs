import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";
let seed = 142;
export function rand(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((seed / 4294967296) * n);
}
export function sheet(width = 424, height = 240) {
  const png = new PNG({ width, height });
  const { data } = png;
  function dot(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    data.writeUInt32BE(parseInt(color + "ff", 16), (y * width + x) * 4);
  }
  function rect(x, y, w, h, c) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++) dot(x + i, y + j, c);
  }
  function oval(x, y, w, h, c) {
    for (let dy = -h; dy <= h; dy++) {
      const r = Math.round(w * Math.sqrt(1 - (dy / h) ** 2));
      rect(x - r, y + dy, r * 2 + 1, 1, c);
    }
  }
  function poly(c, ...p) {
    const ys = p.filter((_, i) => i % 2);
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const cuts = [];
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length;
        if (p[i + 1] > y === p[j + 1] > y) continue;
        cuts.push(
          Math.round(
            p[i] + ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]),
          ),
        );
      }
      cuts.sort((a, b) => a - b);
      for (let k = 0; k < cuts.length; k += 2)
        rect(cuts[k], y, cuts[k + 1] - cuts[k], 1, c);
    }
  }
  function save(path) {
    writeFileSync("public/assets/" + path + ".png", PNG.sync.write(png));
  }
  return { dot, rect, oval, poly, save, png };
}
