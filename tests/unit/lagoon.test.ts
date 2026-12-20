import { expect, test } from "vitest";
import { section, track } from "../../src/levels/frostfall-coast/section";
import { coast, pools } from "../../src/levels/frostfall-coast/geometry";
import { actions, idle } from "../../src/input/actions";
import { Run } from "../../src/systems/run";
import { Saves, runKey } from "../../src/systems/storage";
import { steer } from "./traverse";

const pool = pools[0]!;
function crossing(
  style: "walk" | "slide" | "dive",
  jumpAt = Infinity,
  release = Infinity,
) {
  const g = new Run(section, "standard", "coast");
  const p = g.player;
  p.spawn(track(5850), 360);
  let a = idle,
    swam = false,
    skim = 0,
    speed = 0,
    high = false;
  for (let tick = 0; tick < 510 && p.p.x < 7790; tick++) {
    const x = p.p.x;
    const dive = style === "dive";
    a = actions(
      1,
      0,
      (dive && x >= 5980 && x < 6300) || x >= jumpAt,
      style !== "walk" && x >= (dive ? 6120 : 5980) && x < release,
      a,
    );
    g.step(a);
    if (p.skimming) {
      skim++;
      speed = Math.max(speed, p.v.x);
      expect(p.p.y + p.radius).toBeCloseTo(pool.y, 3);
      expect(p.swimming).toBe(false);
    }
    swam ||= p.swimming;
    high ||= p.ground?.surface.branch === "upper";
  }
  expect(p.p.x).toBeGreaterThan(7770);
  expect(g.deaths).toBe(0);
  expect(p.hearts).toBe(3);
  return { skim, swam, speed, high, g };
}
test("a dive carries more speed than a slide across the same water", () => {
  const slide = crossing("slide", coast.lagoon.lip);
  const dive = crossing("dive", coast.lagoon.lip);
  expect(dive.speed).toBeGreaterThan(slide.speed + 40);
  expect(dive.skim).toBeLessThan(slide.skim);
  for (const result of [slide, dive]) {
    expect(result.skim).toBeGreaterThan(60);
    expect(result.swam).toBe(false);
    expect(result.high).toBe(true);
    expect(
      result.g.progress.taken.some((s) => s.startsWith("lagoon-crest-")),
    ).toBe(true);
  }
});
test("a missed skim or early release gives a swimmable route out", () => {
  const run = crossing("walk");
  expect(run.skim).toBe(0);
  expect(run.swam).toBe(true);
  const release = crossing("slide", Infinity, 6600);
  expect(release.skim).toBeGreaterThan(15);
  expect(release.swam).toBe(true);
  expect(release.high).toBe(false);
});
test("the rising bank is forgiving and a last second release stays clear of the slope", () => {
  for (const at of [7180, 7290, 7320])
    expect(crossing("slide", at).high).toBe(true);
  for (const release of [7050, 7080, 7090, 7095, 7100]) {
    expect(
      crossing("slide", Infinity, release).g.player.ground?.surface.branch,
    ).toBe("main");
  }
});
test("both shores support a skim and jumping off the water", () => {
  const g = new Run(section, "easy", "east");
  const p = g.player;
  p.spawn(track(7350), -360);
  let a = idle;
  for (let tick = 0; tick < 130 && !p.skimming; tick++) {
    a = actions(-1, 0, false, true, a);
    g.step(a);
  }
  expect(p.skimming).toBe(true);
  g.step(actions(-1, 0, true, true, a));
  expect(p.skimming).toBe(false);
  expect(p.v.y).toBeLessThan(-300);
  expect(p.v.x).toBeLessThan(0);
});
test.each(["easy", "standard"] as const)(
  "from the start on %s, take the hint, reach the ledge and make the loop",
  (mode) => {
    const g = new Run(section, mode, "whole");
    let a = idle,
      high = false,
      loop = false,
      elapsed = 0;
    for (let tick = 0; tick < 2450 && g.player.p.x < 10500; tick++) {
      const p = g.player,
        x = p.p.x;
      if (x >= 5240 && x < 7770) {
        elapsed++;
        a = actions(1, 0, x >= coast.lagoon.lip && x < 7650, x < 7300, a);
        high ||= x >= 7380 && p.ground?.surface.branch === "upper";
      } else a = steer(g, "main", a);
      g.step(a);
      loop ||= p.ground?.surface.branch === "loop";
    }
    expect(elapsed).toBeLessThan(480);
    expect(high && loop).toBe(true);
    expect(g.player.p.x).toBeGreaterThanOrEqual(10500);
    expect(g.deaths).toBe(0);
  },
  15000,
);
test("old coast saves keep collected stones and defeated robots at safe anchors", () => {
  const old = new Run(section, "standard", "legacy").snapshot()!;
  old.content = "coast-p4.1";
  old.progress = {
    ...old.progress,
    score: 300,
    gems: 1,
    taken: ["arc-7240-0"],
    defeated: ["snowhopper-6160"],
  };
  for (const anchor of [
    "land-8230",
    "land-8360",
    "land-8490",
    "high-8235",
    "high-8455",
  ]) {
    old.anchor = anchor;
    const saved = Run.restore(section, old)!;
    expect(saved.safe.id).toBe(
      anchor.startsWith("land") ? "land-7840" : "high-8015",
    );
    expect(saved.progress.defeated).toEqual(["snowhopper-8370"]);
    expect(saved.progress.taken).toEqual(["arc-7240-0"]);
    expect(saved.progress.score).toBe(300);
  }
  const store = {
    getItem: (k: string) => (k === runKey ? JSON.stringify(old) : null),
    setItem() {},
    removeItem() {},
  };
  expect(new Saves(() => store, section).saved?.content).toBe(section.version);
  expect(old.progress.defeated).toEqual(["snowhopper-6160"]);
  old.progress.score++;
  expect(Run.restore(section, old)).toBeNull();
});
test.each(["coast-p4.1", "coast-skim.1"])(
  "keeps later flags at the same place after upgrading %s",
  (content) => {
    for (const i of [1, 2]) {
      const legacy = new Run(section, "easy", "old").snapshot()!;
      legacy.content = content;
      legacy.anchor = "flag-" + i;
      legacy.progress.flags = ["flag-1", "flag-2"].slice(0, i);
      legacy.progress.ticks = 4000 * i;
      legacy.checkpoint = { ...legacy.progress };
      const loaded = Run.restore(section, legacy)!;
      expect(loaded.safe.x).toBe(i === 1 ? 16600 : 33600);
      expect(loaded.progress.flags).toEqual(
        section.checks.slice(0, i + 2).map((c) => c.id),
      );
      loaded.restart();
      expect(loaded.safe.x).toBe(i === 1 ? 16600 : 33600);
      expect(loaded.progress.ticks).toBe(4000 * i);
      legacy.progress.flags = ["flag-2"];
      expect(Run.restore(section, legacy)).toBeNull();
    }
  },
);
test("new flags light up on alternate paths and a restart is safe", () => {
  const g = new Run(section, "easy", "route");
  for (const [i, flag] of section.checks.slice(0, 2).entries()) {
    g.player.ground = null;
    g.player.p = { x: flag.x, y: i === 1 ? 425 : 31 };
    g.player.swimming = i === 1;
    g.player.hearts = 1;
    g.step(idle);
    expect(g.progress.flags).toHaveLength(i + 1);
    expect(g.player.hearts).toBe(5);
    const resumed = Run.restore(section, g.snapshot())!;
    resumed.restart();
    expect(resumed.safe.id).toBe(flag.id);
    expect(resumed.player.ground?.surface.branch).toBe("main");
    expect(resumed.player.p.x).toBeCloseTo(flag.x);
  }
});
