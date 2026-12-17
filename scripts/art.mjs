// Authored at a one-to-one pixel scale. No external art, fonts or drawing services.
import { sheet, rand } from "./pixels.mjs";
import "./portrait.mjs";
import "./lettering.mjs";
const snow = "faffff";
const sky = sheet(448);
const colors = [
  "2386d8",
  "2798e2",
  "32aae9",
  "47bbee",
  "63cdf3",
  "8adff8",
  "b3edfc",
  "d1f8fe",
];
colors.forEach((c, i) => sky.rect(0, i * 20, 448, 20, c));
for (let i = 1; i < 8; i++) {
  for (let x = 0; x < 448; x++)
    sky.rect(x, i * 20 - 1 - rand(3), 1, 5, colors[i]);
}
for (const [r, c] of [
  [33, "75d7f6"],
  [28, "94e8fa"],
  [24, "c6f4ff"],
  [21, "fff8ca"],
  [18, "fffde4"],
])
  sky.oval(271, 61, r, r, c);
function cloud(x, y, s) {
  const puffs = [
    [0, 0, 19, 4],
    [15, -4, 11, 8],
    [24, -9, 11, 10],
    [34, -4, 9, 6],
    [44, 0, 16, 3],
  ];
  for (const [dy, c] of [
    [3, "9cdef7"],
    [0, "d9f6fe"],
    [-3, snow],
  ]) {
    for (const [a, b, w, h] of puffs)
      sky.oval(
        x + a * s,
        y + (b + dy) * s,
        Math.ceil(w * s),
        Math.ceil(h * s),
        c,
      );
  }
  sky.rect(x - 30 * s, y + 4 * s, 110 * s, 2, "d9f6fe");
}
for (const p of [
  [3, 46, 1.5],
  [64, 19, 0.6],
  [175, 27, 0.45],
  [344, 63, 1.6],
  [240, 92, 1.1],
  [121, 103, 1.7],
  [-5, 108, 2],
  [375, 25, 0.45],
])
  cloud(...p);
for (let i = 0; i < 28; i++)
  sky.rect(rand(448), 14 + rand(115), 4 + rand(16), 1, "d1f9ff");
sky.save("backgrounds/sky");

const peaks = sheet(448);
function peak(x, y, w, near) {
  const base = 163;
  const [shade, mid, light, white] = near
    ? ["427abb", "61a7d8", "9ae1f8", "f0feff"]
    : ["7cb6e1", "9dd8f1", "c2edfe", "e8ffff"];
  const mountain = (color, ...coords) =>
    peaks.poly(
      color,
      ...coords.map((n, i) =>
        Math.round(i % 2 ? y + (n * (base - y)) / 100 : x + (n * w) / 100),
      ),
    );
  mountain(
    mid,
    -100,
    100,
    -48,
    51,
    -39,
    46,
    -22,
    21,
    -18,
    21,
    0,
    0,
    14,
    12,
    21,
    26,
    35,
    33,
    52,
    62,
    61,
    66,
    100,
    100,
  );
  mountain(
    shade,
    0,
    0,
    14,
    12,
    21,
    26,
    35,
    33,
    52,
    62,
    61,
    66,
    100,
    100,
    -15,
    100,
    4,
    68,
    -6,
    57,
    5,
    35,
    -5,
    36,
  );
  mountain(
    light,
    -92,
    92,
    -48,
    51,
    -39,
    46,
    -22,
    21,
    -18,
    21,
    0,
    0,
    -13,
    35,
    -34,
    54,
    -30,
    43,
  );
  mountain(light, -18, 86, 5, 35, -6, 57, 4, 68, -7, 67);
  mountain(mid, 35, 33, 52, 62, 61, 66, 87, 93, 47, 66);
  mountain(
    white,
    -51,
    54,
    -39,
    46,
    -22,
    21,
    -18,
    21,
    0,
    0,
    14,
    12,
    21,
    26,
    35,
    33,
    43,
    48,
    28,
    38,
    22,
    39,
    8,
    22,
    10,
    35,
    0,
    25,
    -10,
    46,
    -16,
    38,
    -33,
    63,
    -27,
    41,
  );
  mountain(white, -67, 73, -31, 48, -48, 67, -45, 60);
}
for (let x = -10; x < 495; x += 35) peak(x, 90 + rand(42), 65, false);
for (const [x, y, w] of [
  [12, 83, 66],
  [65, 110, 68],
  [164, 117, 60],
  [222, 95, 58],
  [350, 73, 80],
  [408, 87, 76],
])
  peak(x, y, w, true);
