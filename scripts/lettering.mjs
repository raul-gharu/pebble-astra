import { sheet } from "./pixels.mjs";
// Seven-row block lettering. Each integer describes a five-pixel row.
const glyphs = {
  P: [30, 31, 27, 31, 30, 24, 24],
  E: [31, 31, 24, 30, 24, 31, 31],
  B: [30, 27, 27, 30, 27, 27, 30],
  L: [24, 24, 24, 24, 24, 31, 31],
  T: [31, 31, 4, 4, 4, 4, 4],
  H: [17, 17, 17, 31, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  G: [14, 17, 16, 23, 17, 17, 14],
  U: [17, 17, 17, 17, 17, 17, 14],
  I: [31, 4, 4, 4, 4, 4, 31],
};
const logo = sheet(222, 120);
const ink = "102b58",
  white = "ffffff";
function letters(text, left, top, size, color, edge = 0) {
  for (const [i, letter] of [...text].entries()) {
    const rows =
      size === 2 && letter === "P"
        ? [30, 17, 17, 30, 16, 16, 16]
        : size === 2 && letter === "E"
          ? [31, 16, 16, 30, 16, 16, 31]
          : glyphs[letter];
    if (!rows) continue;
    for (let y = 0; y < 7 * size; y++)
      for (let x = 0; x < 5 * size; x++) {
        if (!(rows[Math.floor(y / size)] & (16 >> Math.floor(x / size))))
          continue;
        const main = size === 6;
        const px =
          left +
          i * (size * 6 - (main ? 1 : 0)) +
          x +
          (main ? Math.floor((42 - y) / 8) : 0);
        const py = top + y + (main ? [0, -3, -5, -5, -3, 0][i] : 0);
        const c =
          color ||
          (y < 20 ? white : y < 25 ? "d2fbff" : y < 36 ? "84e6fe" : "50c4f6");
        logo.rect(
          px - edge,
          py - edge,
          edge * 2 + (main ? 1 : 2),
          edge * 2 + 1,
          c,
        );
      }
  }
}
for (const [dy, e, c] of [
  [6, 5, ink],
  [0, 5, ink],
  [4, 2, "1e66ad"],
  [0, 1, "209be4"],
  [0, 0, null],
])
  letters("PEBBLE", 6, 18 + dy, 6, c, e);
const { poly: p, rect: r } = logo;
for (const [x, y] of [
  [16, 17],
  [71, 12],
  [130, 12],
  [190, 17],
]) {
  logo.oval(x + 9, y, 10, 4, white);
  logo.oval(x + 1, y + 1, 7, 3, white);
  r(x + 4, y + 2, 3, 6, "cbf6ff");
}
for (const x of [15, 171]) {
  p(ink, x, 71, x + 35, 71, x + 35, 110, x, 110, x + 9, 91);
  p("b52446", x + 4, 74, x + 32, 74, x + 32, 107, x + 4, 107, x + 13, 91);
}
r(60, 62, 115, 5, ink);
r(37, 64, 148, 39, ink);
r(40, 67, 142, 31, "aa264c");
r(40, 67, 142, 27, "eb374d");
r(40, 67, 142, 3, "ff8166");
letters("THE PENGUIN", 46, 76, 2, "9c2345");
letters("THE PENGUIN", 46, 74, 2, white);
logo.save("ui/logo");
