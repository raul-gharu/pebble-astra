import { readFileSync } from "node:fs";
import { levels } from "../src/levels/registry.ts";
import { images } from "../src/assets/registry.ts";
import { strict as assert } from "node:assert";
assert.equal(levels.size, 1);
for (const file of Object.values(images)) {
  const png = readFileSync(new URL("../public/" + file, import.meta.url));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", file);
}
console.log(
  "Frostfall Coast header and " +
    Object.keys(images).length +
    " local image references verified.",
);

import { section, floor } from "../src/levels/frostfall-coast/section.ts";
import {
  beds,
  coast as data,
  basinAt,
  main,
  loops,
  shelves,
} from "../src/levels/frostfall-coast/geometry.ts";
import { firstLevel } from "../src/levels/registry.ts";
import { frame, centre } from "../src/physics/surfaces.ts";
import { points } from "../src/config/rules.ts";
import { tuning } from "../src/config/physics.ts";
const { safe, bots, gifts, start, finish, checks, world, threats } = section;
// A grinder's 40 px base must sit flush with the ice across its full width.
for (const x of data.machines) {
  for (let dx = -20; dx <= 20; dx++)
    assert.ok(
      Math.abs(floor(x + dx) - floor(x)) < 0.001,
      "grinder on a slope at " + x,
    );
}
const entities = [
  ...safe,
  ...bots,
  ...gifts,
  ...world.hazards,
  ...data.platforms,
  ...threats,
  ...data.triggers,
  ...data.forks,
  ...shelves,
  ...world.edges,
];
assert.equal(
  new Set(entities.map((a) => a.id)).size,
  entities.length,
  "duplicate IDs",
);
assert.equal(data.schema, 2);
assert.equal(data.id, firstLevel.id);
assert.equal(checks.length, 4);
for (const [index, c] of checks.entries()) {
  assert.ok(c.x > (checks[index - 1]?.x ?? start.x) && c.x < finish);
  assert.ok(Math.abs(floor(c.x)) < 0.01 && !section.gateAt(c.x), c.id);
  assert.ok(
    c.contact.surface.branch === "main" &&
      frame(c.contact.surface, c.contact.s).t.x > 0.99995,
  );
}
assert.ok(gifts.filter((a) => a.kind === "gem").length >= 2 * points.extraAt);
assert.equal(new Set(bots.map((b) => b.kind)).size, 3);
const [left, top, right, bottom] = data.bounds as [
  number,
  number,
  number,
  number,
];
assert.ok(right > finish + 212 && top < 0 && bottom > 0);
assert.ok(data.triggers.every((t, i) => !i || t.x > data.triggers[i - 1]!.x));
for (const id of [data.bossEntry, data.completion])
  assert.equal(data.triggers.find((t) => t.id === id)?.x, finish);
assert.ok(
  data.parallax.length === 4 &&
    data.parallax.every((a) => Number.isFinite(a) && a >= 0 && a <= 1),
);
assert.ok(data.sunset[0]! < data.sunset[1]! && data.sunset[1]! <= finish);
for (const [kind] of data.terrain)
  assert.ok(
    ["hill", "dip", "basin", "bowl", "lagoon", "loop"].includes(String(kind)),
  );
