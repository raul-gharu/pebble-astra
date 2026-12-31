// Run with a SpriteFX frost_nova sheet. The output is six colourways of one
// audited 40-frame burst. No animation or art tool is needed at runtime.
import { PNG } from "pngjs";
import process from "node:process";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const src = PNG.sync.read(readFileSync(process.argv[2]));
assert.deepEqual([src.width, src.height], [40 * 64, 66]);
const dst = new PNG({ width: src.width, height: src.height * 6 });
const colours = [
  ["24306b", "3b5dc9", "41a6f6", "73eff7", "ffffff"],
  ["203e79", "016888", "00afa6", "78fbcf", "fffbd8"],
  ["512569", "ac276e", "f65864", "ffb741", "ffffac"],
  ["445790", "6c83af", "a2caec", "dcf8ff", "ffffff"],
  ["661732", "c03729", "f16b18", "ffca43", "fffec6"],
  ["442370", "6a3ac6", "a055ea", "ffaaee", "fffcff"],
];
for (const [row, ramp] of colours.entries()) {
  for (let i = 0; i < src.data.length; i += 4) {
    if (!src.data[i + 3]) continue;
    const y =
      (src.data[i] * 2 + src.data[i + 1] * 6 + src.data[i + 2] * 2) / 10;
    const v = ramp[y < 55 ? 0 : y < 115 ? 1 : y < 180 ? 2 : y < 237 ? 3 : 4];
    dst.data.writeUInt32BE(parseInt(v + "ff", 16), row * src.data.length + i);
  }
}
writeFileSync("src/tour/resonance.png", PNG.sync.write(dst));