peaks.save("backgrounds/peaks");

const sea = sheet(448);
const { poly, rect, oval } = sea;
for (const [y, c] of [
  [156, "d0fffa"],
  [158, "57e7ed"],
  [164, "25cdde"],
  [178, "149fcf"],
  [192, "117dc1"],
  [213, "145fa8"],
])
  rect(0, y, 448, 240 - y, c);
for (let i = 0; i < 510; i++) {
  const x = rand(448),
    y = 158 + rand(82);
  rect(
    x,
    y,
    2 + rand(12),
    1,
    Math.abs(x - 270) < rand(45)
      ? "fffad2"
      : y < 177
        ? "9dfafa"
        : y < 197
          ? "38cce4"
          : "1c98cf",
  );
}
function cliff(x, y, w, h) {
  const shape = (c, ...p) =>
    poly(
      c,
      ...p.map((n, i) =>
        Math.round(i % 2 ? y + (h * n) / 100 : x + (w * n) / 100),
      ),
    );
  shape(
    "3264a3",
    0,
    96,
    6,
    29,
    23,
    18,
    35,
    4,
    55,
    7,
    69,
    0,
    82,
    10,
    88,
    35,
    93,
    41,
    100,
    100,
  );
  shape(
    "419ad1",
    0,
    96,
    6,
    29,
    23,
    18,
    35,
    4,
    55,
    7,
    43,
    59,
    39,
    31,
    30,
    74,
    25,
    80,
    23,
    45,
    13,
    66,
    10,
    96,
  );
  shape("6bdaec", 43, 88, 55, 7, 69, 0, 65, 46, 63, 31, 57, 74, 54, 39);
  shape(
    "224d8a",
    71,
    100,
    80,
    14,
    88,
    35,
    93,
    41,
    100,
    100,
    90,
    100,
    85,
    65,
    84,
    91,
    78,
    67,
  );
  shape(
    "c4faff",
    4,
    39,
    6,
    29,
    23,
    18,
    35,
    4,
    55,
    7,
    69,
    0,
    82,
    10,
    88,
    35,
    80,
    23,
    78,
    41,
    73,
    9,
    62,
    13,
    60,
    31,
    57,
    14,
    34,
    14,
    20,
    38,
    16,
    30,
  );
  shape(
    snow,
    5,
    30,
    23,
    18,
    35,
    4,
    55,
    7,
    69,
    0,
    82,
    10,
    85,
    22,
    71,
    7,
    67,
    9,
    53,
    15,
    36,
    12,
    28,
    23,
  );
  oval(x + w / 2, y + h, w * 0.6, 2, "b4ffff");
}
cliff(-27, 93, 67, 70);
cliff(29, 132, 55, 31);
cliff(306, 101, 50, 62);
cliff(390, 75, 66, 90);
poly(
  "3475ac",
  319,
  122,
  338,
  91,
  371,
  77,
  405,
  81,
  419,
  114,
  390,
  126,
  385,
  115,
  375,
  109,
  362,
  111,
  351,
  121,
  348,
  134,
);
poly(
  "69cce7",
  326,
  108,
  337,
  90,
  371,
  77,
  405,
  81,
  407,
  106,
  386,
  100,
  369,
  98,
  344,
  108,
  339,
  128,
);
poly(
  snow,
  330,
  105,
  337,
  90,
  371,
  77,
  405,
  81,
  408,
  94,
  392,
  86,
  378,
  91,
  374,
  102,
  369,
  88,
  344,
  96,
);
cliff(411, 123, 47, 54);
cliff(120, 143, 36, 17);
for (const [x, y, w] of [
  [58, 182, 20],
  [203, 172, 13],
  [152, 192, 25],
  [295, 186, 21],
  [33, 218, 32],
  [220, 229, 46],
  [377, 195, 19],
  [98, 166, 9],
]) {
  oval(x, y + 2, w + 5, 2, "34cee8");
  oval(x, y, w, 4, "65bacf");
  oval(x, y - 2, w, 3, snow);
  rect(x - w / 2, y - 1, w, 1, "bcf6ff");
}
sea.save("backgrounds/coast");

