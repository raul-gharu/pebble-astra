// Run from project root with ImageMagick installed. No network or generation.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { PNG } from "pngjs";
function source(id) {
  const dir = "scripts/tour-art/";
  const file = readdirSync(dir).find((name) => name.endsWith(id + ".png"));
  if (!file) throw new Error("Missing Higgsfield source " + id);
  return dir + file;
}
execFileSync("convert", [
  source("11dc6f56-a886-4ca8-b56d-c6b57c11001e"),
  "-resize",
  "736x414!",
  "-strip",
  "-quality",
  "96",
  "src/tour/fjord.webp",
]);
// Map the source pixel grid onto a small sprite. Preserve sights, the
// specular line on the slide, trigger guard and the base of the grip.
const src = PNG.sync.read(
  readFileSync(source("c13f4344-6651-45a2-a263-266643e89f64")),
);
const rows = [0, 1, 3, 5, 7, 9, 10, 12, 14, 16, 17, 20, 23, 26, 28];
const dst = new PNG({ width: 22, height: rows.length });
for (const [y, row] of rows.entries())
  for (let x = 0; x < dst.width; x++) {
    const i =
      4 *
      (Math.round(401 + (2 * x + 1.5) * 36.5) +
        src.width * Math.round(365 + (row + 0.5) * 36.5));
    if (src.data[i + 1] > src.data[i] + 65) continue;
    src.data.copy(dst.data, 4 * (y * dst.width + x), i, i + 4);
  }
writeFileSync("src/tour/pistol.png", PNG.sync.write(dst));
