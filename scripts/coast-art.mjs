import { sheet } from "./pixels.mjs";
const art = sheet(16 * 48, 48);
const ink = "13254e",
  white = "fffef1",
  gold = "ffca47",
  rose = "ef3659",
  teal = "35ded5",
  sky = "a0edff",
  steel = "516590";
for (let i = 0; i < 16; i++) {
  const x = 48 * i + 24;
  const rect = (u, v, w, h, c) => art.rect(x + u, v + 24, w, h, c);
  const oval = (u, v, w, h, c) => art.oval(x + u, v + 24, w, h, c);
  const poly = (c, ...a) =>
    art.poly(c, ...a.map((n, j) => n + (j % 2 ? 24 : x)));
  if (i < 4) {
    const [base, shade, light] = [
      ["f82285", "9a175a", "ff9db9"],
      ["ffc132", "d25428", "fff48b"],
      ["25e3ac", "0e7f83", "9effd8"],
      ["ad68ff", "5f32b3", "ecbeff"],
    ][i];
    poly(ink, -7, -2, -4, -7, 4, -7, 8, -2, 6, 5, 1, 8, -5, 6);
    poly(shade, -6, -2, -3, -6, 4, -6, 7, -2, 5, 4, 1, 6, -4, 5);
    poly(base, -5, -2, -3, -5, 4, -5, 5, 0, 1, 5, -4, 3);
    poly(light, -6, -2, -3, -6, 4, -6, 1, -2, -3, 2);
    poly(white, -4, -2, -2, -5, 1, -5, -1, -2);
    rect(3, 1, 2, 2, light);
  } else if (i === 4) {
    for (const [k, c] of [
      [0, ink],
      [1, rose],
    ]) {
      oval(-4, -3, 5 - k, 5 - k, c);
      oval(4, -3, 5 - k, 5 - k, c);
      poly(c, -9 + k, -3, 9 - k, -3, 8 - k, 2, 0, 10 - k, -8 + k, 2);
    }
    rect(-6, -5, 4, 2, white);
    rect(-2, 5, 5, 1, "c0204e");
  } else if (i <= 7) {
    rect(-4, -19, 5, 42, ink);
    rect(-3, -18, 2, 39, white);
    oval(-2, -18, 4, 4, ink);
    oval(-2, -18, 3, 3, i === 6 ? teal : gold);
    rect(-9, 19, 16, 5, ink);
    rect(-7, 19, 12, 2, sky);
    if (i === 7) {
      rect(0, -16, 22, 16, ink);
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 3; k++)
          if ((j + k) % 2 === 0) rect(1 + j * 5, -15 + k * 5, 5, 5, white);
    } else {
      poly(ink, 0, -16, 22, -16, 16, -7, 22, 2, 0, 2);
      poly(i === 5 ? rose : "08b9b1", 1, -14, 19, -14, 14, -7, 19, 0, 1, 0);
      if (i === 5) {
        rect(5, -11, 6, 7, white);
        rect(7, -13, 2, 11, white);
      } else poly(white, 2, -7, 4, -9, 7, -6, 12, -12, 14, -10, 7, -2);
    }
  } else if (i <= 10) {
    const c = i === 8 ? "ef7141" : i === 9 ? "934cd3" : "08abae";
    if (i === 8) {
      rect(-12, 3, 25, 8, ink);
      rect(-10, 5, 21, 4, steel);
      for (let j = -8; j < 12; j += 6) rect(j, 6, 3, 2, sky);
      poly(ink, -19, 10, -14, -2, -9, -2, -9, 10);
      poly(gold, -17, 8, -13, 0, -12, 0, -12, 8);
    } else if (i === 9) {
      for (let j = 0; j < 3; j++) {
        rect(-5, j * 3, 11, 3, ink);
        rect(-4, j * 3, 9, 1, gold);
      }
      rect(-9, 8, 19, 4, ink);
      rect(-7, 8, 15, 2, "e191ff");
      rect(-1, -16, 2, 8, ink);
      oval(0, -16, 3, 3, ink);
      oval(0, -16, 2, 2, gold);
    } else {
      poly(ink, 9, -1, 18, -10, 17, 0, 19, 8, 9, 3);
      poly(teal, 10, 0, 16, -6, 15, 0, 17, 6);
      poly(ink, -4, -6, 3, -15, 7, -5);
      poly(gold, -2, -6, 3, -12, 5, -6);
    }
    const y = i === 9 ? -5 : -2;
    oval(0, y, 13, 9, ink);
    oval(0, y - 1, 12, 7, c);
    rect(-7, y - 7, 10, 2, white);
    rect(-12, y - 3, 18, 7, ink);
    rect(-9, y - 2, 3, 4, gold);
    rect(-3, y - 2, 3, 4, gold);
    rect(8, y - 1, 3, 3, steel);
    if (i === 10) poly(ink, -3, 4, 8, 2, 10, 9, 1, 7);
  } else if (i === 11) {
    for (let u = -18; u < 18; u += 12) {
      poly(ink, u, 8, u + 6, -9, u + 12, 8);
      poly(rose, u + 2, 6, u + 6, -6, u + 10, 6);
      rect(u + 5, 0, 2, 5, "ffcb9a");
    }
    rect(-18, 6, 36, 3, ink);
  } else if (i === 12 || i === 13) {
    for (const [v, h, w] of [
      [-11, 23, 5],
      [9, 29, 6],
      [-2, i === 12 ? 43 : 19, 7],
    ]) {
      const y = 23 - h;
      poly("3876b1", v - w, 23, v - w, y + 7, v, y, v + w, y + 7, v + w, 23);
      poly(
        i === 12 ? "64e7ff" : "dd97ff",
        v - w + 1,
        23,
        v - w + 1,
        y + 7,
        v,
        y + 1,
        v + 2,
        y + 10,
        v - 1,
        23,
      );
      poly(
        "eeffff",
        v - w + 1,
        y + 7,
        v,
        y + 1,
        v + w - 1,
        y + 7,
        v + 2,
        y + 10,
      );
    }
    oval(0, 22, 18, 2, white);
  } else if (i === 14) {
    rect(-3, 3, 6, 21, ink);
    rect(-1, 4, 2, 19, steel);
    poly(ink, -17, -12, 6, -12, 19, -2, 6, 9, -17, 9);
    poly(gold, -15, -10, 6, -10, 16, -2, 5, 7, -15, 7);
    poly(ink, -10, -4, 0, -4, 0, -9, 10, -2, 0, 5, 0, 0, -10, 0);
  } else {
    oval(0, 0, 6, 7, ink);
    rect(-1, -4, 3, 5, gold);
    rect(-1, 2, 3, 2, gold);
  }
}
art.save("ui/coast");
