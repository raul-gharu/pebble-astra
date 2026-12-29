import { build } from "vite";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { images, tracks } from "../src/assets/registry.ts";
import { strict as assert } from "node:assert";
const encode = (file) =>
  "data:" +
  (file.endsWith(".wav")
    ? "audio/wav"
    : file.endsWith(".mp3")
      ? "audio/mpeg"
      : "image/png") +
  ";base64," +
  readFileSync("public/" + file).toString("base64");
const files = Object.fromEntries(
  [...Object.values(images), ...Object.values(tracks)].map((path) => [
    path,
    encode(path),
  ]),
);
const { output } = await build({
  configFile: false,
  mode: "portable",
  base: "./",
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: 1e7,
    chunkSizeWarningLimit: 18000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const chunks = output.filter((o) => o.type === "chunk");
assert.equal(chunks.length, 1);
assert.deepEqual(chunks[0].imports, []);
const js = chunks[0].code.replace(/<\/script/gi, "<\\/script");
assert(js.includes("__PEBBLE_FILES__"));
const css = output
  .find((o) => o.fileName.endsWith(".css"))
  .source.replace(
    /url\([^)]*vitals\.png[^)]*\)/g,
    () => 'url("' + encode("assets/ui/vitals.png") + '")',
  );
assert(!/url\((?!["']?data:)/.test(css));
const legal = readFileSync("public/THIRD_PARTY_NOTICES.txt", "utf8").replaceAll(
  "--",
  "- -",
);
const html = readFileSync("index.html", "utf8")
  .replace("./assets/ui/icon.png", () => files[images.icon])
  .replace(
    "</head>",
    () => "<style>" + css + "</style>\n<!--\n" + legal + "\n-->\n</head>",
  )
  .replace(
    '<script type="module" src="./src/main.ts"></script>',
    () =>
      '<script type="module">const __PEBBLE_FILES__=' +
      JSON.stringify(files) +
      ";\n" +
      js +
      "</script>",
  );
assert(!html.includes("./src/main.ts"));
mkdirSync("portable", { recursive: true });
writeFileSync("portable/Pebble-the-Penguin.html", html);
console.log("Standalone page ready in portable/");
