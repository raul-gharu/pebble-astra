/* global localStorage, performance, requestAnimationFrame */
import { URL } from "node:url";
// Run against a local production preview. No code is added to the game itself.
import { chromium } from "playwright";
import { argv } from "node:process";
import { strict as assert } from "node:assert";
import { Run } from "../src/systems/run.ts";
import { section } from "../src/levels/frostfall-coast/section.ts";
import { steer } from "../tests/unit/traverse.ts";
import { idle } from "../src/input/actions.ts";
const url = new URL(argv[2] ?? "http://127.0.0.1:4173/");
assert.equal(url.hostname, "127.0.0.1");
const game = new Run(section, "easy", "profile");
let a = idle;
for (let i = 0; i < 3000 && game.player.p.x < 8330; i++) {
  a = steer(game, "main", a);
  game.step(a);
}
const save = game.snapshot();
assert.equal(save.anchor, "land-8230");
const viewport = { width: 1060, height: 600 };
const browser = await chromium.launch({ args: ["--disable-webgl"] });
try {
  const page = await browser.newPage({ viewport });
  const session = await page.context().newCDPSession(page);
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("response", (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url());
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();
  await page.addInitScript(
    ({ save, quality }) => {
      localStorage.setItem("pebble.run.v1", JSON.stringify(save));
      localStorage.setItem(
        "pebble.settings.v1",
        JSON.stringify({ schema: 1, quality }),
      );
    },
    { save, quality: argv[3] ?? "auto" },
  );
  const start = Date.now();
  await page.goto(url.href);
  await button("Continue").waitFor();
  const timeToMenu = Date.now() - start;
  const cold = await page.evaluate(() => {
    const resources = [
      ...performance.getEntriesByType("navigation"),
      ...performance.getEntriesByType("resource"),
    ];
    return {
      files: resources.length,
      bytes: resources.reduce((sum, x) => sum + x.decodedBodySize, 0),
      transfer: resources.reduce((sum, x) => sum + x.transferSize, 0),
    };
  });
  console.log({
    browser: browser.version(),
    viewport,
    detail: argv[3] ?? "auto",
    timeToMenu,
    cold,
  });
  await session.send("Performance.enable");
  const metrics = async () =>
    Object.fromEntries(
      (await session.send("Performance.getMetrics")).metrics.map((m) => [
        m.name,
        m.value,
      ]),
    );
  async function memory(n) {
    await session.send("HeapProfiler.collectGarbage");
    const { documents, nodes, jsEventListeners } = await session.send(
      "Memory.getDOMCounters",
    );
    const m = await metrics();
    console.log({
      n,
      documents,
      nodes,
      jsEventListeners,
      heap: m.JSHeapUsedSize,
      canvases: await page.locator("canvas").count(),
    });
    assert.equal(await page.locator("canvas").count(), 1);
  }
  await click("Continue");
  await button("Pause").waitFor();
  await page.waitForTimeout(500);
  await page.keyboard.down("ArrowRight");
  const before = await metrics();
  const frames = await page.evaluate(async () => {
    const list = [];
    let last = 0,
      first = 0;
    await new Promise((done) => {
      function tick(t) {
        if (last) list.push(t - last);
        else first = t;
        last = t;
        if (t - first < 6000) requestAnimationFrame(tick);
        else done();
      }
      requestAnimationFrame(tick);
    });
    return list;
  });
  const after = await metrics();
  await page.keyboard.up("ArrowRight");
  await click("Pause");
  const elapsed = frames.reduce((sum, d) => sum + d, 0);
  frames.sort((a, b) => a - b);
  const q = (p) => +frames[Math.floor(p * frames.length)].toFixed(2);
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("pebble.run.v1")),
  );
  console.log({
    from: save.anchor,
    to: state.anchor,
    activeTicks: state.progress.ticks - save.progress.ticks,
    frames: frames.length,
    elapsed,
    fps: +((1000 * frames.length) / elapsed).toFixed(2),
    median: q(0.5),
    p95: q(0.95),
    p99: q(0.99),
    over34: frames.filter((t) => t > 34).length,
    scriptMs: Math.round((after.ScriptDuration - before.ScriptDuration) * 1000),
  });
  const x = await metrics();
  await page.waitForTimeout(2000);
  const y = await metrics();
  console.log({
    pausedScriptMs: Math.round((y.ScriptDuration - x.ScriptDuration) * 1000),
  });
  await click("Save & quit");
  await click("Save & quit");
  await button("Continue").waitFor();
  for (let i = 1; i <= 12; i++) {
    await click("Continue");
    await click("Pause");
    await click("Restart attempt");
    await click("Restart");
    await click("Pause");
    await click("Save & quit");
    await click("Save & quit");
    await button("Continue").waitFor();
    if ([2, 7, 12].includes(i)) await memory(i);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