const front = sheet();
front.poly(
  "193e77",
  213,
  240,
  246,
  223,
  250,
  206,
  278,
  202,
  297,
  189,
  350,
  187,
  378,
  178,
  424,
  179,
  424,
  240,
);
for (let i = 0; i < 13; i++) {
  const x = 247 + 15 * i,
    y = 212 - i * 2;
  front.poly(
    i % 2 ? "3471b3" : "23518d",
    x,
    y,
    x + 15,
    y - 5,
    x + 15,
    y + 11,
    x + 8,
    y + 40,
    x + 6,
    y + 14,
    x - 5,
    y + 27,
  );
}
front.poly(
  "69ceea",
  235,
  220,
  252,
  203,
  296,
  189,
  350,
  187,
  378,
  178,
  424,
  179,
  424,
  207,
  391,
  214,
  386,
  235,
  380,
  212,
  338,
  220,
  320,
  217,
  294,
  224,
  292,
  237,
  287,
  220,
  258,
  219,
  249,
  232,
  249,
  219,
);
front.poly(
  "b9f5ff",
  236,
  219,
  247,
  203,
  296,
  186,
  351,
  186,
  378,
  177,
  424,
  178,
  424,
  202,
  391,
  207,
  368,
  205,
  335,
  216,
  310,
  212,
  285,
  219,
  265,
  215,
);
front.poly(
  snow,
  235,
  217,
  245,
  202,
  274,
  197,
  295,
  186,
  337,
  186,
  378,
  176,
  424,
  178,
  424,
  193,
  390,
  198,
  367,
  192,
  338,
  201,
  324,
  199,
  278,
  211,
  264,
  209,
);
front.oval(317, 192, 41, 5, "9fdcf7");
front.oval(316, 191, 32, 3, "69abda");
function ice(x, y, h, w) {
  front.poly(
    "2862a0",
    x - w,
    y,
    x - w,
    y - h + 7,
    x,
    y - h,
    x + w,
    y - h + 7,
    x + w,
    y,
  );
  front.poly(
    "55dded",
    x - w + 1,
    y,
    x - w + 1,
    y - h + 7,
    x,
    y - h + 1,
    x + 2,
    y - h + 9,
    x - 2,
    y,
  );
  front.poly(
    "d6ffff",
    x - w + 1,
    y - h + 7,
    x,
    y - h + 1,
    x + w,
    y - h + 7,
    x + 2,
    y - h + 10,
  );
  front.poly("83eff9", x + 2, y - h + 10, x + w, y - h + 7, x + 1, y - 6);
  front.oval(x, y, w + 2, 2, snow);
}
ice(403, 181, 46, 9);
ice(388, 187, 27, 7);
ice(420, 190, 34, 9);
ice(253, 204, 16, 4);
ice(262, 203, 25, 5);
front.save("backgrounds/ledge");
const glint = sheet(7, 9);
glint.poly(snow, 3, 0, 4, 3, 7, 4, 4, 5, 3, 9, 2, 5, 0, 4, 2, 3);
glint.rect(3, 0, 1, 9, snow);
glint.save("ui/glint");
