import { box, brush, canvas, disk, flare, ink, type Ctx } from "./pixel";
import { region } from "./atlas";

// Coastlines, girders and the factory floor move independently of the horizon.
function palm(c: Ctx, x: number, y: number, t: number) {
  const f = brush(c);
  for (let i = 0; i < 14; i++) {
    const u = x + Math.floor(i * i * 0.04);
    f("#663742", u - 3, y - 4 * i, 7, 5);
    f("#d28b4e", u - 2, y - 4 * i, 4, 3);
    f("#ffbd67", u - 2, y - 4 * i, 2);
  }
  for (let k = 0; k < 7; k++)
    for (let j = 0; j < 15; j++) {
      const u = x + 8 + Math.cos(k * 2.57) * j * 2,
        v =
          y -
          52 +
          Math.sin(k * 2.57) * j * 0.9 +
          (j - 10) ** 2 * 0.21 -
          21 +
          Math.sin(t * 0.065 + k) * j * 0.13;
      f("#083f55", u - 3, v + 2, 7, 7 - (j % 2) * 2);
      f(k % 2 ? "#15985a" : "#2ab662", u - 2, v, 5, 6 - (j % 2) * 2);
      f("#a3e754", u - 1, v, 4, 2);
    }
  for (let i = 0; i < 3; i++)
    disk(c, "#884136", x + 4 + i * 4, y - 50 - (i % 2) * 4, 3);
}
function pine(c: Ctx, x: number, y: number, h: number) {
  const f = brush(c);
  f("#273259", x - 2, y - h, 5, h);
  for (let tier = 0; tier < 6; tier++) {
    const base = y - h + Math.floor(tier * h * 0.125),
      len = 11 + tier * 2;
    for (let i = 0; i < len; i++) {
      const a = Math.round((i / len) ** 1.43 * (5 + tier * 2));
      const v = base + i;
      f("#183b5a", x - a, v, 2 * a + 1, 5);
      f("#31658b", x - a, v, 2 * a + 1, 3);
      f("#81b8de", x - a, v, 1 + Math.round(a * 1.6), 2);
      f("#d4f2fa", x - a, v - 1, 1 + Math.floor(a * 0.84), 2);
      if (i % 4 === 0)
        f("#4485ac", x + Math.floor(a * 0.55), v, 1 + Math.ceil(a / 2), 3);
      if (i === len - 1)
        for (let k = -a; k <= a; k += 3)
          f("#24516f", x + k, v + 3, 2, ((k * k) % 5) + 1);
    }
  }
}
export function middle(w: number, d: number) {
  const plane = canvas(640, 340),
    f = brush(plane),
    [, , , near, lite, mid, dark] = region(w * 2).colors;
  if (d === 0) {
    if (w === 1 || w === 3)
      for (let j = 0; j < 14; j++) {
        const x = j * 47,
          y = 34 + ((j * 31) % 79);
        for (let k = 0; k < 5; k++)
          f("#ffffff54", x + k * 5, y + k, 6 + ((j * k) % 14), 1);
      }
    if (w === 2 || w === 5)
      for (let i = 0; i < 130; i++)
        f(
          lite + "a2",
          (i * 377) % 640,
          (i * i * 47) % 155,
          i % 4 === 0 ? 2 : 1,
        );
  } else {
    for (let j = 0; j < 10; j++) {
      const x = j * 64,
        y = 188 - ((j * 107) % 43);
      if (w === 1) {
        disk(plane, "#107c81", x + 29, y + 45, 36, 1.35);
        disk(plane, "#279761", x + 30, y + 46, 34, 1.36);
        for (let k = 0; k < 18; k++) {
          const xx = x + k * 4 - 4,
            yy = y + 11 + Math.floor((k - 8) ** 2 / 5) + ((k * 11) % 10);
          disk(plane, k % 2 ? "#37b46b" : "#7ecc64", xx, yy, 5 + (k % 3));
          f("#bceb75", xx - 1, yy - 5, 4, 2);
        }
        f("#ffe590", x, y + 58, 70, 10);
        f("#00afc6", x, 215, 64, 125);
        for (let k = 0; k < 10; k++)
          f("#92ffdf", x + ((k * 29) % 64), 216 + ((k * 7) % 18), 5 + k, 1);
        if (j % 4 === 1) palm(plane, x, y + 40, 0);
      } else if (w === 3) {
        for (let k = 0; k < 2; k++)
          pine(plane, x + 12 + k * 30, y + 51, 55 + ((j * 23 + k * 11) % 51));
        disk(plane, "#9ec4e5", x + 39, y + 72, 45, 1.6);
        f(near, x, 235, 64, 110);
      } else if (w === 2) {
        const col = ["#2b3f70", "#963955", "#225978"][j % 3]!;
        for (let k = 0; k < 4; k++) {
          box(plane, x, y + k * 32, 64, 32, col, mid);
          for (let i = 6; i < 61; i += 6)
            f("#05194266", x + i, y + k * 32 + 6, 3, 21);
          f("#ffb96d", x + 6, y + k * 32 + 11, 11, 6);
        }
        if (j % 4 === 1) {
          f(dark, x + 7, y - 75, 5, 75);
          f("#47659e", x + 8, y - 75, 2, 75);
          f(dark, x - 15, y - 76, 73, 5);
          for (let i = 0; i < 12; i++)
            f("#4c91be", x + 8 + 3 * i, y - 70 - 2 * i, 4, 2);
          f(lite, x + 7, y - 79, 5, 3);
        }
      } else if (w === 4) {
        f(dark, x, y + 18, 64, 155);
        for (let i = 0; i < 5; i++) {
          f("#762738", x + i * 13, y + 20, 10, 78);
          f(mid, x + i * 13, y + 21, 3, 78);
        }
        box(plane, x, y, 64, 22, near, "#be5340");
        f("#ffbe40", x + 6, y + 9, 53, 2);
        if (j % 3 === 1) {
          box(plane, x + 23, y - 80, 18, 80, near, "#cf7050");
          for (let k = 0; k < 3; k++)
            box(plane, x + 18, y - 76 + 25 * k, 28, 9, dark, mid);
        }
      } else {
        const h = j % 3 ? y : y - 55;
        f(dark, x + 11, h, 43, 204);
        f(near, x + 20, h - 13, 26, 152);
        for (let k = 0; k < 5; k++) f(mid, x + 22 + k, h - k * 8 - 13, 5, 42);
        for (let k = 0; k < 15; k++)
          f(k % 3 === 0 ? lite : mid, x + 34, h + 6 * k, 7, 2);
        f(dark, x, y + 47, 64, 110);
        f(mid, x, y + 45, 64, 2);
      }
    }
  }
  return plane.canvas;
}
export function atmosphere(
  c: Ctx,
  w: number,
  cx: number,
  cy: number,
  t: number,
) {
  const f = brush(c),
    u = Math.round(cx * 0.36),
    v = Math.round((cy + 170) * -0.14);
  for (let i = Math.floor(u / 210) - 1; i <= Math.floor(u / 210) + 3; i++) {
    const x = i * 210 - u + 25,
      y = 125 + v + ((i * 73) % 29);
    if (w === 2) {
      const neon = i % 2 ? "#ff54c8" : "#37eefe";
      f(ink, x + 22, y, 4, 290 - y);
      box(c, x - 6, y - 20, 63, 24, "#302259", neon);
      for (let j = 0; j < 3; j++)
        for (let k = -6; k <= 6; k++)
          f(
            j === Math.floor(t / 15) % 3 ? "#fff" : neon,
            x + 12 + j * 14 - Math.abs(k),
            y - 8 + k,
            5,
            1,
          );
      flare(c, x + 20, y - 6, 48, neon + "77");
    } else if (w === 3) {
      for (let k = 0; k < 210; k += 3) f("#1f3964", x + k, 63 + v, 3, 2);
      const a = x + (Math.floor(t * 0.39) % 210),
        b = v + 64;
      f(ink, a, b, 2, 9);
      box(c, a - 11, b + 8, 24, 16, "#ec3845", "#ffc065");
      f("#315382", a - 9, b + 12, 18, 6);
      f("#bdecff", a - 7, b + 12, 4, 5);
      f(ink, a, b + 12, 2, 6);
    } else if (w === 4) {
      f(ink, x + 1, 0, 27, y - 35);
      f("#783847", x + 4, 0, 20, y - 35);
      f("#ba5553", x + 7, 0, 4, y - 35);
      f("#f8592588", x, y - 31, 29, 321 - y);
      f("#fda935b2", x + 5, y - 26, 16, 316 - y);
      for (let j = 0; j < 19; j++)
        f(
          "#ffe775",
          x + 4 + ((j * 7) % 20),
          y - 24 + ((j * 5 + 2 * t) % 93),
          1 + (j % 3),
          6 + (j % 6),
        );
      box(c, x - 7, y - 43, 43, 18, "#823c42", "#ec703c");
      flare(c, x, y + 40, 60, "#ff7d248a");
    } else if (w === 5) {
      const a = x,
        b = y - 42 + Math.round(6 * Math.cos(t * 0.04));
      for (let j = -14; j <= 14; j++) {
        f("#72fcff99", a - 14 + Math.abs(j), b + j, 1, 1);
        f("#72fcff99", a + 14 - Math.abs(j), b + j, 1, 1);
      }
      disk(c, "#4478fc", a, b, 5);
      flare(c, a, b, 26, "#55fdffa6");
      f("#7afaffaa", a - 1, b + 14, 3, y - b - 14);
      f("#283c78", a - 6, y, 13, 290 - y);
      f("#65b9ef", a - 4, y, 2, 290 - y);
      box(c, a - 11, y - 4, 23, 8, "#325092", "#90ffff");
    }
  }
  if (w === 4 || w === 5)
    for (let i = 0; i < 38; i++)
      f(
        w === 4 ? "#ffd06a" : "#acd4ff",
        (i * 151 + Math.floor(t * 0.24)) % 512,
        285 - ((i * 23 + Math.floor(t * 0.63)) % 290),
        2,
        1 + (i % 3),
      );
}
export function pavement(w: number, ice: HTMLImageElement) {
  if (w === 0) return ice;
  const sheet = canvas(256, 160),
    f = brush(sheet),
    [, , far, near, lite, mid, dark] = region(w * 2).colors;
  f(dark, 0, 0, 256, 160);
  if (w === 1 || w === 3) {
    sheet.drawImage(ice, 0, 0, 256, 160, 0, 0, 256, 160);
    const pixels = sheet.getImageData(0, 0, 256, 160),
      d = pixels.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (d[i]! + d[i + 1]! + d[i + 2]!) / 765;
      const mix = (a: number, b: number, c: number) =>
        n < 0.6 ? a + ((b - a) * n) / 0.6 : b + ((c - b) * (n - 0.6)) / 0.4;
      if (w === 1) {
        d[i] = mix(27, 189, 255);
        d[i + 1] = mix(43, 90, 244);
        d[i + 2] = mix(68, 60, 171);
      } else {
        d[i] = mix(19, 83, 236);
        d[i + 1] = mix(24, 102, 248);
        d[i + 2] = mix(63, 159, 255);
      }
    }
    sheet.putImageData(pixels, 0, 0);
    if (w === 1)
      for (let i = 0; i < 256; i++) {
        f("#315c4b", i, 6, 1, 7 + ((i * 17) % 5));
        f("#52b743", i, 3, 1, 6 + (i % 3));
        f("#c2eb56", i, 2, 1, 3 + (i % 3));
      }
  } else
    for (let j = 0; j < 4; j++) {
      const x = j * 64;
      box(sheet, x, 23, 64, 104, near, far);
      for (let k = 0; k < 8; k++) {
        f(dark, x + 7, 34 + k * 6, 50, 5);
        f(far, x + 7, 34 + k * 6, 50, 1);
        f(mid, x + 11, 36 + k * 6, 3, 2);
      }
      for (let k = 0; k < 3; k++) {
        box(sheet, x + 5 + 18 * k, 87, 17, 49, dark, mid);
        f(near, x + 9 + 18 * k, 93, 5, 43);
      }
      box(sheet, x, 4, 64, 24, far, mid);
      for (let k = 0; k < 64; k++)
        f(k % 16 < 8 ? mid : dark, x + k, 10 + (k % 8), 1, 6);
      f(lite, x + 5, 23, 54, 2);
      for (let k = 0; k < 30; k++) f(dark + "55", x, 130 + k, 64, 1);
    }
  if (w === 4) {
    // The foundry has open refractory channels and double copper pipes.
    f("#271b37", 0, 6, 256, 154);
    for (let x = 0; x < 256; x += 64) {
      box(sheet, x, 6, 64, 15, "#713144", "#ea7b47");
      for (let i = 0; i < 5; i++) f("#ffb947", x + 12 + i * 9, 12, 6, 3);
      f("#9b2738", x + 6, 22, 52, 111);
      for (let k = 0; k < 42; k++) {
        const u = x + 6 + k;
        f("#f85525", u, 25, 1, 24 + Math.floor(Math.sin(k * 0.41) * 6));
        f("#ffb936", u, 25, 1, 9 + ((k * 23) % 8));
        if (k % 7 === 0) f("#ffed81", u, 27, 2, 6);
      }
      for (let j = 0; j < 2; j++) {
        const u = x + 2 + j * 46;
        f(ink, u, 19, 13, 102);
        f("#ac4a38", u + 2, 20, 8, 101);
        f("#ff9654", u + 4, 20, 3, 100);
        for (const v of [29, 57, 102])
          box(sheet, u - 2, v, 17, 8, "#602542", "#ff975e");
      }
      for (let i = 0; i < 5; i++)
        box(sheet, x + 13, 43 + i * 14, 35, 10, "#56213c", "#b63e37");
    }
  }
  if (w === 5) {
    // Faceted basalt and a branching, two-colour power bus.
    f("#131332", 0, 6, 256, 154);
    for (let x = 0; x < 256; x += 64) {
      for (let i = 0; i < 64; i++) {
        const d = Math.abs(i - 32);
        f("#332965", x + i, 7, 1, 94 - d);
        f("#48398c", x + i, 8, 1, 52 - d);
        f(i < 32 ? "#704fbd" : "#5031a0", x + i, 6, 1, 36 - d);
        f("#9772ff", x + i, 7, 1, 10 - Math.floor(d / 5));
        f("#48cfcf", x + i, 44 - d, 1, 2);
        f("#7953dd", x + i, 68 - d, 1, 3);
      }
      for (let j = 0; j < 3; j++) {
        disk(sheet, ink, x + 32, 25 + j * 21, 6);
        disk(sheet, "#6e5ddf", x + 32, 25 + j * 21, 4);
        disk(sheet, "#a8ffed", x + 32, 25 + j * 21, 2);
      }
    }
  }
  if (w === 2) {
    for (let x = 0; x < 256; x += 64) {
      for (let i = 0; i < 3; i++) {
        f("#161e4b", x + 5, 36 + 13 * i, 50, 8);
        f("#47668f", x + 6, 37 + 13 * i, 49, 2);
        f("#7afffe", x + 12, 37 + 13 * i, 4 + i * 5, 2);
      }
      f("#ba39ad", x + 57, 26, 3, 63);
      f("#ff8aca", x + 57, 27, 1, 43);
    }
  }
  if (w === 3 || w === 1) {
    for (let i = 0; i < 256; i++) {
      const h = Math.round(
        5 + Math.sin(i * 0.093) * 3 + Math.cos(i * 0.21) * 2,
      );
      f(w === 3 ? "#80b1d9" : "#804339", i, 12, 1, h + 2);
      f(w === 3 ? "#bfe6ff" : "#b76933", i, 9, 1, h);
      f(w === 3 ? "#f5fcff" : "#ffcf74", i, 8, 1, Math.ceil(h * 0.6));
    }
  }
  for (let j = 0; j < 90; j++)
    f("#070f3226", 0, 59 + j, 256, Math.ceil(j / 21));
  f(lite, 0, 0, 256, 3);
  if (w !== 1) f(mid, 0, 3, 256, 3);
  return sheet.canvas;
}
