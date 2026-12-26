import { brush, flare, ink, white, type Ctx } from "./pixel";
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
  const frame = b.open ? 3 : b.warning ? (b.age < 18 ? 0 : 1) : 2;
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
  if (b.flash > 0) c.filter = "brightness(1.85)";
  c.drawImage(atlas, 112 * frame, b.w * 96, 112, 96, x - 56, y - 48, 112, 96);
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
