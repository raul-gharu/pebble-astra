// Exercise the downloaded file itself, including music, saves and re-opening.
import { chromium } from "playwright";
import { strict as assert } from "node:assert";
import { pathToFileURL } from "node:url";
import { argv } from "node:process";
const browser = await chromium.launch({ args: ["--disable-webgl"] });
try {
  const page = await browser.newPage({
    offline: true,
    viewport: { width: 1060, height: 600 },
  });
  const failures = [];
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") failures.push(m.text());
  });
  page.on("request", (r) => {
    if (/^https?:/.test(r.url())) failures.push(r.url());
  });
  await page.addInitScript(() => {
    const original = globalThis.AudioBufferSourceNode.prototype.start;
    globalThis.songs = [];
    globalThis.AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer.duration > 2)
        globalThis.songs.push(Math.round(this.buffer.duration));
      return original.apply(this, args);
    };
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto(
    pathToFileURL(argv[2] ?? "portable/Pebble-the-Penguin.html").href,
  );
  await button("New Game").click();
  await page.getByRole("button", { name: /^Easy/ }).click();
  await button("Pause").waitFor({ timeout: 45000 });
  await page.keyboard.down("ArrowRight");
  await page.waitForFunction(
    () => Number(globalThis.document.querySelector(".count")?.textContent) > 6,
  );
  await page.keyboard.up("ArrowRight");
  await button("Pause").click();
  const count = await page.locator(".count").textContent();
  const cues = await page.evaluate(() => globalThis.songs);
  assert(cues.includes(18) && cues.includes(77), String(cues));
  await page.reload();
  await button("Continue").click();
  await button("Pause").waitFor();
  assert.equal(await page.locator(".count").textContent(), count);
  assert.deepEqual(failures, []);
  console.log(
    "Offline file, first intro, audio, pickups, pause and reload passed",
    { count, cues },
  );
} finally {
  await browser.close();
}