const lagoons = world.water.filter((w) => w.skim);
assert.equal(lagoons.length, 1);
const pool = lagoons[0]!;
const [shelfStart, shelfEnd, shelfTop] = data.lagoon.shelf as [
  number,
  number,
  number,
];
assert.ok(pool.y > 0 && pool.h > tuning.standing * 2 && pool.w > 0);
assert.ok(
  data.lagoon.lip > pool.x &&
    data.lagoon.lip < pool.x + pool.w &&
    floor(data.lagoon.lip) < pool.y,
);
assert.ok(floor(data.lagoon.heart) > pool.y + 2 * tuning.standing);
assert.ok(
  shelfStart > data.lagoon.lip && shelfEnd > shelfStart && shelfTop < 0,
);
for (const item of entities) {
  assert.ok(item.id);
  if ("x" in item) assert.ok(item.x >= left && item.x <= right, item.id);
  if ("y" in item) assert.ok(item.y >= top && item.y <= bottom, item.id);
}
for (const e of world.edges) {
  assert.ok(
    [e.length, e.start.x, e.start.y, e.k, e.angle].every(Number.isFinite),
    e.id,
  );
  assert.ok(Object.hasOwn(tuning.drag, e.material) && e.length > 0);
  const end = frame(e, e.length);
  if (e.next) assert.deepEqual(e.next.start, end.point);
}
for (const a of safe) {
  const pos = centre(a.contact, tuning.standing);
  if (a.waterY !== undefined) {
    const basin = basinAt(a.x)!;
    const bed = beds.find((b) => b.id === basin.id)!;
    assert.ok(
      a.waterY > basin.water + tuning.standing &&
        a.waterY + tuning.standing < floor(a.x, bed.edges),
      a.id,
    );
  } else {
    assert.ok(Math.abs(pos.x - a.x) < 2 && pos.y > top && pos.y < bottom, a.id);
    assert.ok(a.contact.surface.branch !== "loop");
  }
  assert.ok(
    bots.every((b) => Math.abs(b.x - a.x) > 125),
    a.id,
  );
  assert.ok(
    world.hazards.every((b) => Math.abs(b.x + b.w / 2 - a.x) > 65),
    a.id,
  );
  assert.ok(
    threats.every((t) => Math.abs(t.x - a.x) > 100),
    a.id,
  );
}
for (const b of data.platforms) {
  assert.ok(b.w > 0 && b.h > 0);
  if (b.motion)
    assert.ok(
      b.motion.period > 0 &&
        Number.isFinite(b.motion.travel.x + b.motion.travel.y),
    );
  if (b.cycle) assert.ok(b.cycle > 131 && floor(b.x + b.w / 2) > b.y + 26);
}
// Build adjacency from physical joins, checking launch heights and gaps before adding links.
const edges = new Map<string, string[]>();
function link(from: string, to: string) {
  edges.set(from, [...(edges.get(from) ?? []), to]);
}
let prior = start.id,
  previous = start.x;
for (const [i, f] of data.forks.entries()) {
  assert.ok(
    f.from > previous && f.gate > f.from && f.to > f.gate && f.to < finish,
  );
  for (const c of checks.filter((c) => f.from < c.x && c.x < f.to)) {
    const depth = floor(c.x, beds[i]!.edges);
    if (depth > f.water + 110)
      assert.ok(c.heights.some((y) => y > f.water && y <= depth));
    for (const s of shelves)
      if (c.x >= s.x && c.x < s.end) assert.ok(c.heights.includes(s.y));
  }
  const fork = f.id + "-in",
    merge = f.id + "-out";
  link(prior, fork);
  link(fork, merge);
  const bed = beds[i]!,
    end = bed.edges.at(-1)!;
  const join = frame(end, end.length).point;
  assert.ok(
    Math.abs(join.x - f.to) < 0.01 && Math.abs(join.y - floor(f.to)) < 0.01,
    f.id,
  );
  assert.ok(
    f.water > 0 && f.depth > f.water + 70 && f.ramp * 2 < f.to - f.from,
  );
  assert.ok(floor(f.gate, bed.edges) > floor(f.gate) + 40);
  link(fork, bed.id);
  link(bed.id, merge);
  const ledges = shelves.filter((s) => s.id.startsWith(f.id + "-ledge"));
  assert.ok(ledges.length >= 2);
  let last = fork,
    x = ledges[0]!.x,
    y = floor(x);
  for (const s of ledges) {
    assert.ok(
      s.x - x >= 0 &&
        s.x - x < 185 &&
        y - s.y < tuning.jump ** 2 / (2 * tuning.gravity),
      s.id,
    );
    link(last, s.id);
    last = s.id;
    x = s.end;
    y = s.y;
  }
  assert.ok(x < f.to);
  link(last, merge);
  prior = merge;
  previous = f.to;
}
link(prior, data.completion);
const seen = new Set<string>();
function visit(node: string) {
  if (seen.has(node)) return;
  seen.add(node);
  for (const child of edges.get(node) ?? []) visit(child);
}
visit(start.id);
assert.equal(seen.size, edges.size + 1);
assert.ok(seen.has(data.bossEntry) && data.forks.length >= 2);
assert.ok(loops.length >= 1 && main.edges.some((e) => e.branch === "loop"));
assert.ok(shelves.filter((s) => s.secret).length >= 2);
console.log(
  section.version,
  safe.length,
  "safe points,",
  bots.length,
  "bots,",
  gifts.length,
  "pickups,",
  loops.length,
  "loops,",
  data.forks.length,
  "forks and",
  seen.size,
  "connected nodes verified.",
);
import { harbour } from "../src/boss/harbour.ts";
import { tracks } from "../src/assets/registry.ts";
assert.equal(data.bossEntry, harbour.entry);
assert.equal(harbour.music, "boss");
assert.deepEqual(harbour.patterns, ["sweep", "volley", "drill"]);
const { chase, arena } = harbour;
for (const list of [chase.grinders, chase.shots, chase.hearts, chase.crates]) {
  assert.ok(
    list.length > 0 &&
      list.every(
        (x, i) =>
          Number.isInteger(x) &&
          x > chase.start + 320 &&
          x < chase.end - 100 &&
          (!i || x > list[i - 1]!),
      ),
  );
}
assert.ok(arena.ledges.every((x) => x > 9 && x + 82 <= arena.width - 10));
assert.equal(arena.width, 424);
assert.ok(arena.start < arena.centre && arena.centre < arena.width);
for (const timing of [harbour.standard, harbour.easy]) {
  assert.ok(Object.values(timing).every((n) => Number.isInteger(n) && n > 20));
  assert.ok(timing.attack > timing.flight + 32);
}
const portLength = (bpm: number) =>
  (64 * Math.round((24000 * 60) / bpm)) / 24000;
