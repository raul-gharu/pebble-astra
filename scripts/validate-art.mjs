// Native pixel checks are independent of browser zoom or GPU sampling.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { PNG } from "pngjs";
import meta from "../src/render/clips.json" with { type: "json" };
import collars from "../src/render/collars.json" with { type: "json" };
const read = (name) => PNG.sync.read(readFileSync(name));
function atlas(name, w, h, cols, rows) {
  const img = read(name);
  assert.deepEqual([img.width, img.height], [w * cols, h * rows], name);
  const info = [];
  for (let n = 0; n < cols * rows; n++) {
    const cell = new PNG({ width: w, height: h });
    PNG.bitblt(img, cell, (n % cols) * w, Math.floor(n / cols) * h, w, h, 0, 0);
    let left = w,
      top = h,
      right = 0,
      bottom = 0,
      pixels = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const alpha = cell.data[(y * w + x) * 4 + 3];
        if (!alpha) continue;
        assert.equal(alpha, 255, name + " soft edges");
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        pixels++;
      }
    assert.ok(pixels > 0, name + " empty " + n);
    info.push({ left, right, top, bottom, cell });
  }
  return info;
}
assert.equal(meta.cell, 48);
assert.deepEqual(meta.pivot, [24, 24]);
const frames = atlas(
  "src/render/poses.png",
  meta.cell,
  meta.cell,
  meta.columns,
  12,
);
assert.equal(frames.length, 144);
assert.equal(collars.length, frames.length);
let count = 0;
for (const [clip, [offset, length, ticks]] of Object.entries(meta.clips)) {
  assert.equal(offset, count, clip + " offset");
  assert.ok(length > 0 && ticks > 0);
  const unique = new Set();
  for (let id = offset; id < offset + length; id++) {
    const { left, right, top, bottom, cell } = frames[id];
    assert.ok(
      left > 0 && top > 0 && right < 47 && bottom < 47,
      clip + " padding " + id,
    );
    if (
      [
        "walk",
        "jog",
        "sprint",
        "dash",
        "idle",
        "land",
        "wait",
        "balance",
        "skid",
        "victory",
      ].includes(clip)
    )
      assert.equal(bottom, 36, clip + " standing foot " + id);
    if (clip === "slide" || clip === "tuck")
      assert.equal(bottom, 31, "belly " + id);
    const [u, v] = collars[id];
    assert.equal(
      cell.data[((24 + v) * 48 + 24 + u) * 4 + 3],
      255,
      "loose scarf " + id,
    );
    unique.add(cell.data.toString("base64"));
    count++;
  }
  assert.ok(unique.size >= Math.min(4, length), clip + " motion");
}
assert.equal(count, frames.length);
for (const [path, w, h, x, y] of [
  ["characters/robots", 48, 48, 20, 3],
  ["characters/pebble", 174, 156, 8, 1],
  ["characters/rivals", 112, 96, 4, 7],
  ["characters/blubber", 128, 96, 16, 1],
  ["backgrounds/shore", 64, 64, 8, 4],
  ["backgrounds/cliffs", 256, 160, 1, 3],
  ["ui/coast", 48, 48, 18, 1],
  ["backgrounds/vistas", 192, 160, 7, 1],
  ["ui/vitals", 16, 16, 3, 1],
]) {
  const cells = atlas("public/assets/" + path + ".png", w, h, x, y);
  if (path === "characters/rivals") {
    const poses = new Set(cells.map(({ cell }) => cell.data.toString("base64")));
    assert.equal(poses.size, 28, "Each boss needs four distinct poses");
    for (const pose of cells) {
      assert.equal(pose.bottom, 74, "Boss foot anchor");
      assert.ok(pose.top > 0 && pose.left > 0 && pose.right < w - 1);
    }
  }
}
console.log(
  "Verified 144 poses, 22 clips, scarf and foot anchors, robot, title, boss, shore, tile and HUD cells.",
);
