export type Ctx = CanvasRenderingContext2D;
export type Asset = (id: string) => HTMLImageElement;
export const ink = "#101837",
  white = "#fffedf",
  gold = "#ffca39",
  red = "#ff425b";
export function canvas(w: number, h: number) {
  const plane = document.createElement("canvas");
  plane.width = w;
  plane.height = h;
  const c = plane.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  return c;
}
export function brush(c: Ctx) {
  return (col: string, x: number, y: number, w = 1, h = 1) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
}
export function disk(
  c: Ctx,
  col: string,
  x: number,
  y: number,
  r: number,
  aspect = 1,
) {
  const fill = brush(c);
  for (let j = -r; j <= r; j++) {
    const s = Math.round(Math.sqrt(r * r - j * j) * aspect);
    fill(col, x - s, y + j, 2 * s + 1);
  }
}
export function flare(c: Ctx, x: number, y: number, r: number, color: string) {
  const a = c.createRadialGradient(x, y, 0, x, y, r);
  a.addColorStop(0, color);
  a.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = a;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
const palette: Record<string, string> = {
  k: ink,
  w: white,
  o: "#f78523",
  a: gold,
  r: red,
  s: "#596e9a",
  b: "#263c65",
  i: "#69efff",
  t: "#1cb9ea",
  p: "#aa70ff",
  e: "#ff839f",
};
// Compact pixel patterns, anchored at their center.
function motif(lines: string[]) {
  return (c: Ctx, x: number, y: number) => {
    const fill = brush(c);
    const ox = Math.round(x - lines[0]!.length / 2),
      oy = Math.round(y - lines.length / 2);
    lines.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const col = palette[row[i]!];
        if (col) fill(col, ox + i, oy + j);
      }
    });
  };
}
const minnow = motif([
  "       kk      ",
  "      kaakk    ",
  "kk  kkaawwak   ",
  "kakkawwwwwaak  ",
  "koaaaaaaaakaak ",
  " kooaaaoaaaaak ",
  "koookoooowwwk  ",
  "kk  kkkoookk   ",
  "       kkk     ",
]);
export function fish(c: Ctx, x: number, y: number, t: number) {
  minnow(c, x, y);
  if (t % 96 < 10) {
    const f = brush(c);
    f("#fff", x + 4, y - 8, 1, 7);
    f("#fff", x + 1, y - 5, 7);
  }
}
const glove = motif([
  "  kkk   ",
  " kssbkk ",
  "kbbbbbsk",
  "kbbbbbbk",
  " kkkkkk ",
]);
export function pistol(
  c: Ctx,
  sprite: HTMLImageElement,
  x: number,
  y: number,
  angle: number,
  flash: number,
  power: boolean,
  sliding: boolean,
) {
  c.save();
  c.translate(Math.round(x), Math.round(y + (sliding ? -3 : 0)));
  c.rotate(angle);
  if (Math.cos(angle) < 0) c.scale(1, -1);
  c.translate(-Math.round(flash * 0.7), 0);
  if (flash) c.rotate(-0.024 * flash);
  const f = brush(c);
  c.drawImage(sprite, 5, -3);
  glove(c, 8, 5);
  if (power) f("#ffb240", 16, 1, 7, 1);
  if (flash) {
    const tip = 5 + sprite.width;
    flare(c, tip + 3, 0, 19, "#ffd958c0");
    for (let j = -4; j <= 4; j++)
      f(
        "#ff9534",
        tip + Math.abs(j),
        j,
        Math.max(1, 5 + flash * 2 - 3 * Math.abs(j)),
      );
    f(white, tip, -1, 2 + flash * 2, 3);
    f("#ffe330", tip + 4, -5, 1, 11);
    f(white, tip + 3, -2, 2, 5);
  }
  c.restore();
}
export function box(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string,
  accent: string,
) {
  const f = brush(c);
  f(ink, x + 2, y, w - 4, h);
  f(ink, x, y + 2, w, h - 4);
  f(col, x + 2, y + 2, w - 4, h - 4);
  f(accent, x + 3, y + 2, w - 6, 2);
  f("#0b163770", x + 2, y + h - 6, w - 4, 4);
  for (const dx of [3, w - 6]) {
    f(ink, x + dx, y + 5, 3, 3);
    f(white, x + dx, y + 5, 2);
  }
}
export function cache(c: Ctx, x: number, y: number, w: number, h: number) {
  const f = brush(c);
  for (let j = 0; j < h; j += 26) {
    box(c, x, y + j, w, 26, "#0875b6", "#63e6ff");
    for (let i = 0; i < 15; i++) {
      f("#2db4ea", x + 6 + i, y + j + 6 + i, 3, 2);
      f("#9ffaff", x + 6 + i, y + j + 19 - i, 2, 2);
    }
    f(ink, x + 9, y + j + 9, 8, 8);
    f(gold, x + 11, y + j + 11, 4, 4);
  }
}
export function relic(c: Ctx, x: number, y: number, kind: string, t: number) {
  const color =
    kind === "rapid"
      ? gold
      : kind === "triple"
        ? "#ff71b5"
        : kind === "shield"
          ? "#53ffe6"
          : "#b497ff";
  flare(c, x, y, 21, color + "aa");
  disk(c, ink, x, y, 10);
  disk(c, color, x, y, 9);
  disk(c, "#263364", x, y, 7);
  const f = brush(c);
  f("#ffffff", x - 6, y - 6, 3, 2);
  if (kind === "pearl") {
    disk(c, color, x, y, 5);
    disk(c, white, x - 1, y - 2, 2);
  } else if (kind === "shield") {
    for (let i = 0; i < 6; i++)
      f(color, x - 5 + i * 0.7, y - 4 + i * 1.5, 10 - i * 1.45, 2);
  } else
    for (let i = -1; i <= 1; i++) {
      f(color, x - 4 + (kind === "rapid" ? i * 2 : 0), y + i * 4, 7, 2);
      f(white, x + 3 + (kind === "rapid" ? i * 2 : 0), y + i * 4, 2);
    }
  if (t % 80 < 22) f(white, x - 10 + (t % 80), y - 9, 2, 3);
}
