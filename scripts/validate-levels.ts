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
import { points } from "../src/config/rules.ts";
const { safe, bots, gifts, start, finish, checks, world } = section;
const entities = [...safe, ...bots, ...gifts, ...world.hazards];
assert.equal(
  new Set(entities.map((a) => a.id)).size,
  entities.length,
  "duplicate IDs",
);
assert.equal(checks.length, 2);
assert.ok(
  start.x < checks[0]!.x &&
    checks[0]!.x < checks[1]!.x &&
    checks[1]!.x < finish,
);
assert.ok(gifts.filter((a) => a.kind === "gem").length >= 2 * points.extraAt);
assert.equal(new Set(bots.map((b) => b.kind)).size, 3);
for (const item of entities) {
  assert.ok(item.id && item.x >= start.x && item.x < finish, item.id);
  if ("y" in item) assert.ok(Number.isFinite(item.y), item.id);
}
for (const a of safe) {
  assert.ok(a.waterY === undefined || a.waterY + 13 < floor(a.x), a.id);
  assert.ok(
    bots.every((b) => Math.abs(b.x - a.x) > 125),
    a.id,
  );
  assert.ok(
    world.hazards.every((b) => Math.abs(b.x + b.w / 2 - a.x) > 65),
    a.id,
  );
}
console.log(
  section.version,
  safe.length,
  "resume points,",
  bots.length,
  "enemies,",
  gifts.length,
  "pickups and two ordered checkpoints verified.",
);
