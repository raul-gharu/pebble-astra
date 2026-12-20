import { clamp } from "../physics/math";
type Paint = CanvasRenderingContext2D;

// Join the two stretches of sea once. Only a single viewport is blitted per frame.
export function inlet(village: HTMLImageElement, fjord: HTMLImageElement) {
  const span = document.createElement("canvas");
  span.width = village.width + fjord.width - 64;
  span.height = village.height;
  const ink = span.getContext("2d")!;
  ink.drawImage(village, 0, 0);
  const join = village.width - 64;
  for (let j = 0; j < 64; j++) {
    ink.globalAlpha = j / 64;
    ink.drawImage(fjord, j, 0, 1, 256, join + j, 0, 1, 256);
  }
  ink.globalAlpha = 1;
  ink.drawImage(
    fjord,
    64,
    0,
    fjord.width - 64,
    256,
    village.width,
    0,
    fjord.width - 64,
    256,
  );

  return (
    c: Paint,
    cx: number,
    cy: number,
    tick: number,
    reduced: boolean,
    detail: number,
  ) => {
    const opacity = clamp((16600 - cx) / 950, 0, 1);
    if (!opacity) return 0;
    const offset = reduced
      ? 0
      : Math.min(span.width - 424, Math.round(cx * 0.095));
    const y = reduced
      ? -28
      : -28 - Math.round(clamp((cy + 145) * 0.09, -16, 16));
    c.globalAlpha = opacity;
    c.drawImage(span, offset, 0, 424, 256, 0, y, 424, 256);
    if (y < -16)
      c.drawImage(span, offset, 244, 424, 12, 0, y + 256, 424, -y - 16);
    if (detail && !reduced) {
      // Flash the lamp and let a little flock wheel over the harbour.
      const lantern = 317 - offset;
      if (lantern > -8 && lantern < 432 && tick % 145 < 35) {
        c.globalAlpha = opacity * Math.sin((Math.PI * (tick % 145)) / 35);
        c.fillStyle = "#fff6a553";
        c.fillRect(lantern - 7, y + 96, 15, 7);
        c.fillStyle = "#fffbdc";
        c.fillRect(lantern - 9, y + 99, 19, 1);
        c.fillRect(lantern - 2, y + 97, 5, 4);
      }
      c.globalAlpha = opacity;
      for (let j = 0; j < 3; j++) {
        const x =
          Math.round(190 + 18 * j - ((cx * 0.21 + tick * 0.36) % 580)) +
          (j === 1 ? 6 : 0);
        const u = x < -12 ? x + 580 : x;
        const v =
          52 + (j === 1 ? 8 : 0) + Math.round(Math.sin(tick * 0.026 + j) * 4);
        const wing = Math.round(Math.sin((tick + 7 * j) * 0.22) * 2);
        c.fillStyle = "#385996";
        c.fillRect(u - 1, v, 3, 1);
        for (const dir of [-1, 1]) {
          c.fillRect(u + dir * 2 - 1, v + Math.sign(wing), 3, 1);
          c.fillRect(u + dir * 4 - 1, v + wing, 3, 1);
        }
        c.fillStyle = "#fffdf0";
        c.fillRect(u - 1, v - 1, 3, 1);
      }
    }
    c.globalAlpha = 1;
    return opacity;
  };
}

export function shallows(
  c: Paint,
  wx: number,
  wy: number,
  w: number,
  h: number,
  tick: number,
  detail: number,
) {
  const left = Math.max(0, Math.floor(-wx / 6) * 6);
  const right = Math.min(w, 425 - wx);
  c.fillStyle = "#0e99c8de";
  c.fillRect(wx, wy + 2, w, Math.ceil(h));
  c.fillStyle = "#1859a3aa";
  c.fillRect(wx, wy + 29, w, Math.ceil(h) - 27);
  c.fillStyle = "#40ecd7bb";
  c.fillRect(wx, wy + 2, w, 9);
  for (let j = left; j < right; j += 6) {
    const x = wx + j,
      y = wy + Math.round(1.5 * Math.sin(j * 0.079 + tick * 0.09));
    c.fillStyle = "#84fff3";
    c.fillRect(x, y, 6, 5);
    c.fillStyle = "#fbfffa";
    c.fillRect(x, y, 6, 2);
    if (detail && j % 42 === 0) {
      c.fillRect(x - 2, y + 7, 9, 1);
      const d = (j * 7 + Math.floor(tick / 2)) % 47;
      c.fillStyle = "#92fffd";
      c.fillRect(x + Math.round(Math.sin(d * 0.17) * 3), wy + 54 - d, 2, 2);
      c.fillRect(x + 6, wy + 60 - d, 1, 1);
    }
  }
}

// Red swallowtails bracket the skim. The chevron indicates the exit kick.
export function pennant(
  c: Paint,
  x: number,
  y: number,
  tick: number,
  up: boolean,
) {
  c.fillStyle = "#1f3661";
  c.fillRect(x - 2, y - 52, 5, 53);
  c.fillStyle = "#e7934f";
  c.fillRect(x - 1, y - 50, 3, 50);
  c.fillStyle = "#ffe797";
  c.fillRect(x - 1, y - 48, 1, 47);
  c.fillStyle = "#203762";
  c.fillRect(x - 3, y - 55, 7, 6);
  c.fillStyle = "#ffca46";
  c.fillRect(x - 2, y - 54, 5, 4);
  for (let i = 0; i < 27; i++) {
    const top =
      y - 48 + Math.round((Math.sin(i * 0.21 - tick * 0.14) * i) / 19);
    const notch = Math.max(0, i - 18);
    c.fillStyle = "#772749";
    c.fillRect(x + 3 + i, top + notch, 1, 19 - 2 * notch);
    c.fillStyle = "#f53149";
    c.fillRect(x + 3 + i, top + notch + 1, 1, 16 - 2 * notch);
    c.fillStyle = "#ff8754";
    c.fillRect(x + 3 + i, top + notch + 1, 1, 2);
    if (i >= 3 && i <= 15) {
      const rise = Math.abs(i - 9);
      c.fillStyle = "#fff79b";
      c.fillRect(x + 3 + i, top + (up ? 4 + rise : 10 - rise), 1, 4);
    }
  }
}
export function foam(
  c: Paint,
  x: number,
  y: number,
  dir: number,
  time: number,
) {
  for (let j = 0; j < 17; j++) {
    const f = (time + 7 * j) % 21;
    const d = Math.round(f * (j % 2 ? 3.6 : 2.5));
    const height = Math.round((7 + (j % 5) * 4) * Math.sin(f * 0.15));
    c.fillStyle = j % 3 ? "#f6ffff" : "#5ef7f8";
    c.fillRect(
      x - dir * (10 + d),
      y + 6 - height,
      f < 11 ? 4 : 2,
      f < 11 ? 3 : 2,
    );
    c.fillRect(x - dir * (6 + d), y + 6 + (j % 3), 8, 2);
  }
}
