import { test, expect } from "vitest";
import { HeroAnimation, frameAt } from "../../src/render/pose";
import { AutoDetail } from "../../src/render/quality";
import { Run } from "../../src/systems/run";
import { section } from "../../src/levels/frostfall-coast/section";
import { idle, actions } from "../../src/input/actions";
import { steer } from "./traverse";
import { Saves } from "../../src/systems/storage";
test("standing, stride, slide and aerial clips yield instantly to the controller", () => {
  const r = new Run(section, "standard", "motion");
  const hero = new HeroAnimation();
  const tick = (a = idle) => {
    r.step(a);
    hero.sample(r.player, false);
  };
  for (let n = 0; n < 240; n++) tick();
  expect(hero.clip).toBe("wait");
  let a = idle;
  const seen = new Set();
  for (let i = 0; i < 56; i++) {
    a = actions(1, 0, false, false, a);
    tick(a);
    seen.add(hero.clip);
  }
  expect(seen).toEqual(new Set(["walk", "jog", "sprint"]));
  for (let i = 0; i < 15; i++) {
    a = actions(1, 0, false, true, a);
    tick(a);
    expect(hero.clip).toBe(i < 12 ? "tuck" : "slide");
  }
  a = actions(1, 0, true, false, a);
  tick(a);
  expect(hero.clip).toBe("jump");
  a = actions(1, 0, false, true, a);
  tick(a);
  expect(hero.clip).toBe("dive");
  expect(frameAt("defeat", 500)).toBe(119);
  expect(frameAt("victory", 72)).toBe(120);
});
test("sampling, reduced motion and frame choice cannot change the run", () => {
  const normal = new Run(section, "easy", "art"),
    other = new Run(section, "easy", "art");
  const a = new HeroAnimation(),
    b = new HeroAnimation();
  let prior = idle;
  for (let n = 0; n < 2100; n++) {
    prior = steer(normal, "low", prior);
    normal.step(prior);
    other.step(prior);
    a.sample(normal.player, false);
    b.sample(other.player, true);
    if (a.frame < 0 || b.frame < 0 || a.frame >= 132 || b.frame >= 132)
      throw Error("out of atlas");
  }
  expect(normal.snapshot()).toEqual(other.snapshot());
  expect(normal.player.p).toEqual(other.player.p);
});
test("detail waits for sustained load and recovers slowly, with manual override", () => {
  const renderer = new AutoDetail();
  function sample(n: number, ms: number, active = true) {
    for (let i = 0; i < n; i++) renderer.measure(ms, "auto", active);
    return renderer.level;
  }
  expect(sample(119, 26)).toBe(2);
  expect(sample(1, 26)).toBe(1);
  expect(sample(120, 26)).toBe(0);
  expect(sample(800, 16, false)).toBe(0);
  expect(sample(359, 16)).toBe(0);
  expect(sample(1, 16)).toBe(1);
  expect(renderer.measure(25, "high", true)).toBe(2);
  expect(renderer.measure(16, "low", true)).toBe(0);
  let settings = JSON.stringify({ schema: 1, quality: "bad" });
  const load = () =>
    new Saves(
      () => ({
        getItem: (k) => (k.includes("settings") ? settings : null),
        setItem: (_, v) => {
          settings = v;
        },
        removeItem: () => {},
      }),
      section,
    );
  expect(load().settings.quality).toBe("auto");
  load().configure({ quality: "medium" });
  expect(load().settings.quality).toBe("medium");
});
