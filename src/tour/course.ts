import {
  Path,
  Terrain,
  frame,
  offset,
  type Block,
  type Box,
} from "../physics/surfaces.ts";
import { floor, track } from "../levels/frostfall-coast/geometry.ts";
import { buildCrossing, type Crossing } from "./crossings.ts";
import { region } from "./atlas.ts";
import type { Vec } from "../physics/math.ts";

export type Loot = "fish" | "triple" | "rapid" | "shield" | "heart" | "pearl";
export type Kind = "scout" | "wing" | "sentry" | "guard" | "sub" | "hunter";
export type Fixture =
  | "spring"
  | "boost"
  | "grate"
  | "fan"
  | "belt"
  | "jet"
  | "beam"
  | "spikes"
  | "wall"
  | "crate"
  | "arch";
type Feature = Box & { kind: Fixture; block?: Block };
type Loop = Vec & { r: number; coil: boolean };
type Lake = {
  start: number;
  end: number;
  water: number;
  bed: Path;
  wet: boolean;
};
const end = (p: Path) => {
  const e = p.edges.at(-1)!;
  return frame(e, e.length).point;
};
function incline(path: Path, r: number, a: number, l: number) {
  path.arc(r, -a).line(l, "ice").arc(r, a);
}
// Crest profiles, in travel order. Each column maps to one landing.
// The first shelf is shared with the gallery's aimed launch.
// prettier-ignore
const ridges=[
 [54,102,102,60,66,118,87,54],[54,90,124,91,49,83,129,98],
 [54,83,58,96,114,61,97,68],[54,95,126,82,61,118,77,121],
 [54,106,71,111,69,92,140,93],[54,91,131,109,54,87,121,69],
 [54,77,116,63,103,144,86,61],[54,103,75,121,88,56,97,147],
 [54,73,108,118,56,85,106,132],[54,104,126,76,89,116,68,93],
 [54,84,125,79,58,111,74,120],[54,100,63,115,133,91,128,78]
];
// prettier-ignore
const ridgeFlights=[
 [88,121,94,61,41],[102,79,48,92,121],
 [80,50,83,129,76],[94,122,75,115,66],
 [112,69,108,132,91],[115,130,77,111,59],
 [103,72,114,86,47],[103,135,88,52,95],
 [84,123,81,104,141],[109,74,116,138,89],
 [74,102,136,89,118],[101,64,116,80,125]
];
// Left wall, shaft width, takeoff lip and prize deck for acts with a vault.
const shafts: Partial<Record<number, [number, number, number, number]>> = {
  0: [422, 96, 186, 227],
  2: [403, 115, 157, 208],
  3: [438, 90, 193, 248],
  4: [418, 106, 165, 219],
  5: [451, 78, 180, 231],
  7: [410, 100, 202, 255],
  8: [434, 86, 174, 223],
  9: [440, 116, 198, 250],
  10: [427, 94, 171, 228],
  11: [453, 81, 207, 259],
};
// The width, height and slide exit of the sealed rooms follow each skyline.
const rooms: Partial<Record<number, [number, number, number, number]>> = {
  0: [496, 87, 455, 1420],
  1: [536, 105, 505, 1510],
  2: [451, 73, 548, 1370],
  4: [485, 100, 393, 1316],
  5: [547, 119, 487, 1435],
  9: [501, 96, 551, 1468],
  10: [528, 82, 431, 1405],
  11: [465, 111, 534, 1533],
};
export function course(id: number) {
  const w = id >> 1,
    route = region(id).routes[id % 2]!;
  const main = new Path("tour", 0, 0),
    paths = [main],
    blocks: Block[] = [],
    lakes: Lake[] = [],
    loops: Loop[] = [],
    features: Feature[] = [],
    water: Box[] = [];
  const loot: (Vec & { kind: Loot; slot: number })[] = [],
    saveKinds: Loot[] = [],
    enemies: (Vec & { kind: Kind })[] = [],
    hints: (Vec & { label: string })[] = [],
    flags: number[] = [];
  // Version 1 checkpoints store positions in the original pickup sequence.
  // Keep retired slots in the save index only. Never recycle one for a new prize.
  function retire(kind: Loot) {
    saveKinds.push(kind);
  }
  function item(x: number, y: number, kind: Loot = "fish", placed = true) {
    const slot = saveKinds.length;
    saveKinds.push(kind);
    if (placed) loot.push({ x, y, kind, slot });
  }
  function school(x: number, y: number, n: number, h = 0) {
    for (let i = 0; i < n; i++) {
      const u = x + i * 30;
      // Give the first stretch breathing room, especially on parallel paths.
      const spacing =
        u < 1250 && y < -50 ? 3 : u < (flags[0] ?? Infinity) ? 2 : 1;
      item(
        u,
        y - Math.sin((Math.PI * i) / (n - 1)) * h,
        "fish",
        i % spacing === 0,
      );
    }
  }
  let lastApproach = 0;
  const bot = (x: number, y: number, kind: Kind) =>
    enemies.push({ x, y, kind });
  const feature = (kind: Fixture, x: number, y: number, width = 32, h = 12) =>
    features.push({ x, y, w: width, h, kind });
  const hint = (x: number, label: string, y = 0) => hints.push({ x, y, label });
  function block(
    x: number,
    y: number,
    width: number,
    h: number,
    options: Partial<Block> = {},
  ) {
    const b = { id: "deck" + blocks.length, x, y, w: width, h, ...options };
    blocks.push(b);
    return b;
  }
  function crack(x: number, y: number, kind: "wall" | "crate") {
    const b = block(x, y, kind === "wall" ? 26 : 28, kind === "wall" ? 78 : 28);
    features.push({ ...b, kind, block: b });
  }
  const land = (n: number) => main.line(n, w === 0 || w === 3 ? "ice" : "rock");
  const species: Kind[] = ["scout", "sub", "sentry", "hunter", "guard", "wing"];
  const local = species[w]!;
  land(1210 + id * 19);
  // A different launch line at each port. The first bay teaches basic fire.
  if (id) {
    const upper = -52 - (id % 3) * 3;
    block(322, upper, 155, 15, { oneWay: true });
    block(546, upper - 35, 211, 15, {
      oneWay: true,
      ...(w === 3 ? { cycle: 345 } : {}),
    });
    school(349, upper - 17, 4, 8);
    school(563, upper - 53, 5, 16);
    retire(w % 2 ? "shield" : "rapid");
    if (w === 2 || w === 5) bot(834, -96, "wing");
    if (w === 3 || w === 1) feature(w === 1 ? "jet" : "fan", 232, -7, 45, 7);
  }
  hint(
    55,
    id
      ? region(id).name + "  •  Act " + ((id % 2) + 1)
      : "Fire with X or J  •  Hold to keep shooting",
  );
  school(170, -16, 6, id % 2 ? 36 : 15);
  bot(477, -15, id % 2 ? "guard" : "scout");
  crack(662, -28, "crate");
  retire(id % 3 === 2 ? "rapid" : "triple");
  hint(745, "Hold Slide to charge  •  Release to dash");
  school(795, -18, 6, 40);
  feature(w === 4 ? "belt" : "boost", 1035, -7, w === 4 ? 152 : 58, 7);
  const startX = () => Math.round(end(main).x);
  const crossings: Crossing[] = [];
  let forks = 0;
  for (const [i, k] of [...route].entries()) {
    if (
      i === Math.floor(route.length / 3) ||
      i === Math.floor((2 * route.length) / 3)
    ) {
      flags.push(startX() + 90);
      land(270);
    }
    const crossing = buildCrossing(id, i, startX(), blocks);
    if (crossing) {
      crossings.push(crossing);
      land(1560);
    }
    const x = startX();
    if (i === route.length - 1) lastApproach = x - 70;
    switch (k) {
      case "L":
      case "C": {
        const coil = k === "C";
        hint(
          x,
          coil ? "Double helix  •  Hold right" : "Keep running down the ice",
        );
        land(110);
        main.arc(290, -0.57).line(330, "ice").arc(180, 0.57).line(160, "ice");
        for (let n = 0; n < (coil ? 2 : 1); n++) {
          const a = end(main),
            r = coil ? 62 + 10 * n + w : 76 + (id % 4) * 4;
          loops.push({ ...a, r, coil });
          for (let j = 1; j <= 12; j++) {
            const t = (Math.PI * 2 * j) / 13;
            item(
              a.x + (r - 14) * Math.sin(t),
              a.y - r + (r - 14) * Math.cos(t),
            );
          }
          main
            .arc(r, Math.PI * 2, "ice", "loop")
            .line(n === 0 && coil ? 205 : 200, "ice");
        }
        main.arc(180, 0.57).line(330, "ice").arc(290, -0.57);
        land(260);
        break;
      }
      case "D":
      case "H": {
        const a = k === "H" ? -0.32 - 0.015 * w : 0.54 + 0.016 * w;
        incline(main, 230, a, k === "H" ? 185 + 12 * w : 290 + 18 * w);
        land(170);
        incline(main, 230, -a, k === "H" ? 185 + 12 * w : 290 + 18 * w);
        land(410);
        const tail = startX();
        bot(tail - 183, -15, i % 2 ? "guard" : "scout");
        break;
      }
      case "F":
      case "B": {
        const wet = k === "F" || w === 1;
        const length = (wet ? 2940 : 2370) + w * 66 + i * 18;
        const b = new Path("channel" + forks++, x, 0);
        incline(b, 140, 0.39, 448);
        const width = end(b).x - x,
          depth = end(b).y;
        b.line(length - 2 * width, "rock");
        incline(b, 140, -0.39, 448);
        paths.push(b);
        lakes.push({ start: x, end: x + length, water: 65, bed: b, wet });
        if (wet) water.push({ x, y: 65, w: length, h: depth + 10 });
        hint(
          x + 110,
          wet
            ? "Jump for the ridge  •  Down for the reef"
            : "Jump for the ridge  •  Down for the cave",
        );
        feature("grate", x + 339, 0, 228, 20);
        for (let j = 0; j < 8; j++) {
          const u = x + 300 + j * (w === 2 ? 296 : 279),
            v = -ridges[id]![j === 0 || forks === 1 ? j : 8 - j]!;
          if (j === 5) feature("boost", u + 89, v - 7, 62, 7);
          if (j === 7) retire("shield");
          block(u, v, 202, 16, {
            oneWay: true,
            ...(!wet && j % 2
              ? { cycle: 305 }
              : j === 6
                ? { motion: { period: 2.4, travel: { x: 28, y: 0 } } }
                : {}),
          });
          school(u + 16, v - 18, 6, 10);
          if (j === 2) item(u + 74, v - 51, "pearl");
          if (j === 4) bot(u + 95, v - 16, "scout");
        }
        school(x + 665, depth - 18, 7, 35);
        for (let j = 0; j < 3; j++)
          bot(
            x + 910 + j * 360,
            depth - (wet ? 58 : 15),
            wet ? "sub" : "guard",
          );
        retire("rapid");
        item(x + 1540, depth - 22, "heart", flags.length > 0);
        for (let r = 0; r < 2; r++) {
          school(x + 970 + r * 640, -19, 7, 44);
          bot(x + 860 + 660 * r, -15, r ? "sentry" : "scout");
        }
        if (w === 1) feature("jet", x + 600, 100, length - 1250, 50);
        if (!wet) {
          feature("spring", x + 1320, depth - 12);
          block(x + 1410, depth - 75, 200, 16, { oneWay: true });
        }
        land(length + 180);
        break;
      }
      case "V": {
        hint(x, "Spring up  •  Jump off walls for the vault");
        feature("spring", x + 230, -12);
        // Keep a running line beneath the chimney. Narrower shafts reward
        // alternating jumps, wider shafts leave room for a downward shot.
        const [left, gap, lip, reach] = shafts[id]!;
        const right = left + 24 + gap;
        block(x + left, -lip, 24, lip - 64);
        block(x + right, -reach - 43, 24, reach - 25);
        block(x + left - 100, -lip + 2, 100, 15, { oneWay: true });
        block(x + right + 24, -reach, 212, 16, { oneWay: true });
        school(x + left - 87, -lip - 17, 3);
        item(x + right + 46, -reach - 23, "pearl");
        retire("shield");
        block(x + 785, -112, 164, 16, {
          oneWay: true,
          motion: {
            period: id % 2 ? 2.46 : 2.86,
            travel: { x: w === 2 || w === 5 ? 28 : 0, y: 38 + 4 * w },
            orbit: w === 5,
            swing: w === 2,
          },
        });
        bot(x + 925, -15, "hunter");
        school(x + 375, -19, 6);
        feature("spring", x + 1130, -12);
        school(x + 1175, -104, 7, 54);
        block(x + 1370, -88, 325, 16, {
          oneWay: true,
          ...(id % 2 ? { cycle: 260 } : {}),
        });
        retire("rapid");
        bot(x + 1570, -113, "wing");
        land(1890);
        break;
      }
      case "T": {
        hint(x, "Break the blue seal to find the cache");
        feature("spring", x + 175, -12);
        const [seal, rise, width, exit] = rooms[id]!;
        block(x + seal - 130, -rise, width + 337, 20, { oneWay: true });
        crack(x + seal, -rise - 78, "wall");
        block(x + seal, -rise - 95, width, 17, { oneWay: true });
        item(x + seal + 132, -rise - 21, "pearl");
        school(x + seal + 191, -rise - 21, 7);
        retire("triple");
        feature("arch", x + seal + 27, -rise - 78, width - 27, 78);
        bot(x + 635, -15, "guard");
        school(x + 820, -18, 7);
        hint(x + exit - 280, "Slide under  •  Or jump over");
        block(x + exit, -54, 243, 35);
        school(x + exit + 35, -9, 6);
        land(1910);
        break;
      }
      case "R": {
        hint(x, "Ride the launch pads");
        feature("boost", x + 106, -7, 55, 7);
        feature("spring", x + 380, -12);
        school(x + 490, -95, 8, 66);
        for (let j = 0; j < 5; j++) {
          const u = x + 651 + j * (218 + w * 4),
            v = -ridgeFlights[id]![j]!;
          block(u, v, 165, 16, {
            oneWay: true,
            ...(j === 3
              ? {}
              : w === 2 || w === 5
                ? {
                    motion: {
                      period: 2.8,
                      travel: { x: 24, y: 17 },
                      orbit: w === 5,
                      swing: w === 2,
                    },
                  }
                : { cycle: 330 - j * 11 }),
          });
          school(u + 17, v - 17, 5, 9);
          if (j === 3) feature("boost", u + 56, v - 7, 64, 7);
        }
        bot(x + 953, -15, "sentry");
        bot(x + 1530, -15, "scout");
        retire("shield");
        land(1830);
        break;
      }
      case "S":
      case "G": {
        const mode: Fixture[] = ["boost", "jet", "beam", "fan", "belt", "beam"];
        const sign = [
          "Ride the blue ice",
          "Catch the island updraft",
          "Jump the cargo scanners",
          "Ride the snow squall",
          "Watch the furnace vents",
          "Slip between the lasers",
        ];
        hint(x, sign[w]!);
        for (let j = 0; j < 4; j++) {
          const spacing =
            k === "G"
              ? [280, 702, 1360, 1730]
              : id % 2
                ? [210, 847, 1223, 1818]
                : [320, 775, 1310, 1775];
          const px = x + spacing[j]!;
          feature(mode[w]!, px, -8, w === 4 ? 298 : 80, 8);
          if (w === 4 || w === 5 || k === "G")
            feature("spikes", px + 100, -13, 32, 13);
          bot(
            px + 246,
            local === "wing" ? -70 : -15,
            local === "sub" ? "scout" : local,
          );
          school(px + 33, -22, 6, 60);
          if (w === 1 || w === 3) {
            block(px + 154, -98, 240, 18, { oneWay: true });
            item(px + 274, -119, j === 2 ? "pearl" : "fish");
          }
        }
        land(2320);
        break;
      }
      default:
        throw Error("Unknown section " + k);
    }
  }
  // Optional stunt line and a forgiving low road. Append after the old course
  // so legacy collectible indices and checkpoint locations stay stable.
  const approach = startX();
  land(420);
  if (w === 0) {
    incline(main, 190, -0.48, 230);
    land(320);
    incline(main, 190, 0.48, 230);
  } else if (w === 3) {
    for (let i = 0; i < 2; i++) {
      incline(main, 125, 0.35, 120);
      incline(main, 125, -0.35, 120);
      land(160);
    }
  } else land(920);
  const practice = startX() + 400;
  land(1520);
  const finish = startX() + 260;
  const bonusDeck = block(practice + 232, -115, 225, 14, {
    oneWay: true,
    broken: true,
  });
  const bonusEnd = block(practice + 546, -92, 185, 14, {
    oneWay: true,
    broken: true,
  });
  if (w === 1) feature("jet", practice - 105, -7, 47, 7);
  if (w === 2)
    block(practice - 225, -46, 155, 14, {
      oneWay: true,
      motion: { period: 2.8, travel: { x: 28, y: 13 }, orbit: true },
    });
  if (w === 4) feature("belt", practice - 245, -8, 160, 8);
  if (w === 5) block(practice - 252, -49, 140, 14, { oneWay: true });
  if (w === 3)
    block(practice - 295, -40, 168, 14, { oneWay: true, cycle: 189 });

  land(940);
  if (id % 2) {
    block(
      finish + [90, 185, 125, 110, 144, 108][w]!,
      -[76, 99, 83, 73, 85, 92][w]!,
      69,
      12,
      { oneWay: true },
    );
    block(finish + 311, -68, 74, 12, { oneWay: true });
  }
  const landEdges = main.edges.filter((e) => e.branch !== "loop");
  const height = (x: number) => floor(x, landEdges);
  for (let x = 1300; x < approach + 245; x += 60) {
    const y = height(x);
    if (Math.abs(y) > 2 && !loops.some((l) => Math.abs(x - l.x) < 95))
      item(x, y - 19, "fish", x >= flags[0]! || x % 120 === 100);
  }
  // First weapon on the flat after flag one, then one optional shield on
  // a high line, then the other weapon just before the last terrain section.
  const first = flags[0]! + 140;
  const rapidFirst = (id + w) % 2 === 0;
  item(first, -19, rapidFirst ? "rapid" : "triple");
  const middle = (first + lastApproach) / 2;
  const platforms = blocks.filter(
    (b) =>
      b.oneWay &&
      !b.broken &&
      b.x < approach &&
      !b.cycle &&
      !b.motion &&
      !crossings.some((a) => a.machines.some((m) => m.block === b)) &&
      b.y <= -50 &&
      b.y >= -140 &&
      b.w >= 150,
  );
  const perch = platforms
    .map((b) => ({ x: b.x + b.w - 24, y: b.y - 31 }))
    .filter(
      (q) =>
        q.x - first >= 3300 &&
        lastApproach - q.x >= 3300 &&
        !loot.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 24) &&
        !enemies.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 60),
    )
    .sort((a, b) => Math.abs(a.x - middle) - Math.abs(b.x - middle))[0];
  if (perch) item(perch.x, perch.y, "shield");
  else item(flags[1]! + 45, -65, "shield");
  item(lastApproach, -19, rapidFirst ? "triple" : "rapid");
  // A diagonal shot lights the first ridge launcher. Its arc meets a
  // suspended gallery above each channel. Missing it drops onto the old line.
  const galleries = lakes.map((lake, index) => {
    const x = lake.start;
    const [height, span, radius, period] = [
      [192, 248, 32, 3.4],
      [205, 263, 42, 3.1],
      [188, 211, 30, 2.8],
      [212, 270, 38, 3.6],
      [194, 224, 41, 2.9],
      [206, 235, 48, 2.7],
    ][w] as [number, number, number, number];
    const y = -height;
    const start = x + 638 + index * 12;
    const step = span + 86;
    const decks = [
      block(start, y, span, 16, { oneWay: true }),
      block(start + step, y + 8, 170, 16, {
        oneWay: true,
        motion: { period, travel: { x: radius, y: radius }, orbit: true },
      }),
      block(start + step + 255, y + 16, 210, 16, { oneWay: true, cycle: 360 }),
      block(start + step + 528, y + 34, 264, 16, { oneWay: true }),
    ];
    const prize = saveKinds.length;
    item(start + span - 50, y - 22, "pearl");
    for (let i = 0; i < 5; i++)
      item(
        start + step + 546 + i * 45,
        y + 13 - Math.sin((i * Math.PI) / 4) * 19,
      );
    for (const deck of decks) deck.broken = true;
    return { x: x + 442, y: -85, w: 28, h: 28, decks, prize, lit: false };
  });
  // Fixed-width buckets keep pickups and bullet tests local at top speed.
  function partition<T extends { x: number }>(items: T[], margin: number) {
    const cells: T[][] = [];
    for (const entry of items) {
      for (
        let k = Math.floor((entry.x - margin) / 256);
        k <= Math.floor((entry.x + margin) / 256);
        k++
      )
        (cells[k] ??= []).push(entry);
    }
    return (x: number) => cells[Math.floor(x / 256)] ?? [];
  }
  // New slots are appended so old saves still point to the same fish.
  for (let x = approach + 90; x < practice - 180; x += 90)
    item(x, height(x) - 21);
  const bonusStart = saveKinds.length;
  school(practice + 245, -138, 7, 26);
  item(practice + 615, -122, "pearl");
  const bonusLimit = saveKinds.length;
  const travelling: { prize: Vec; base: Vec; carrier: Block }[] = [];
  for (const a of crossings) {
    a.slot = saveKinds.length;
    item(a.reward.x, a.reward.y, "pearl");
    const carrier = a.machines.at(-1)!.block;
    if (carrier.motion)
      travelling.push({ prize: loot.at(-1)!, base: a.reward, carrier });
    for (const b of a.steps) {
      item(b.x - 42, b.y - 20);
      item(b.x + 22, b.y - 32);
      item(b.x + 58, b.y - 20);
    }
  }
  // An undercurrent and alternating shoals below the grates. Fish trace
  // the line through the reef arches. All slots follow the original v1 map.
  for (const lake of lakes)
    if (lake.wet) {
      const start = lake.start + 806;
      const deep = frame(lake.bed.edges[3]!, 0).point.y;
      const arches = id === 3 ? 4 : w === 1 ? 3 : 2;
      for (let j = 0; j < arches; j++) {
        const dx = start + j * (w === 1 ? 367 : 485);
        const lower = (j + id) % 2 === 1;
        const y = lower ? deep - 72 : 24;
        const h = lower ? 72 : 88;
        block(dx, y, 44, h, { reef: true });
        item(
          dx + 22,
          lower ? deep - 110 : deep - 42,
          j === arches - 1 ? "pearl" : "fish",
        );
      }
    }
  const hiddenBy = new Map<number, Crossing>();
  const caches = crossings.filter((a) => a.lights.length);
  for (const a of caches) {
    const deck = a.machines.find((m) => m.kind === "bridge")!.block;
    hiddenBy.set(a.slot, a);
    for (const dx of [16, 45, 74]) {
      hiddenBy.set(saveKinds.length, a);
      item(deck.x + dx, deck.y - 21);
    }
  }
  function hidden(slot: number) {
    if (slot >= bonusStart && slot < bonusLimit) return bonusDeck.broken;
    if (slot < bonusLimit) return false;
    const source = hiddenBy.get(slot);
    return !!source && !source.lights.every((l) => l.on);
  }
  // Give each launch its own arc. A short hop takes the ledges instead.
  for (const a of crossings) {
    item(a.x - 88, -51);
    item(a.x - 48, -91);
    item(a.x + 9, -118);
  }
  // A pearl above a lift moves with the deck. Keep the same position for
  // collection and drawing, even across the fixed-width bucket boundaries.
  const prizes = partition(loot, 21 + 42);

  function movePrizes(time: number) {
    for (const { carrier, prize, base } of travelling) {
      const d = offset(carrier, time);
      prize.x = base.x + d.x;
      prize.y = base.y + d.y;
    }
  }
  movePrizes(0);
  const obstacles = partition(
    blocks.filter((b) => !b.oneWay && !features.some((f) => f.block === b)),
    Math.max(32, ...blocks.filter((b) => !b.oneWay).map((b) => b.w)) + 32,
  );
  const terrain = new Terrain(paths, blocks, water);
  return {
    id,
    w,
    terrain,
    approach,
    bonusStart,
    bonusLimit,
    crossings,
    hidden,
    movePrizes,
    practice,
    bonusDeck,
    bonusEnd,
    features,
    lakes,
    loot,
    saveKinds,
    galleries,
    prizes,
    obstacles,
    enemies,
    loops,
    blocks,
    flags,
    hints,
    finish,
    height,
    contact: (x: number) => track(x, landEdges),
  };
}
export type Course = ReturnType<typeof course>;
