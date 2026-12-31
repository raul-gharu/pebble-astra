import { brush, disk, flare, ink, white, type Ctx } from "./pixel";
import type { Warden } from "./combat";

export function warden(
  c: Ctx,
  b: Warden,
  x: number,
  y: number,
  t: number,
  atlas: HTMLImageElement,
) {
  const f = brush(c);
  const tint = [
    "#74daff",
    "#ff81d5",
    "#ffb547",
    "#cbfaff",
    "#ff6827",
    "#b38cff",
  ][b.w]!;
  const frame = b.open
    ? 3
    : b.transition
      ? b.zones.some((z) => z.live)
        ? 2
        : 1
      : b.warning
        ? b.age < 18
          ? 0
          : 1
        : 2;
  // Keep the hover jets behind the silhouette, fading into the landing.
  if (b.y < -32) {
    const lift = Math.min(1, (-b.y - 32) / 24);
    for (const d of [-1, 1]) {
      const u = x + d * 16;
      const h = Math.round(lift * (9 + 3 * Math.sin(t * 0.27 + d)));
      flare(c, u, y + 25, 17, tint + "ab");
      f(tint, u - 4, y + 22, 9, h);
      f(white, u - 2, y + 22, 5, h * 0.75);
    }
  }
  c.save();
  if (b.flash > 0 && t) c.filter = "brightness(1.5)";
  // Animate around the hit centre; the collision box and aim point never drift.
  const press = t
    ? b.flash
      ? Math.min(5, b.flash)
      : b.warning
        ? Math.round(3 * Math.sin(b.age / 17))
        : b.transition
          ? Math.round(3 * Math.cos(t / 8))
          : 0
    : 0;
  c.drawImage(
    atlas,
    112 * frame,
    b.w * 96,
    112,
    96,
    x - 56 - press,
    y - 48 + press,
    112 + press * 2,
    96 - press * 2,
  );
  c.restore();
  if (b.open) {
    // The diamond marks the actual centre used by shots and stomps.
    flare(c, x, y, 23, "#55ffefa8");
    for (let i = -9; i <= 9; i++) {
      const w = 9 - Math.abs(i);
      f(ink, x - w, y + i, 2 * w + 1, 1);
      if (w >= 2) f(w > 5 ? white : "#32ffda", x - w + 2, y + i, 2 * w - 3, 1);
    }
    for (const d of [-1, 1]) {
      const u = x + d * (16 + Math.round(Math.sin(t / 6) * 2));
      f(ink, u - 2, y - 5, 5, 11);
      f("#62fff0", u - 1, y - 4, 3, 9);
    }
  }
}

// Amber dashed brackets announce the exact affected area. Only solid
// coloured volumes can hurt Pebble, even with detail and motion disabled.
export function signatureArt(
  c: Ctx,
  b: Warden,
  origin: number,
  floor: number,
  t: number,
) {
  const f = brush(c);
  const colour = [
    "#75eaff",
    "#19d5ba",
    "#ff9159",
    "#a6d9ff",
    "#ff5620",
    "#ed71ff",
  ][b.w]!;
  for (const z of b.zones) {
    const x = Math.round(origin + z.x),
      y = Math.round(floor + z.y),
      w = z.w,
      h = z.h;
    if (!z.live) {
      f("#fe9e253d", x, y, w, h);
      for (let j = 0; j < w - 2; j += 9) {
        f(ink, x + j, y, 7, 4);
        f("#ffd65a", x + j, y + 1, 6, 2);
      }
      for (const side of [x, x + w - 3])
        for (let j = 0; j < h - 2; j += 8) f("#fff59a", side, y + j, 2, 5);
      f(ink, x, y + h - 4, w, 4);
      f("#ff9c2d", x, y + h - 3, w * z.progress, 3);
      const mid = x + w / 2;
      disk(c, ink, mid, y - 10, 8);
      f("#ffcf31", mid - 1, y - 15, 3, 6);
      f(white, mid - 1, y - 7, 3, 2);
      continue;
    }
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    f(colour + "85", x, y, w, h);
    if (b.w === 0) {
      for (let j = 0; j < w; j += 15)
        for (let k = 0; k < h; k++) {
          const n = Math.ceil((k + 1) * 0.17);
          f("#2488cc", x + j + 7 - n, y + k, n * 2, 1);
          f(k < 14 ? white : colour, x + j + 7 - n, y + k, n, 1);
        }
    } else if (b.w === 1 || b.w === 3) {
      f(b.w === 1 ? "#139baab8" : "#77addddd", x, y + 8, w, h - 8);
      for (let j = -4; j < w + 5; j += 5) {
        const v = y + 4 + Math.sin(j / 11 + t / 6) * 3;
        f(colour, x + j, v, 6, 9);
        f(white, x + j, v, 5, 3);
        if (j % 3 === 0) disk(c, white, x + j, v + 12 + (j % 9), 1.7);
      }
    } else if (b.w === 2) {
      f(ink, x, y, w, h);
      f("#d75a29", x + 3, y + 3, w - 6, h - 6);
      for (let j = 4; j < w - 5; j += 8) f("#642946", x + j, y + 6, 3, h - 15);
      for (let i = 0; i < 7; i++)
        for (let j = -10; j < w; j += 14)
          f("#ffde54", x + j + i, y + h - 10 + i, 7, 1);
    } else if (b.w === 4) {
      for (let j = 0; j < w; j += 4) {
        const flame = 8 + 7 * Math.sin(t / 3 + j * 5);
        f(colour, x + j, y + flame, 5, h);
        f("#ffba2c", x + j, y + flame * 1.6 + 12, 4, h);
        f("#fff1b5", x + j, y + 2 * flame + 39, 3, h);
      }
    } else {
      f("#6b33b78c", x, y, w, h);
      for (let j = 0; j < h; j += 8) f(colour, x, y + j, w, 2);
      for (let i = 0; i < 24; i++)
        f(white, x + ((i * 53 + t * 3) % 424), y + ((i * 7) % h), 6, 2);
    }
    f(white, x, y, w, 2);
    f(white, x, y + h - 2, w, 2);
    c.restore();
  }
}
