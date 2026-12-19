import { sheet, rand } from "./pixels.mjs";
// A repeat spans sixteen 16 px columns. Sample the authored texture along the
// actual slope, cropping its lower edge at the bottom of a floating shelf.
const art = sheet(256, 480);
const ramps = [
  [
    "faffff",
    "d5f8ff",
    "8ce4ff",
    "49c6f5",
    "299ee0",
    "2771bd",
    "20549b",
    "1d3982",
    "142756",
  ],
  [
    "ecffff",
    "bafff5",
    "77eded",
    "25cece",
    "18acbd",
    "1578a6",
    "135488",
    "133873",
    "122759",
  ],
  [
    "fff5ff",
    "f0d9ff",
    "d8b6ff",
    "ad8df2",
    "8764cc",
    "5b52ba",
    "45458d",
    "322e74",
    "1b245a",
  ],
];
for (let j = 0; j < 3; j++) {
  const colors = ramps[j],
    top = j * 160;
  const r = (k, x, y, w, h) => art.rect(x, top + y, w, h, colors[k]);
  const p = (k, ...a) =>
    art.poly(colors[k], ...a.map((n, i) => (i % 2 ? n + top : n)));
  r(8, 0, 0, 256, 160);
  for (let pass = 0; pass < 3; pass++) {
    const a = pass === 0 ? 6 : pass === 1 ? 4 : 2,
      base = [67, 30, 9][pass];
    for (let u = -16; u < 256;) {
      const w = 12 + rand(21),
        y = base + rand(pass === 0 ? 55 : pass === 1 ? 38 : 17),
        gap = rand(7),
        mid = u + Math.floor(w * 0.44);
      p(a + 1, u, 0, u + w + 4, 0, u + w, y - 6, mid, y + 17 + gap, u, y);
      p(a, u, 0, mid + 4, 0, mid, y + 15 + gap, u + 2, y - 2);
      p(a - 1, u + 2, 0, mid + 1, 0, u + 6, y - 11, u + 2, y - 5);
      p(a + 2, mid, y + 14, mid + 4, y - 14, u + w - 2, 17, u + w - 5, y - 4);
      if (pass === 2) {
        p(1, u + 2, 6, u + 6, 6, u + 4, y + 7, u + 2, y - 7);
        r(0, u + 3, 8, 1, rand(10) + 3);
      }
      u += w;
    }
  }
  for (let i = 0; i < 256; i++) {
    const y =
      7 +
      Math.round(
        Math.cos((i * Math.PI) / 16) + 1.5 * Math.cos((i * Math.PI) / 8),
      );
    r(2, i, 0, 1, y + 3);
    r(1, i, 0, 1, y);
    r(0, i, 0, 1, 4 + Math.floor(y / 4));
  }
  for (let n = 0; n < 53; n++) {
    const x = rand(255),
      y = 12 + rand(59);
    r(y > 38 ? 4 : 1, x, y, 1, 2);
    if (n % 5 === 0) {
      r(0, x, y - 1, 1, 5);
      r(0, x - 1, y + 1, 3, 1);
    }
  }
}
art.save("backgrounds/cliffs");
// Rock gardens, kelp, snow-laden evergreens and broken glacial teeth.
// Each item has a four-frame swaying cycle, bottom-centred on its own cell.
const a = sheet(64 * 8, 64 * 4);
const ink = "1d4675",
  ice = "a9f3ff",
  white = "f6ffff",
  mint = "50dccc",
  berry = "d896f8",
  lilac = "8252c3";