const lengths = {
  reprise0: 48.9794375,
  reprise1: 56.0,
  reprise2: 48.051770833333336,
  reprise3: 44.2009375,
  reprise4: 48.872166666666665,
  reprise5: 50.5263125,
  duel0: portLength(166),
  duel1: portLength(138),
  duel2: portLength(156),
  duel3: portLength(172),
  duel4: portLength(150),
  duel5: portLength(164),
  tour0: (28 * 240) / 148,
  tour1: 48,
  tour2: (28 * 240) / 132,
  tour3: (32 * 240) / 164,
  tour4: 48,
  tour5: (32 * 240) / 152,
  title: 32,
  intro: 18,
  frostfall: 76.8,
  boss: 48,
  victory: 20 / 3,
  gameover: 7.5,
};
for (const key of Object.keys(tracks) as (keyof typeof tracks)[]) {
  const wav = readFileSync(
    new URL("../public/" + tracks[key], import.meta.url),
  );
  if (key.startsWith("tour") || key.startsWith("reprise")) {
    // Constant bitrate stereo MP3 includes an encoder tag and padding.
    assert.ok(["ID3"].includes(wav.toString("ascii", 0, 3)));
    assert.ok(
      Math.abs(
        wav.length / (key.startsWith("reprise") ? 24000 : 20000) - lengths[key],
      ) < 0.15,
      key + " duration",
    );
    continue;
  }
  const channels = key === "title" ? 2 : 1,
    rate = key === "title" ? 32000 : 24000;
  assert.equal(wav.toString("ascii", 8, 12), "WAVE");
  assert.equal(wav.readUInt32LE(40), wav.length - 44);
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), channels);
  assert.equal(wav.readUInt32LE(24), rate);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal((wav.length - 44) / (rate * channels * 2), lengths[key]);
  let peak = 0,
    energy = 0;
  for (let j = 44; j < wav.length; j += 2) {
    const n = wav.readInt16LE(j);
    peak = Math.max(peak, Math.abs(n));
    energy += n * n;
  }
  assert.ok(
    peak < 30000 && Math.sqrt(energy / ((wav.length - 44) / 2)) > 1100,
    key + " level",
  );
  const seam = Math.abs(wav.readInt16LE(44) - wav.readInt16LE(wav.length - 2));
  assert.ok(seam < 4096, key + " seam");
  console.log(
    key,
    lengths[key].toFixed(2),
    "seconds, peak",
    peak,
    "boundary delta",
    seam,
  );
}
