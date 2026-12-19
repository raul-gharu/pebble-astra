import { harbour, type Harbour } from "../boss/harbour";
import { clamp, type Vec } from "../physics/math";
import { scenery } from "./scenery";

const floor = 189;
export function drawHarbour(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  vista: HTMLImageElement,
  draw: (frame: number, x: number, y: number) => void,
  e: Harbour,
  pos: Vec,
  reduced: boolean,
  victory: (x: number, y: number, tick: number) => void,
  quality: number,
) {
  const chase = e.phase === "chase",
    cx = chase ? Math.round(clamp(pos.x - 106, 0, harbour.chase.end - 164)) : 0;
  const tick = reduced ? 0 : e.clock,
    q = e.fraction;
  const paint = (
    colour: string,
    x: number,
    y: number,
    w: number,
    h: number,
  ) => {
    c.fillStyle = colour;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function stamp(n: number, x: number, y: number, a = 0, s = 1) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (a) c.rotate(a);
    if (s !== 1) c.scale(s, s);
    c.drawImage(sheet, 128 * n, 0, 128, 96, -64, -68, 128, 96);
    c.restore();
  }
  scenery(
    c,
    vista,
    46800 + (chase ? cx : 6960),
    -165,
    tick,
    reduced,
    262,
    quality,
  );
  paint("#67386d45", 0, 0, 424, floor);
  const ink = "#182246",
    light = "#fff3c3",
    ice = "#8eeaff",
    gold = "#ffb435";
  // Riveted iron girders and snow over the old port.
  function deck(x: number, y: number, w: number, h: number) {
    paint(ink, x, y, w, h);
    paint("#3c4575", x + 2, y + 5, w - 4, h - 7);
    paint("#65739b", x + 2, y + 6, w - 4, 2);
    paint(ice, x + 1, y + 1, w - 2, 4);
    paint("#f5ffff", x, y, w, 3);
    for (let k = 4; k < w - 6; k += 13) {
      paint("#202649", x + k, y + 9, 9, 3);
      paint(gold, x + k, y + 9, 5, 2);
      paint(ice, x + k, y + 4, 2, 1 + (k % 4));
    }
  }
  function post(x: number, h: number) {
    paint(ink, x - 5, floor - h, 10, h);
    paint("#496193", x - 3, floor - h, 5, h);
    for (let y = floor - h + 8; y < floor; y += 24) {
      paint(ink, x - 6, y, 12, 9);
      paint(gold, x - 5, y + 1, 10, 4);
    }
    paint(ink, x - 7, floor - h - 10, 14, 13);
    paint("#fe5063", x - 5, floor - h - 8, 10, 9);
    paint(light, x - 3, floor - h - 7, 5, 4);
    paint("#f1ffff", x - 7, floor - h - 10, 14, 2);
  }
  for (let i = -(cx % 72); i < 424; i += 72) {
    paint("#192147", i, floor, 72, 52);
    for (let j = 0; j < 17; j++) {
      for (const x of [i + 2 + j * 2, i + 66 - j * 2]) {
        paint("#394678", x, floor + 16 + j * 2, 6, 3);
        paint("#596094", x, floor + 16 + j * 2, 2, 2);
      }
    }
    paint("#48598c", i, floor, 6, 55);
    paint("#91a2bf", i + 2, floor + 23, 2, 2);
    deck(i, floor, 72, 16);
  }
  const warning = (x: number) => {
    for (const d of [-1, 1]) {
      for (let n = 0; n < 5; n++)
        paint("#f43d5c", x + d * (16 - n * 2) - 2, floor - 5 - n * 2, 5, 3);
    }
    paint(ink, x - 7, floor - 5, 14, 5);
    paint(gold, x - 5, floor - 4, 10, 3);
    stamp(11, x, floor - 23);
  };
  if (chase) {
    for (const x of harbour.chase.crates) deck(x - cx, floor - 42, 108, 16);
    for (const x of harbour.chase.grinders) {
      stamp(7, x - cx, floor - 11, tick * 0.055);
      stamp(11, x - cx, floor - 41);
    }
    for (const x of harbour.chase.hearts)
      if (!e.aid.includes(x)) draw(4, x - cx, floor - 22);
    draw(7, harbour.chase.end - cx, floor - 24);
    post(4 - cx, 104);
  } else {
    post(4, 131);
    post(420, 131);
    for (const x of harbour.arena.ledges) deck(x, floor - 54, 82, 14);
  }
  const x = e.craft.x - cx,
    y = floor + e.craft.y;
  const active = e.state === "tell" || e.state === "attack";
  if (active && e.pattern === "volley" && e.state === "tell")
    for (const t of e.targets) warning(t);
  if (active && e.pattern === "drill" && e.craft.y < -45) {
    paint("#ff564866", x - 14, y + 23, 28, Math.round(-e.craft.y - 23));
    warning(x);
  }
  if (e.state === "tell" && e.pattern === "sweep") {
    for (let u = 111; u < 318; u += 40) {
      for (let n = -5; n <= 5; n++)
        paint("#ff4658", u + Math.abs(n), floor - 22 + n, 6, 1);
      paint(light, u + 2, floor - 22, 3, 1);
    }
  }
  for (const b of e.missiles) {
    if (b.kind === "ball") warning(b.target - cx);
    stamp(b.kind === "ball" ? 6 : 8, b.x - cx, floor + b.y);
  }
  if (e.state === "defeat") {
    // Disassembly, recovered stones, then Pebble's victory pose.
    if (q < 0.5) {
      stamp(15, x + (reduced ? 0 : 480 * q), y - 360 * q, -q);
      if (!reduced)
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785;
          stamp(
            i === 1 ? 4 : 7,
            x + Math.cos(a) * 270 * q,
            y + Math.sin(a) * 210 * q - 155 * q + 320 * q * q,
            a + q * 6,
            0.5,
          );
        }
    }
    for (let n = 0; n < 7; n++) {
      const t = Math.min(1, q * 2),
        angle = (n - 3) * 0.42;
      const u = x + Math.sin(angle) * 106 * t,
        v = floor - 33 - (40 + Math.cos(angle) * 57) * t;
      draw(n % 4, u, v);
      if (!reduced && (tick + n * 8) % 54 < 14) stamp(9, u + 7, v - 7, 0, 0.45);
    }
    const t = clamp((q - 0.13) * 3, 0, 1);
    victory(
      pos.x + (x - pos.x) * t,
      floor +
        pos.y * (1 - t) -
        13 * t -
        (reduced ? 0 : 32 * Math.sin(Math.PI * t)),
      e.age,
    );
    return cx;
  }
  const hurt = e.state === "hurt",
    open = e.state === "exposed";
  if (!open && !hurt && e.craft.y < -39) {
    for (const d of [-1, 1]) {
      paint("#41edcd", x + 20 * d - 4, y + 19, 8, 5 + (tick % 5));
      paint("#fffbe0", x + 20 * d - 2, y + 19, 4, 4);
    }
  }
  stamp(
    hurt
      ? 2
      : open
        ? 14
        : e.state === "tell"
          ? 12
          : active
            ? 13
            : chase && tick % 132 < 20
              ? 1
              : 0,
    x,
    y,
  );
  if (chase || (active && e.pattern === "sweep"))
    stamp(4 + (Math.floor(tick / 6) % 2), x - 42, y);
  if (active && e.pattern === "drill")
    stamp(4 + (Math.floor(tick / 6) % 2), x, y + 14, -Math.PI / 2);
  if (open) {
    stamp(3, x, y, 0, 1.12);
    paint(ink, x - 26, y - 76, 52, 6);
    paint("#5affdc", x - 24, y - 74, Math.ceil(48 * (1 - q)), 2);
    for (const d of [-1, 1])
      stamp(9, x + 23 * d, y + Math.sin(tick / 10) * 6, 0, 0.46);
  }
  if (hurt && q < 0.44)
    for (let n = 0; n < 7; n++) {
      const a = n * 0.9;
      stamp(
        9,
        x + (23 + 87 * q) * Math.cos(a),
        y + (23 + 87 * q) * Math.sin(a),
        0,
        0.7 - q,
      );
    }
  return cx;
}
export const harbourFloor = floor;