for (let f = 0; f < 4; f++)
  for (let k = 0; k < 8; k++) {
    const x = 32 + 64 * k,
      y = 62 + 64 * f,
      bend = [0, 1, 0, -1][f];
    const p = (c, ...v) =>
      a.poly(c, ...v.map((v, i) => Math.round(v) + (i % 2 ? y : x)));
    const r = (u, v, w, h, c) => a.rect(x + u, y + v, w, h, c);
    const o = (u, v, w, h, c) => a.oval(x + u, y + v, w, h, c);
    function blade(u, v, h, d, c, hi) {
      p(
        ink,
        u - 3,
        v,
        u - 3 + d * 0.5,
        v - h * 0.6,
        u + d,
        v - h,
        u + 3 + d * 0.5,
        v - h * 0.5,
        u + 3,
        v,
      );
      p(
        c,
        u - 2,
        v,
        u - 2 + d * 0.5,
        v - h * 0.6,
        u + d,
        v - h + 1,
        u + 2 + d * 0.5,
        v - h * 0.5,
        u + 2,
        v,
      );
      p(hi, u, v, u - 1 + d * 0.5, v - h * 0.55, u + d, v - h + 1);
    }
    function rock(u, w, h) {
      p(
        ink,
        u - w,
        0,
        u - w + 2,
        -h * 0.6,
        u - 2,
        -h,
        u + w - 3,
        -h + 2,
        u + w,
        0,
      );
      p("368ac2", u - w + 2, 0, u - 3, -h, u + w * 0.5, -h + 4, u + 3, 0);
      p(
        ice,
        u - w,
        -h * 0.4,
        u - w + 2,
        -h * 0.75,
        u - 1,
        -h - 1,
        u + w * 0.75,
        -h + 1,
        u + w - 2,
        -h * 0.55,
        u - 3,
        -h * 0.33,
      );
      p(
        white,
        u - w + 1,
        -h * 0.45,
        u - w + 4,
        -h * 0.85,
        u - 2,
        -h - 1,
        u + w - 3,
        -h + 1,
        u + 3,
        -h * 0.52,
      );
    }
    if (k === 0 || k === 1) {
      rock(5, 14, 9);
      rock(-10, 7, 6);
      for (let i = -2; i <= 2; i++) {
        const d = i * 4 + bend,
          h = 21 - i * i * 2 + (i % 2) * 4;
        blade(i * 3, -2, h, d, "218ca4", mint);
        if (k === 1) {
          o(i * 3 + d, -h - 2, 3, 3, lilac);
          o(i * 3 + d, -h - 3, 2, 2, berry);
          r(i * 3 + d, -h - 5, 1, 2, white);
        }
      }
    } else if (k === 2 || k === 3) {
      const aqua = k === 2 ? "388caf" : "3076b7";
      for (const [u, h, w, d] of [
        [-8, 33, 10, -6],
        [4, 48, 12, 7],
        [14, 24, 8, 5],
        [-15, 14, 8, 0],
      ]) {
        p(
          ink,
          u - w,
          0,
          u + d - w + 2,
          -h + 9,
          u + d + 2,
          -h,
          u + d + w,
          -h + 8,
          u + w,
          0,
        );
        p(
          aqua,
          u - w + 2,
          0,
          u + d - w + 3,
          -h + 10,
          u + d + 2,
          -h + 2,
          u + d + w - 2,
          -h + 8,
          u + w - 2,
          0,
        );
        p(
          k === 2 ? "49c7d7" : "9993ef",
          u - w + 2,
          0,
          u + d - w + 2,
          -h + 8,
          u + d + 2,
          -h + 2,
          u + 1,
          -5,
        );
        p(
          ice,
          u + d - w + 1,
          -h + 10,
          u + d + 2,
          -h,
          u + d + w,
          -h + 8,
          u + d,
          -h + 15,
        );
        p(
          white,
          u + d - w + 2,
          -h + 10,
          u + d + 2,
          -h + 1,
          u + d + 5,
          -h + 4,
          u + d,
          -h + 12,
        );
        if (f === 2) r(u + d, -h + 5, 1, 6, white);
      }
      rock(0, 14, 9);
    } else if (k === 4 || k === 5) {
      const scale = k === 4 ? 1 : 0.67;
      r(-2, -27, 5, 27, ink);
      for (let i = 0; i < 4; i++) {
        const v = (-5 - i * 11) * scale,
          w = (18 - i * 3) * scale,
          h = 23 * scale;
        const d = i * bend * 0.65;
        for (const [off, c] of [
          [0, "1e5379"],
          [-3, "2c92a5"],
          [-7, ice],
          [-10, white],
        ]) {
          const z = w + off * 0.57;
          p(
            c,
            -z + d,
            v + off,
            d,
            v - h - 2,
            d + z,
            v + off - 1,
            d + 6,
            v + off - 2,
            d + 3,
            v + off + 3,
            d - 4,
            v + off - 1,
          );
        }
      }
      rock(-6, 11, 6);
    } else if (k === 6) {
      for (let i = -3; i <= 3; i++) {
        const h = 33 - i * i * 2 + (i % 2) * 8;
        blade(
          i * 3,
          0,
          h,
          i * 4 + bend * 3,
          i % 2 ? "2ba1ae" : "2185bd",
          i % 2 ? mint : ice,
        );
      }
      for (let i = -1; i <= 1; i++) {
        blade(i * 7, 0, 15, i * 6 + bend, "c057a7", berry);
      }
    } else {
      for (let i = 0; i < 3; i++)
        rock(-16 + i * 16, 12, 10 + (i === 1 ? 9 : 0));
    }
  }
a.save("backgrounds/shore");
const icons = sheet(48, 16);
for (const x of [0, 16]) {
  const c = x ? "38537c" : "ff4769";
  for (const [inset, color] of [
    [0, x ? "aacde8" : "8b274f"],
    [1, c],
  ]) {
    for (const u of [4, 11]) icons.oval(x + u, 5, 4 - inset, 4 - inset, color);
    icons.poly(
      color,
      x + inset,
      5,
      x + 15 - inset,
      5,
      x + 14 - inset,
      9,
      x + 8,
      16 - inset,
      x + 1 + inset,
      9,
    );
  }
  if (!x) {
    icons.rect(3, 3, 3, 2, "fff5ed");
    icons.rect(2, 5, 2, 1, "ffb7c1");
    icons.rect(6, 11, 4, 1, "e32664");
  }
}
icons.poly("ba1e69", 32, 6, 36, 1, 43, 1, 47, 6, 45, 12, 39, 16, 34, 12);
icons.poly("ff4685", 33, 6, 37, 2, 43, 2, 46, 6, 39, 14);
icons.poly("ff9bbb", 33, 6, 37, 1, 43, 2, 42, 6, 37, 10);
icons.poly("fffdee", 34, 6, 37, 2, 40, 2, 37, 6);
icons.rect(43, 7, 2, 2, "ffacc7");
icons.save("ui/vitals");
