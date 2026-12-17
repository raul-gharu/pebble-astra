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
